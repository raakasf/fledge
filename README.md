# Fledge

Free, ad-free, offline-ready learning PWA built around a simple goal: **learn together with parents first, then set kids free to read and solve on their own** (Ages 2 to Grade 4):

- **Little Explorers (Ages 2–4):** ABCs, Numbers 0–10, Animals & Sounds, Colors & Shapes, Body & World
- **Phonics, Blending & Affixes (Ages 4–8):** 44 English phonemes, Tap & Blend word cards, Prefixes & Suffixes, Sound Quiz
- **Sight Words (Pre-K to Grade 4):** Full Dolch (315) & Fry (1,000) decks with Flashcards & Listening Quiz
- **Math Journey (Ages 3 to Grade 4):** Counting, +/- , skip counting, multiplication/division, and fractions

## Parent Voice Studio & Recording Tips

Open the **Settings (⚙️)** button in the top bar (or **🎙️ Record Sounds** in Phonics) to record your own voice for all 44 phonics sounds (saved locally in IndexedDB).

- **Kids prefer their parents' voice:** Hearing a familiar parent's voice makes early phonics and blending much clearer and more engaging than synthetic TTS.

- **Hold continuous sounds for 3–5 seconds:** For continuous sounds like `/m/`, `/s/`, `/f/`, `/l/`, `/n/`, `/r/`, `/v/`, `/z/`, `/sh/`, `/th/`, and short vowels (`/a/`, `/e/`, `/i/`, `/o/`, `/u/`), hold one steady, smooth sound for **3–5 seconds** (e.g., `"ssssss"` instead of `"suh"`).

- **Keep stop sounds crisp:** For stop consonants (`/b/`, `/c/`, `/d/`, `/g/`, `/k/`, `/p/`, `/t/`), keep the sound short and clipped without adding a heavy `"uh"` at the end.

## Kokoro / Piper Batch Audio

You can also pre-generate static MP3s for all 1,164+ words using your self-hosted Wyoming Kokoro or Piper container:

```bash
python3 scripts/generate_audio.py --backend wyoming --host localhost --port 10210
```

## Run with Docker

```bash
docker compose up -d --build
```

Open `http://localhost:9090`.
