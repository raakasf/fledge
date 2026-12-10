#!/usr/bin/env python3
"""Generate static Fledge audio assets. Run from the app root."""
import argparse
import os
import random
import re
import sys
import tempfile
import threading
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from dataclasses import dataclass

MODEL = 'gpt-4o-mini-tts'
VOICE = 'nova'
WORD_INSTRUCTIONS = 'Speak clearly, warmly, and naturally at a child-friendly pace. Say only the exact text provided.'
# IPA and example words are cues, not words to be read aloud.
CRISP = {
    'b': ('b', 'bat'), 'c': ('k', 'cat'), 'd': ('d', 'dog'),
    'g': ('ɡ', 'go'), 'h': ('h', 'hat'), 'j': ('dʒ', 'jam'),
    'k': ('k', 'kite'), 'p': ('p', 'pig'), 'qu': ('kw', 'quick'),
    't': ('t', 'top'), 'w': ('w', 'wet'), 'x': ('ks', 'box (final sound)'),
    'y': ('j', 'yes'), 'ch': ('tʃ', 'chip'), 'wh': ('w', 'when'),
    'ck': ('k', 'duck (final sound)'),
}
CONTINUOUS = {
    'a': ('æ', 'cat'), 'e': ('ɛ', 'bed'), 'i': ('ɪ', 'sit'),
    'o': ('ɑ', 'hot'), 'u': ('ʌ', 'cup'), 'f': ('f', 'fan'),
    'l': ('l', 'leaf'), 'm': ('m', 'map'), 'n': ('n', 'net'),
    'r': ('ɹ', 'red'), 's': ('s', 'sun'), 'v': ('v', 'van'),
    'z': ('z', 'zip'), 'a_e': ('eɪ', 'cake'), 'ee': ('i', 'see'),
    'i_e': ('aɪ', 'bike'), 'o_e': ('oʊ', 'home'), 'u_e': ('ju', 'cute'),
    'sh': ('ʃ', 'ship'), 'th': ('θ', 'thin'), 'ng': ('ŋ', 'sing (final sound)'),
    'oo': ('u', 'moon'), 'ow': ('aʊ', 'cow'), 'oi': ('ɔɪ', 'coin'),
    'ar': ('ɑɹ', 'car'), 'er': ('ɝ', 'her'), 'ir': ('ɝ', 'bird'),
    'or': ('ɔɹ', 'fork'),
}
assert len(CRISP) + len(CONTINUOUS) == 44
LOCAL = threading.local()

@dataclass(frozen=True)
class Job:
    kind: str
    id: str
    path: Path
    text: str
    instructions: str


def slug(word):
    return re.sub(r'[^a-z0-9_-]+', '-', word.lower().strip())


def make_jobs(args):
    jobs = []
    root = args.root / 'public' / 'audio'
    if args.only in ('all', 'words'):
        source = args.words if args.words.is_absolute() else args.root / args.words
        seen = {}
        for line in source.read_text(encoding='utf-8-sig').splitlines():
            word = line.strip()
            if not word:
                continue
            name = slug(word)
            if name in seen:
                if seen[name] != word:
                    raise ValueError(f'Slug collision {name!r}: {seen[name]!r} and {word!r}')
                continue
            seen[name] = word
            jobs.append(Job('words', name, root / 'words' / (name + '.mp3'), word, WORD_INSTRUCTIONS))
    if args.only in ('all', 'phonemes'):
        for mapping, continuous in ((CRISP, False), (CONTINUOUS, True)):
            for name, (ipa, example) in mapping.items():
                timing = ('Sustain the sound smoothly for approximately 4–5 seconds, '
                          'without repeating it. For a diphthong, make one smooth vowel glide.'
                          if continuous else 'Say the sound once, briefly and crisply. Do not prolong or repeat it.')
                instructions = (f'You are an American English phonics teacher. Produce ONLY the sound /{ipa}/ '
                    f'as in {example}. The input is a phoneme label, not text to read aloud. '
                    f'{timing} Do not say the letter name, example word, phonetic notation, '
                    'or any explanation. Do not add a trailing uh or schwa. Use a clear, warm voice.')
                jobs.append(Job('phonemes', name, root / 'phonemes' / (name + '.mp3'), ipa, instructions))
    if args.ids:
        wanted = set(args.ids)
        missing = wanted - {j.id for j in jobs}
        if missing:
            raise ValueError(f'Unknown IDs: {sorted(missing)}')
        jobs = [j for j in jobs if j.id in wanted]
    return jobs


