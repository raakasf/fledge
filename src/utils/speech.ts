// Layered audio & speech engine:
// 1. User-recorded clip in IndexedDB (highest priority — ideal for phonemes!)
// 2. Pre-generated static MP3/OGG in /audio/phonemes/ or /audio/words/ (Kokoro/Piper batch)
// 3. Optional live Kokoro / OpenAI-compatible TTS endpoint
// 4. Browser Web Speech API fallback (prefers natural/Google voices over eSpeak)

import { getRecording } from './audioStore';
import type { AudioBackend } from './progress';

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  muted?: boolean;
  loop?: boolean;
  audioBackend?: AudioBackend;
  browserVoiceName?: string;
  kokoroUrl?: string;
  kokoroVoice?: string;
  recordingKey?: string;
  staticAudioPath?: string;
}

const PHONEME_SPEECH_FALLBACK: Record<string, string> = {
  a: 'apple',
  b: 'buh',
  c: 'kuh',
  d: 'duh',
  e: 'egg',
  f: 'fff',
  g: 'guh',
  h: 'huh',
  i: 'igloo',
  j: 'juh',
  k: 'kuh',
  l: 'lll',
  m: 'mmm',
  n: 'nnn',
  o: 'octopus',
  p: 'puh',
  qu: 'kwuh',
  r: 'rrr',
  s: 'sss',
  t: 'tuh',
  u: 'umbrella',
  v: 'vvv',
  w: 'wuh',
  x: 'ks',
  y: 'yuh',
  z: 'zzz',
  sh: 'shh',
  ch: 'chuh',
  th: 'thh',
  wh: 'wuh',
  ck: 'kuh',
  ng: 'ing',
  ee: 'ee',
  oo: 'oo',
  ar: 'ar',
  er: 'er',
  or: 'or',
};

let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let playbackCtx: AudioContext | null = null;
let loopGeneration = 0;
let loopTimer: ReturnType<typeof setTimeout> | null = null;

function ensurePlaybackContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!playbackCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) playbackCtx = new Ctx();
  }
  if (playbackCtx && playbackCtx.state === 'suspended') {
    playbackCtx.resume().catch(() => {});
  }
  return playbackCtx;
}

function stopActiveAudio(): void {
  if (activeBufferSource) {
    try {
      activeBufferSource.stop();
    } catch {
      // Ignore if already stopped
    }
    activeBufferSource.disconnect();
    activeBufferSource = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  loopGeneration++;
  if (loopTimer) {
    clearTimeout(loopTimer);
    loopTimer = null;
  }
  stopActiveAudio();
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

function pickBestVoice(preferredName?: string): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName);
    if (exact) return exact;
  }

  return (
    voices.find((v) => /natural|google us english|samantha|ava|aria|jenny/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith('en-US') && !/espeak/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith('en') && !/espeak/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith('en')) ??
    voices[0]
  );
}

async function playBlob(blob: Blob): Promise<boolean> {
  if (blob.size <= 44) return false;
  stopActiveAudio();

  // Try HTMLAudioElement first (matches playStaticUrl which works reliably on Safari for WAV/MP3)
  const htmlPlayed = await new Promise<boolean>((resolve) => {
    const url = URL.createObjectURL(blob);
    activeObjectUrl = url;
    const audio = new Audio(url);
    activeAudio = audio;
    audio.onended = () => resolve(true);
    audio.onerror = () => resolve(false);
    audio.play().catch(() => resolve(false));
  });
  if (htmlPlayed) return true;

  // Fallback to Web Audio API decodeAudioData if Safari blocked HTMLAudioElement after async await
  const ctx = ensurePlaybackContext();
  if (ctx) {
    try {
      if (ctx.state !== 'running') {
        await ctx.resume();
      }
      const arr = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      return await new Promise<boolean>((resolve) => {
        const src = ctx.createBufferSource();
        src.buffer = decoded;
        src.connect(ctx.destination);
        activeBufferSource = src;
        src.onended = () => {
          if (activeBufferSource === src) activeBufferSource = null;
          resolve(true);
        };
        src.start(0);
      });
    } catch {
      return false;
    }
  }

  return false;
}

async function playStaticUrl(path: string): Promise<boolean> {
  const htmlPlayed = await new Promise<boolean>((resolve) => {
    stopActiveAudio();
    const audio = new Audio(path);
    activeAudio = audio;
    audio.onended = () => resolve(true);
    audio.onerror = () => resolve(false);
    audio.play().catch(() => resolve(false));
  });
  if (htmlPlayed) return true;

  // Fallback to unlocked AudioContext if Safari blocked HTMLAudioElement after async await
  const ctx = ensurePlaybackContext();
  if (!ctx) return false;
  try {
    const res = await fetch(path);
    if (!res.ok) return false;
    const arr = await res.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arr);
    return await new Promise<boolean>((resolve) => {
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.connect(ctx.destination);
      activeBufferSource = src;
      src.onended = () => {
        if (activeBufferSource === src) activeBufferSource = null;
        resolve(true);
      };
      src.start(0);
    });
  } catch {
    return false;
  }
}

