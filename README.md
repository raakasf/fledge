# Fledge 🐣

**Live Demo:** https://a42709f3.fledge-4rm.pages.dev  
**License:** GNU GPLv3 ([LICENSE](./LICENSE))

Free, ad-free, open-source, offline-ready learning PWA built around a simple goal: **learn together with parents first, then set kids free to read and solve on their own** (Ages 2 to Grade 4).

## Features

- **Little Explorers (Ages 2–4):** ABCs, Numbers 0–10, Animals & Sounds, Colors & Shapes, Body & World
- **Phonics, Blending & Affixes (Ages 4–8):**
  - **10 Progressive Lessons** (`Start Here`): letter sounds, continuous blending, **Funny Words** (irregular words like `to`, `of`, `said`, `was`), mini reads, and animated **Story Time** scenes
  - **Tap & Blend + Spell Mode:** 164 decodable words with phoneme-by-phoneme tapping, word blending, and an interactive **Spell Mode**
  - **44 Phonemes & Prefixes/Suffixes**
  - **Revision Games:** Sound Quiz, Letter Die, and a non-repeating Word Wheel
- **Sight Words (Pre-K to Grade 4):** 1,315 Dolch & Fry words across 16 levels with Flashcards, Listening Quiz, Letter Die, and Word Wheel
- **Math Journey (Ages 3 to Grade 4):** Counting, addition/subtraction with interactive visual objects, skip counting, multiplication/division, and fractions
- **Printable Flashcards PDF:** Downloadable 14-page US Letter PDF (`public/fledge-flashcards.pdf`) organized by lesson with dashed cut lines
- **Parent Voice Studio & Offline PWA:** Record your own voice for all 44 phonemes in the browser (`AudioWorkletNode` → WAV → `IndexedDB`), cached offline via `vite-plugin-pwa`

---

## Run Locally (Development)

**Prerequisites:** Node.js `22+` and `npm`.

```bash
git clone https://github.com/raakasf/fledge.git
cd fledge
npm install
npm run dev
```

Open the local Vite URL printed in the terminal (default `http://localhost:5173`).

### Build, Lint & Preview

```bash
npm run lint      # Run oxlint
npm run build     # Type-check (tsc -b) and build production bundle to dist/
npm run preview   # Preview the production dist/ build locally
```

Optional build-time environment variables:

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_BASE_PATH` | `/` | Base URL path (set to `/<repo>/` for GitHub Pages subpath hosting) |
| `VITE_FEEDBACK_EMAIL` | `""` | Email address pre-filled in the top-bar **Send Feedback** `mailto:` button |

---

## Run with Docker

```bash
docker compose up -d --build
```

Open `http://localhost:9090`.

To deploy `dist/` directly to Cloudflare Pages:

```bash
npm run build
npx wrangler pages deploy dist --project-name=fledge
```

---

## Developer Scripts

### Regenerate Printable Flashcards PDF

Generates `public/fledge-flashcards.pdf` directly from `src/data/lessons.ts` and `src/data/phonics.ts` (requires Node 22+):

```bash
node --experimental-strip-types scripts/generate-flashcards-pdf.mjs
```

### Batch-Generate Word & Phoneme Audio

Pre-generated static MP3s live in `public/audio/words/` and `public/audio/phonemes/`. You can regenerate them with `ffmpeg` and Python 3 using local Wyoming Kokoro/Piper, HTTP Kokoro, or Gemini TTS:

```bash
# Local Wyoming Kokoro (port 10210) or Piper (port 10200)
python3 scripts/generate_audio.py --backend wyoming --host localhost --port 10210

# Regenerate specific words only
python3 scripts/generate_audio.py --backend wyoming --host localhost --port 10210 --force --words cup

# Optional: Gemini TTS API for specific words or phonemes
GEMINI_API_KEY="your-key" python3 scripts/generate_audio.py --backend gemini --voice Kore --delay 7 --force --words fed tub
```

---

## Project Structure

```text
src/
  components/   # UI modules (Explorers, Phonics, SightWords, Math, HelpModal, SettingsModal, WordWheel, etc.)
  data/         # Curriculum data (lessons.ts, phonics.ts, sightWords.ts, math.ts, explorers.ts, stages.ts)
  utils/        # Audio/speech engine (speech.ts), AudioWorklet WAV recorder (wavRecorder.ts), IndexedDB & localStorage helpers
scripts/        # PDF flashcard generator & batch TTS audio generator
public/         # Static assets, PWA icons, printable PDF, and pre-generated audio MP3s
```

---

## Parent Voice Studio & Recording Tips

Open **Settings (⚙️)** in the top bar (or **🎙️ Record Sounds** in Phonics) to record your own voice for all 44 phonics sounds (saved locally in `IndexedDB`).

- **Kids prefer a parent's voice:** Hearing a familiar voice makes early phonics and blending clearer and more engaging than synthetic TTS.
- **Hold continuous sounds for 3–5 seconds:** For continuous sounds (`/m/`, `/s/`, `/f/`, `/l/`, `/n/`, `/r/`, `/v/`, `/z/`, `/sh/`, `/th/`, and vowels), hold one steady, smooth sound for **3–5 seconds**.
- **Keep stop sounds crisp:** For stop consonants (`/b/`, `/c/`, `/d/`, `/g/`, `/h/`, `/j/`, `/k/`, `/p/`, `/t/`, `/w/`), keep the sound short and clipped without adding `"uh"`.
