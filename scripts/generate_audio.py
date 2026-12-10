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
import base64
import io
import json
import os
import re
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SIGHT_FILE = ROOT / "src" / "data" / "sightWords.ts"
PHONICS_FILE = ROOT / "src" / "data" / "phonics.ts"
LESSONS_FILE = ROOT / "src" / "data" / "lessons.ts"
EXPLORERS_FILE = ROOT / "src" / "data" / "explorers.ts"
OUT_WORDS = ROOT / "public" / "audio" / "words"
OUT_PHONEMES = ROOT / "public" / "audio" / "phonemes"

PHONEME_PROMPTS: dict[str, str] = {
    "a": "Hold the short 'a' sound (as in apple) smoothly for 5 seconds without saying the word apple: aaaaaaaaaaaaaaaa",
    "e": "Hold the short 'e' sound (as in egg) smoothly for 5 seconds without saying the word egg: eeeeeeeeeeeeeeee",
    "i": "Hold the short 'i' sound (as in igloo) smoothly for 5 seconds without saying the word igloo: iiiiiiiiiiiiiiii",
    "o": "Hold the short 'o' sound (as in octopus) smoothly for 5 seconds without saying the word octopus: ahhhhhhhhhhhhhhh",
    "u": "Hold the short 'u' sound (as in umbrella) smoothly for 5 seconds without saying the word umbrella: uhhhhhhhhhhhhhhh",
    "b": "Say only the crisp unvoiced/short /b/ consonant sound once, without adding 'uh'",
    "c": "Say only the crisp /k/ consonant sound once, without adding 'uh'",
    "d": "Say only the crisp /d/ consonant sound once, without adding 'uh'",
    "f": "Hold the /f/ fricative sound smoothly for 5 seconds: ffffffffffffffff",
    "g": "Say only the crisp hard /g/ consonant sound once, without adding 'uh'",
    "h": "Say only the short, soft breathy /h/ sound once, without adding 'uh'",
    "j": "Say only the crisp /j/ consonant sound once, without adding 'uh'",
    "k": "Say only the crisp /k/ consonant sound once, without adding 'uh'",
    "l": "Hold the /l/ consonant sound smoothly for 5 seconds: llllllllllllllll",
    "m": "Hold the /m/ consonant sound smoothly for 5 seconds: mmmmmmmmmmmmmmmm",
    "n": "Hold the /n/ consonant sound smoothly for 5 seconds: nnnnnnnnnnnnnnnn",
    "p": "Say only the crisp /p/ consonant sound once, without adding 'uh'",
    "qu": "Say only the crisp /kw/ sound once, without adding 'uh'",
    "r": "Hold the /r/ consonant sound smoothly for 5 seconds: rrrrrrrrrrrrrrrr",
    "s": "Hold the /s/ consonant sound smoothly for 5 seconds: ssssssssssssssss",
    "t": "Say only the crisp /t/ consonant sound once, without adding 'uh'",
    "v": "Hold the /v/ consonant sound smoothly for 5 seconds: vvvvvvvvvvvvvvvv",
    "w": "Say only the short /w/ sound as in 'wet' once, without adding 'uh'",
    "x": "Say only the crisp /ks/ sound once",
    "y": "Say only the /y/ sound as in yes once",
    "z": "Hold the /z/ consonant sound smoothly for 5 seconds: zzzzzzzzzzzzzzzz",
    "a_e": "Hold the long 'a' vowel sound (as in cake) smoothly for 5 seconds: ayyyyyyyyyyyyyyy",
    "ee": "Hold the long 'e' vowel sound (as in tree) smoothly for 5 seconds: eeeeeeeeeeeeeeee",
    "i_e": "Hold the long 'i' vowel sound (as in bike) smoothly for 5 seconds: iiiiiiiiiiiiiiii",
    "o_e": "Hold the long 'o' vowel sound (as in boat) smoothly for 5 seconds: ohhhhhhhhhhhhhhh",
    "u_e": "Hold the long 'u' vowel sound (as in flute) smoothly for 5 seconds: oooooooooooooooo",
    "sh": "Hold the /sh/ sound smoothly for 5 seconds: shhhhhhhhhhhhhhh",
    "ch": "Say only the crisp /ch/ sound once, without adding 'uh'",
    "th": "Hold the unvoiced /th/ sound (as in thumb) smoothly for 5 seconds: thhhhhhhhhhhhhhh",
    "wh": "Say only the breathy /wh/ sound once",
    "ck": "Say only the crisp /k/ sound once, without adding 'uh'",
    "ng": "Hold the /ng/ nasal sound (as in ring) smoothly for 5 seconds: nggggggggggggggg",
    "oo": "Hold the /oo/ vowel sound (as in moon) smoothly for 5 seconds: oooooooooooooooo",
    "ow": "Hold the /ow/ vowel sound (as in cow) smoothly: owwwwwwww",
    "oi": "Hold the /oi/ vowel sound (as in coin) smoothly: oiiiiiiii",
    "ar": "Hold the /ar/ sound (as in car) smoothly for 5 seconds: arrrrrrrrrrrrrrr",
    "er": "Hold the /er/ sound (as in fern) smoothly for 5 seconds: errrrrrrrrrrrrrr",
    "ir": "Hold the /ir/ sound (as in bird) smoothly for 5 seconds: irrrrrrrrrrrrrrr",
    "or": "Hold the /or/ sound (as in fork) smoothly for 5 seconds: orrrrrrrrrrrrrrr",
}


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

    lessons_src = LESSONS_FILE.read_text(encoding="utf-8")
    for m in re.finditer(r"word:\s*'([^']+)'", lessons_src):
        words.add(m.group(1))

    explorers_src = EXPLORERS_FILE.read_text(encoding="utf-8")
    for m in re.finditer(r"spokenText:\s*'([^']+)'", explorers_src):
        words.add(m.group(1))

    return sorted(w for w in words if re.search(r"[a-zA-Z0-9]", w))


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