async function speakViaKokoro(
  text: string,
  url: string,
  voice: string,
  rate: number
): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'kokoro',
        input: text,
        voice,
        speed: rate,
        response_format: 'mp3',
      }),
    });
    if (!res.ok) return false;
    const blob = await res.blob();
    return await playBlob(blob);
  } catch {
    return false;
  }
}

function speakViaBrowser(
  text: string,
  rate: number,
  pitch: number,
  preferredVoice?: string
): void {
  if (!isSpeechSupported() || !text.trim()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickBestVoice(preferredVoice);
  if (voice) utterance.voice = voice;
  utterance.lang = 'en-US';
  utterance.rate = rate;
  utterance.pitch = pitch;
  window.speechSynthesis.speak(utterance);
}

export function slugifyWord(word: string): string {
  return word.toLowerCase().trim().replace(/[^a-z0-9_-]+/g, '-');
}

export type SpeakResult = 'recording' | 'static' | 'kokoro' | 'browser' | 'kokoro-fallback' | 'muted';

export async function speakText(text: string, options: SpeakOptions = {}): Promise<SpeakResult> {
  const {
    rate = 0.9,
    pitch = 1.04,
    muted = false,
    audioBackend = 'auto',
    browserVoiceName,
    kokoroUrl = 'http://localhost:8880/v1/audio/speech',
    kokoroVoice = 'af_bella',
    recordingKey,
    staticAudioPath,
  } = options;

  if (muted || !text.trim()) return 'muted';
  ensurePlaybackContext();
  stopSpeaking();

  // 1. Custom parent/user recording in IndexedDB (always highest priority)
  const recKey = recordingKey ?? `word:${slugifyWord(text)}`;
  const recorded = await getRecording(recKey);
  if (recorded && (await playBlob(recorded))) return 'recording';

  // 2. Live Kokoro HTTP API when explicitly selected
  if (audioBackend === 'kokoro' && kokoroUrl) {
    const ok = await speakViaKokoro(text, kokoroUrl, kokoroVoice, rate);
    if (ok) return 'kokoro';
    speakViaBrowser(text, rate, pitch, browserVoiceName);
    return 'kokoro-fallback';
  }

  // 3. Pre-generated static file (e.g. audio/words/apple.mp3 or audio/words/a-is-for-apple.mp3) in Auto mode
  if (audioBackend === 'auto') {
    const base = import.meta.env.BASE_URL || '/';
    const slug = slugifyWord(text);
    const candidatePath = staticAudioPath ?? (slug ? `${base}audio/words/${slug}.mp3` : undefined);
    if (candidatePath && (await playStaticUrl(candidatePath))) return 'static';
  }

  // 4. Browser Web Speech API
  speakViaBrowser(text, rate, pitch, browserVoiceName);
  return 'browser';
}

export async function speakPhoneme(
  phonemeIdOrGrapheme: string,
  options: SpeakOptions = {}
): Promise<SpeakResult> {
  const key = slugifyWord(phonemeIdOrGrapheme);
  const {
    muted = false,
    loop = false,
    rate = 0.8,
    audioBackend = 'auto',
    browserVoiceName,
    kokoroUrl,
    kokoroVoice,
  } = options;
  if (muted) return 'muted';

  ensurePlaybackContext();
  stopSpeaking();
  const gen = loopGeneration;

  const playOnce = async (): Promise<SpeakResult> => {
    if (gen !== loopGeneration) return 'muted';

    // 1. Custom recorded phoneme in IndexedDB
    const recorded = await getRecording(`phoneme:${key}`);
    if (recorded && (await playBlob(recorded))) return 'recording';

    // 2. Pre-generated static phoneme file
    if (audioBackend === 'auto') {
      const base = import.meta.env.BASE_URL || '/';
      if (await playStaticUrl(`${base}audio/phonemes/${key}.mp3`)) return 'static';
    }

    // 3. Fallback text
    const fallbackText = PHONEME_SPEECH_FALLBACK[key] ?? key;
    if (audioBackend === 'kokoro' && kokoroUrl) {
      const ok = await speakViaKokoro(fallbackText, kokoroUrl, kokoroVoice ?? 'af_bella', rate);
      if (ok) return 'kokoro';
      speakViaBrowser(fallbackText, rate, 1.05, browserVoiceName);
      return 'kokoro-fallback';
    }
    speakViaBrowser(fallbackText, rate, 1.05, browserVoiceName);
    return 'browser';
  };

  const result = await playOnce();

  if (loop && gen === loopGeneration && (result === 'recording' || result === 'static')) {
    let remaining = 2; // already played once above -> 3 times total
    const scheduleNext = () => {
      if (gen !== loopGeneration || remaining <= 0) return;
      loopTimer = setTimeout(async () => {
        if (gen !== loopGeneration) return;
        remaining -= 1;
        await playOnce();
        scheduleNext();
      }, 420);
    };
    scheduleNext();
  }

  return result;
}
