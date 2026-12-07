// Zero-dependency Web Audio API sound effects for kid-friendly feedback.

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  startTimeOffset = 0,
  volume = 0.14
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + startTimeOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTap(muted = false): void {
  if (muted) return;
  playTone(520, 0.08, 'sine', 0, 0.08);
}

export function playSuccess(muted = false): void {
  if (muted) return;
  playTone(523.25, 0.14, 'triangle', 0, 0.14); // C5
  playTone(659.25, 0.14, 'triangle', 0.08, 0.14); // E5
  playTone(783.99, 0.22, 'triangle', 0.16, 0.16); // G5
}

export function playTryAgain(muted = false): void {
  if (muted) return;
  playTone(300, 0.15, 'sine', 0, 0.1);
  playTone(240, 0.2, 'sine', 0.1, 0.1);
}

export function playCelebrate(muted = false): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((note, idx) => {
    playTone(note, 0.22, 'triangle', idx * 0.09, 0.15);
  });
}