def generate(job, args):
    from openai import OpenAI, APIStatusError, APIConnectionError
    if job.path.exists() and job.path.stat().st_size > 0 and not args.force:
        return 'skipped', job, ''
    if not hasattr(LOCAL, 'client'):
        LOCAL.client = OpenAI(max_retries=0, timeout=90.0)
    job.path.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(args.retries + 1):
        tmp = None
        try:
            with tempfile.NamedTemporaryFile(dir=job.path.parent, suffix='.part', delete=False) as f:
                tmp = Path(f.name)
            with LOCAL.client.audio.speech.with_streaming_response.create(
                model=MODEL, voice=VOICE, response_format='mp3',
                input=job.text, instructions=job.instructions,
            ) as response:
                response.stream_to_file(tmp)
            if tmp.stat().st_size == 0:
                raise IOError('Empty audio response')
            os.replace(tmp, job.path)
            return 'generated', job, ''
        except Exception as exc:
            retryable = isinstance(exc, APIConnectionError) or (
                isinstance(exc, APIStatusError) and (exc.status_code == 429 or 500 <= exc.status_code < 600))
            code = getattr(exc, 'code', None)
            if code in ('insufficient_quota', 'billing_hard_limit_reached'):
                retryable = False
            if not retryable or attempt == args.retries:
                return 'failed', job, str(exc)
            delay = min(60, 2 ** attempt) + random.uniform(0, 1)
            headers = getattr(getattr(exc, 'response', None), 'headers', {})
            try:
                delay = max(delay, float(headers.get('retry-after', 0)))
            except (TypeError, ValueError):
                pass
            print(f'Retrying {job.kind}/{job.id} in {delay:.1f}s', file=sys.stderr, flush=True)
            time.sleep(delay)
        finally:
            if tmp is not None:
                tmp.unlink(missing_ok=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root', type=Path, default=Path('.'))
    p.add_argument('--words', type=Path, default=Path('words.txt'))
    p.add_argument('--only', choices=['all', 'words', 'phonemes'], default='all')
    p.add_argument('--ids', nargs='+', help='Only these exact filename slugs/phoneme IDs')
    p.add_argument('--workers', type=int, default=5)
    p.add_argument('--retries', type=int, default=5, help='Retries after initial attempt')
    p.add_argument('--force', action='store_true')
    p.add_argument('--dry-run', action='store_true')
    p.add_argument('--limit', type=int, help='Maximum number of pending files to generate')
    args = p.parse_args()
    if args.workers < 1 or args.retries < 0 or (args.limit is not None and args.limit < 1):
        p.error('workers and limit must be positive; retries must be nonnegative')
    try:
        jobs = make_jobs(args)
    except (OSError, ValueError) as exc:
        p.error(str(exc))
    pending = [j for j in jobs if args.force or not j.path.exists() or j.path.stat().st_size == 0]
    counts = Counter(skipped=len(jobs)-len(pending))
    if args.limit is not None:
        pending = pending[:args.limit]
    print(f'{len(jobs)} selected; {counts["skipped"]} already exist; {len(pending)} queued.')
    if args.dry_run:
        for j in pending:
            print(f'{j.path} <- {j.text}')
        return 0
    if not pending:
        return 0
    if not os.environ.get('OPENAI_API_KEY'):
        p.error('Set OPENAI_API_KEY in your environment first.')
    try:
        import openai
    except ImportError:
        p.error('Install the SDK: python -m pip install --upgrade openai')
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {pool.submit(generate, j, args): j for j in pending}
        for i, future in enumerate(as_completed(futures), 1):
            try:
                status, job, error = future.result()
            except Exception as exc:
                status, job, error = 'failed', futures[future], str(exc)
            counts[status] += 1
            print(f'[{i}/{len(pending)}] {status}: {job.path}', flush=True)
            if error:
                print(f'  {error}', file=sys.stderr)
    print(f'Generated: {counts["generated"]}; skipped: {counts["skipped"]}; failed: {counts["failed"]}')
    return 1 if counts['failed'] else 0

if __name__ == '__main__':
    sys.exit(main())