def generate_gemini(
    word: str,
    out_path: Path,
    api_key: str,
    voice: str,
    prompt_override: str | None = None,
) -> bool:
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        "gemini-2.5-flash-preview-tts:generateContent"
    )
    if prompt_override:
        prompts = [prompt_override]
    else:
        transcript = word if word[-1] in ".!?" else f"{word}."
        prompts = [transcript, f"Say clearly: {transcript}", f"Read aloud: {transcript}"]

    for attempt in range(5):
        text = prompts[min(attempt, len(prompts) - 1)]
        payload = json.dumps(
            {
                "contents": [{"parts": [{"text": text}]}],
                "generationConfig": {
                    "responseModalities": ["AUDIO"],
                    "speechConfig": {
                        "voiceConfig": {
                            "prebuiltVoiceConfig": {"voiceName": voice},
                        }
                    },
                },
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                body = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            if exc.code in (429, 500, 502, 503, 504) and attempt < 4:
                wait = 2 ** (attempt + 1)
                print(f"  [retry {attempt + 1}] HTTP {exc.code} on '{word}', waiting {wait}s...", file=sys.stderr)
                time.sleep(wait)
                continue
            detail = exc.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"HTTP {exc.code}: {detail}") from exc
        except (urllib.error.URLError, TimeoutError, socket.timeout) as exc:
            if attempt < 4:
                wait = 2 ** (attempt + 1)
                print(f"  [retry {attempt + 1}] Network/timeout ({exc}) on '{word}', waiting {wait}s...", file=sys.stderr)
                time.sleep(wait)
                continue
            raise

        cand = (body.get("candidates") or [{}])[0]
        parts = (cand.get("content") or {}).get("parts") or []
        if parts and "inlineData" in parts[0]:
            pcm_bytes = base64.b64decode(parts[0]["inlineData"]["data"])
            _pcm_to_mp3(pcm_bytes, 24000, 2, 1, out_path)
            return True

        reason = cand.get("finishReason", "UNKNOWN")
        if attempt < 4:
            wait = 2 ** attempt
            print(f"  [retry {attempt + 1}] Empty audio ({reason}) on '{word}', retrying in {wait}s...", file=sys.stderr)
            time.sleep(wait)
            continue

        print(f"  [warn] Skipped '{word}' (finishReason={reason})", file=sys.stderr)
        return False

    return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Fledge word or phoneme audio")
    parser.add_argument("--target", choices=["words", "phonemes"], default="words")
    parser.add_argument("--backend", choices=["wyoming", "kokoro", "piper", "gemini"], default="wyoming")
    parser.add_argument("--host", default="localhost", help="Wyoming host")
    parser.add_argument("--port", type=int, default=10210, help="Wyoming port (10210=kokoro, 10200=piper)")
    parser.add_argument("--url", default="http://localhost:8880/v1/audio/speech", help="HTTP TTS URL")
    parser.add_argument("--voice", default="", help="Optional voice name (e.g. af_bella, or Kore for Gemini)")
    parser.add_argument("--speed", type=float, default=0.92)
    parser.add_argument("--words", nargs="*", default=[], help="Optional specific words or phoneme IDs to generate")
    parser.add_argument("--delay", type=float, default=0.0, help="Delay in seconds between requests")
    parser.add_argument("--limit", type=int, default=0, help="Optional max items to generate (0=all)")
    parser.add_argument("--force", action="store_true", help="Overwrite existing files")
    args = parser.parse_args()

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if args.backend == "gemini" and not gemini_key:
        print("Error: GEMINI_API_KEY environment variable is required for --backend gemini", file=sys.stderr)
        return 1

    out_dir = OUT_PHONEMES if args.target == "phonemes" else OUT_WORDS
    out_dir.mkdir(parents=True, exist_ok=True)
    if args.words:
        items = args.words
    elif args.target == "phonemes":
        items = list(PHONEME_PROMPTS.keys())
    else:
        items = extract_words()
    if args.limit > 0:
        items = items[: args.limit]
    print(f"Found {len(items)} {args.target}. Backend: {args.backend}. Output: {out_dir}")

    generated = 0
    skipped = 0
    for idx, word in enumerate(items, 1):
        out_path = out_dir / f"{slugify(word)}.mp3"
        if out_path.exists() and not args.force:
            skipped += 1
            continue
        try:
            if args.backend == "wyoming":
                generate_wyoming(word, out_path, args.host, args.port, args.voice or None)
            elif args.backend == "kokoro":
                generate_kokoro(word, out_path, args.url, args.voice or "af_bella", args.speed)
            elif args.backend == "gemini":
                override = PHONEME_PROMPTS.get(word) if args.target == "phonemes" else None
                generate_gemini(word, out_path, gemini_key, args.voice or "Kore", override)
                if args.delay > 0:
                    time.sleep(args.delay)
            else:
                generate_piper_http(word, out_path, args.url)
            generated += 1
            if generated % 50 == 0 or idx == len(items):
                print(f"  [{idx}/{len(items)}] generated {generated}...")
        except (urllib.error.URLError, OSError, RuntimeError) as exc:
            print(f"Error on '{word}': {exc}", file=sys.stderr)
            return 1

    print(f"Done! Generated: {generated}, Skipped existing: {skipped}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
