// Persistent local progress & audio preferences for SproutLearn.

export type StageId = 'explorers' | 'phonics' | 'sight-words' | 'math';
export type AudioBackend = 'auto' | 'browser' | 'kokoro';

export interface ProgressState {
  activeStage: StageId;
  stars: number;
  muted: boolean;
  sfxMuted: boolean;
  speechRate: number;
  audioBackend: AudioBackend;
  browserVoiceName: string;
  kokoroUrl: string;
  kokoroVoice: string;
  masteredIds: string[];
  sessionTimerMinutes: number;
}

const STORAGE_KEY = 'sproutlearn_progress_v1';

const DEFAULT_STATE: ProgressState = {
  activeStage: 'explorers',
  stars: 0,
  muted: false,
  sfxMuted: false,
  speechRate: 0.9,
  audioBackend: 'auto',
  browserVoiceName: '',
  kokoroUrl: 'http://localhost:8880/v1/audio/speech',
  kokoroVoice: 'af_bella',
  masteredIds: [],
  sessionTimerMinutes: 20,
};

export function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      activeStage: parsed.activeStage ?? DEFAULT_STATE.activeStage,
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      muted: Boolean(parsed.muted),
      sfxMuted: Boolean(parsed.sfxMuted),
      speechRate: typeof parsed.speechRate === 'number' ? parsed.speechRate : 0.9,
      audioBackend: parsed.audioBackend ?? DEFAULT_STATE.audioBackend,
      browserVoiceName:
        typeof parsed.browserVoiceName === 'string' ? parsed.browserVoiceName : '',
      kokoroUrl: typeof parsed.kokoroUrl === 'string' ? parsed.kokoroUrl : DEFAULT_STATE.kokoroUrl,
      kokoroVoice:
        typeof parsed.kokoroVoice === 'string' ? parsed.kokoroVoice : DEFAULT_STATE.kokoroVoice,
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      sessionTimerMinutes:
        typeof parsed.sessionTimerMinutes === 'number' &&
        parsed.sessionTimerMinutes >= 1 &&
        parsed.sessionTimerMinutes <= 120
          ? Math.round(parsed.sessionTimerMinutes)
          : 20,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveProgress(state: ProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
}
