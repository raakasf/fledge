#!/usr/bin/env python3
"""
Batch-generate natural MP3 audio files for all SproutLearn words
using your self-hosted Wyoming TTS (wyoming-kokoro / wyoming-piper),
Kokoro HTTP (/v1/audio/speech), or Piper HTTP.

Usage:
  # Wyoming Kokoro (default: localhost:10210)
  python3 scripts/generate_audio.py --backend wyoming --host localhost --port 10210

  # Wyoming Piper (localhost:10200)
  python3 scripts/generate_audio.py --backend wyoming --host localhost --port 10200

  # OpenAI-compatible Kokoro HTTP
  python3 scripts/generate_audio.py --backend kokoro --url http://localhost:8880/v1/audio/speech --voice af_bella
"""

import argparse
import io
import json
import re
import socket
import subprocess
import sys
import urllib.error
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SIGHT_FILE = ROOT / "src" / "data" / "sightWords.ts"
PHONICS_FILE = ROOT / "src" / "data" / "phonics.ts"
EXPLORERS_FILE = ROOT / "src" / "data" / "explorers.ts"
OUT_WORDS = ROOT / "public" / "audio" / "words"


def slugify(word: str) -> str:
    return re.sub(r"[^a-z0-9_-]+", "-", word.lower().strip())


def extract_words() -> list[str]:
    words: set[str] = set()

    sight_src = SIGHT_FILE.read_text(encoding="utf-8")
    raw_block = sight_src.split("RAW_LEVEL_WORDS")[1].split("export const SIGHT_WORDS")[0]
    for m in re.finditer(r"'([^']+)'", raw_block):
        token = m.group(1)
        if not token.startswith("dolch-") and not token.startswith("fry-"):
            words.add(token)

    phonics_src = PHONICS_FILE.read_text(encoding="utf-8")
    for m in re.finditer(r"\['([a-zA-Z]+)',\s*\[", phonics_src):
        words.add(m.group(1))
    for m in re.finditer(r"word:\s*'([^']+)'", phonics_src):
        words.add(m.group(1))

    explorers_src = EXPLORERS_FILE.read_text(encoding="utf-8")
    for m in re.finditer(r"spokenText:\s*'([^']+)'", explorers_src):
        words.add(m.group(1))

    return sorted(words)


def _read_exact(sock: socket.socket, n: int) -> bytes:
    buf = bytearray()
    while len(buf) < n:
        chunk = sock.recv(n - len(buf))
        if not chunk:
            raise ConnectionError("Unexpected EOF from Wyoming server")
        buf.extend(chunk)
    return bytes(buf)


def _read_line(sock: socket.socket) -> str:
    buf = bytearray()
    while True:
        ch = sock.recv(1)
        if not ch:
            raise ConnectionError("Unexpected EOF reading Wyoming header")
        if ch == b"\n":
            return buf.decode("utf-8")
        buf.extend(ch)


def _pcm_to_mp3(pcm_bytes: bytes, rate: int, width: int, channels: int, out_path: Path) -> None:
    wav_buf = io.BytesIO()
    with wave.open(wav_buf, "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(width)
        wf.setframerate(rate)
        wf.writeframes(pcm_bytes)

    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "wav", "-i", "pipe:0", "-b:a", "64k", str(out_path)],
        input=wav_buf.getvalue(),
        check=True,
    )


def generate_wyoming(word: str, out_path: Path, host: str, port: int, voice: str | None) -> None:
    event: dict = {"type": "synthesize", "data": {"text": word}}
    if voice:
        event["data"]["voice"] = {"name": voice}

    payload = (json.dumps(event) + "\n").encode("utf-8")

    with socket.create_connection((host, port), timeout=30) as sock:
        sock.sendall(payload)
        pcm_chunks: list[bytes] = []
        rate, width, channels = 24000, 2, 1

        while True:
            header = json.loads(_read_line(sock))
            data_len = int(header.get("data_length") or 0)
            payload_len = int(header.get("payload_length") or 0)
            data = json.loads(_read_exact(sock, data_len).decode("utf-8")) if data_len else header.get("data", {})
            raw_payload = _read_exact(sock, payload_len) if payload_len else b""

            ev_type = header.get("type")
            if ev_type == "audio-start":
                rate = int(data.get("rate", rate))
                width = int(data.get("width", width))
                channels = int(data.get("channels", channels))
            elif ev_type == "audio-chunk":
                pcm_chunks.append(raw_payload)
            elif ev_type == "audio-stop":
                break
            elif ev_type == "error":
                raise RuntimeError(data.get("text", "Wyoming synthesis error"))

        _pcm_to_mp3(b"".join(pcm_chunks), rate, width, channels, out_path)


def generate_kokoro(word: str, out_path: Path, url: str, voice: str, speed: float) -> None:
    payload = json.dumps(
        {
            "model": "kokoro",
            "input": word,
            "voice": voice,
            "speed": speed,
            "response_format": "mp3",
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        out_path.write_bytes(resp.read())


def generate_piper_http(word: str, out_path: Path, url: str) -> None:
    payload = json.dumps({"text": word}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    wav_path = out_path.with_suffix(".wav")
    with urllib.request.urlopen(req, timeout=30) as resp:
        wav_path.write_bytes(resp.read())

    try:
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path), "-b:a", "64k", str(out_path)],
            check=True,
        )
        wav_path.unlink(missing_ok=True)
    except FileNotFoundError:
        pass


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate SproutLearn word audio")
    parser.add_argument("--backend", choices=["wyoming", "kokoro", "piper"], default="wyoming")
    parser.add_argument("--host", default="localhost", help="Wyoming host")
    parser.add_argument("--port", type=int, default=10210, help="Wyoming port (10210=kokoro, 10200=piper)")
    parser.add_argument("--url", default="http://localhost:8880/v1/audio/speech", help="HTTP TTS URL")
    parser.add_argument("--voice", default="", help="Optional voice name (e.g. af_bella)")
    parser.add_argument("--speed", type=float, default=0.92)
    parser.add_argument("--limit", type=int, default=0, help="Optional max words to generate (0=all)")
    parser.add_argument("--force", action="store_true", help="Overwrite existing files")
    args = parser.parse_args()

    OUT_WORDS.mkdir(parents=True, exist_ok=True)
    words = extract_words()
    if args.limit > 0:
        words = words[: args.limit]
    print(f"Found {len(words)} words. Backend: {args.backend}. Output: {OUT_WORDS}")

    generated = 0
    skipped = 0
    for idx, word in enumerate(words, 1):
        out_path = OUT_WORDS / f"{slugify(word)}.mp3"
        if out_path.exists() and not args.force:
            skipped += 1
            continue
        try:
            if args.backend == "wyoming":
                generate_wyoming(word, out_path, args.host, args.port, args.voice or None)
            elif args.backend == "kokoro":
                generate_kokoro(word, out_path, args.url, args.voice or "af_bella", args.speed)
            else:
                generate_piper_http(word, out_path, args.url)
            generated += 1
            if generated % 50 == 0 or idx == len(words):
                print(f"  [{idx}/{len(words)}] generated {generated}...")
        except (urllib.error.URLError, OSError, RuntimeError) as exc:
            print(f"Error on '{word}': {exc}", file=sys.stderr)
            return 1

    print(f"Done! Generated: {generated}, Skipped existing: {skipped}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
