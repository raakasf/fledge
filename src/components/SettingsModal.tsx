import { Mic, Play, Square, Trash2, Volume2, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { PHONEME_CATALOG, type PhonemeEntry } from '../data/phonics';
import { deleteRecording, listRecordingKeys, saveRecording } from '../utils/audioStore';
import type { AudioBackend, ProgressState } from '../utils/progress';
import { slugifyWord, speakPhoneme, speakText } from '../utils/speech';
import { startWavRecording, type ActiveWavRecorder } from '../utils/wavRecorder';

interface Props {
  open: boolean;
  tab: 'audio' | 'recorder';
  onTabChange: (tab: 'audio' | 'recorder') => void;
  progress: ProgressState;
  onUpdate: (patch: Partial<ProgressState>) => void;
  onClose: () => void;
}

const CATEGORIES: Array<'All' | PhonemeEntry['category']> = [
  'All',
  'Short Vowels',
  'Consonants',
  'Long Vowels',
  'Digraphs & Teams',
  'R-Controlled',
];

export function SettingsModal({ open, tab, onTabChange, progress, onUpdate, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const [catFilter, setCatFilter] = useState<'All' | PhonemeEntry['category']>('All');
  const [recordedKeys, setRecordedKeys] = useState<Set<string>>(new Set());
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [customWord, setCustomWord] = useState('');
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [testStatus, setTestStatus] = useState<string | null>(null);
  const [recStatus, setRecStatus] = useState<string | null>(null);
  const [micDevices, setMicDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState('');
  const [liveLevel, setLiveLevel] = useState(0);

  const wavRecorderRef = useRef<ActiveWavRecorder | null>(null);

  const refreshMics = async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    const all = await navigator.mediaDevices.enumerateDevices();
    setMicDevices(all.filter((d) => d.kind === 'audioinput'));
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      setBrowserVoices(window.speechSynthesis.getVoices());
    };
    syncVoices();
    window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', syncVoices);
  }, []);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
      listRecordingKeys().then((keys) => setRecordedKeys(new Set(keys)));
      refreshMics();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      wavRecorderRef.current?.stop().catch(() => {});
    };
  }, []);

  const filteredPhonemes = useMemo(
    () =>
      catFilter === 'All'
        ? PHONEME_CATALOG
        : PHONEME_CATALOG.filter((p) => p.category === catFilter),
    [catFilter]
  );

  const recordedPhonemeCount = useMemo(
    () => PHONEME_CATALOG.filter((p) => recordedKeys.has(`phoneme:${p.id}`)).length,
    [recordedKeys]
  );

  const startOrStopRecording = async (key: string) => {
    setMicError(null);

    if (recordingKey === key && wavRecorderRef.current) {
      const recorder = wavRecorderRef.current;
      wavRecorderRef.current = null;
      setRecordingKey(null);
      setLiveLevel(0);
      const { blob, peak, durationSec } = await recorder.stop();
      if (blob.size <= 44 || durationSec < 0.05) {
        setMicError('No audio frames captured from microphone (0s). Check Safari mic input.');
        return;
      }
      const peakPct = Math.round(peak * 100);
      if (peak <= 0.001) {
        setMicError(
          `Microphone captured silence (0% input level over ${durationSec.toFixed(1)}s). Try selecting a different mic above.`
        );
        return;
      }
      await saveRecording(key, blob);
      setRecordedKeys((prev) => new Set(prev).add(key));
      const kb = Math.round(blob.size / 1024);
      setRecStatus(
        `Saved ${key} (${kb} KB, ${durationSec.toFixed(1)}s, mic peak ${peakPct}%). Tap ▶ to test.`
      );
      return;
    }

    if (recordingKey && wavRecorderRef.current) {
      await wavRecorderRef.current.stop().catch(() => {});
      wavRecorderRef.current = null;
      setLiveLevel(0);
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone recording is not supported in this browser (HTTPS or localhost required).');
      return;
    }

    try {
      const recorder = await startWavRecording(selectedMicId || undefined, setLiveLevel);
      wavRecorderRef.current = recorder;
      setRecordingKey(key);
      refreshMics();
    } catch {
      setMicError('Could not access microphone. Please allow mic permission in your browser.');
      wavRecorderRef.current = null;
      setRecordingKey(null);
    }
  };

  const handleDelete = async (key: string) => {
    await deleteRecording(key);
    setRecordedKeys((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  const audioOpts = {
    rate: progress.speechRate,
    muted: false,
    audioBackend: progress.audioBackend,
    browserVoiceName: progress.browserVoiceName,
    kokoroUrl: progress.kokoroUrl,
    kokoroVoice: progress.kokoroVoice,
  };

  const runVoiceTest = async () => {
    setTestStatus('Testing...');
    const result = await speakText('apple', audioOpts);
    const labels: Record<string, string> = {
      recording: 'Played your custom recording for "apple".',
      static: 'Played built-in audio (/audio/words/apple.mp3).',
      kokoro: 'Played via custom AI speech endpoint.',
      browser: 'Played via Browser Web Speech.',
      'kokoro-fallback':
        'AI speech endpoint unreachable — fell back to Browser Web Speech.',
      muted: 'Audio is muted.',
    };
    setTestStatus(labels[result] ?? result);
  };

  return (
    <dialog
      ref={dialogRef}
      className="settings-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <div className="dialog-header">
        <div>
          <h2 id={titleId}>Parent Settings & Voice Studio</h2>
          <p className="module-sub">
            Configure speech settings or record your own voice for all 44 phonics sounds.
          </p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="pill-row" role="tablist" aria-label="Settings sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'audio'}
          className={`pill-btn ${tab === 'audio' ? 'is-active' : ''}`}
          onClick={() => onTabChange('audio')}
        >
          🔊 Audio & TTS
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'recorder'}
          className={`pill-btn ${tab === 'recorder' ? 'is-active' : ''}`}
          onClick={() => onTabChange('recorder')}
        >
          🎙️ Record Sounds ({recordedPhonemeCount}/{PHONEME_CATALOG.length})
        </button>
      </div>

      {tab === 'audio' && (
        <div className="settings-body">
          <div className="field-group">
            <label htmlFor="audio-backend">Audio Source Priority</label>
            <select
              id="audio-backend"
              value={progress.audioBackend}
              onChange={(e) => {
                setTestStatus(null);
                onUpdate({ audioBackend: e.target.value as AudioBackend });
              }}
            >
              <option value="auto">Auto (Recordings → Built-in Audio → Browser)</option>
              <option value="browser">Browser Web Speech Only</option>
              <option value="kokoro">Custom AI Speech Endpoint (Advanced)</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="browser-voice">Browser Speech Voice (for sentences & fallback)</label>
            <select
              id="browser-voice"
              value={progress.browserVoiceName}
              onChange={(e) => {
                setTestStatus(null);
                onUpdate({ browserVoiceName: e.target.value });
              }}
            >
              <option value="">Automatic (best available English voice)</option>
              {browserVoices
                .filter((v) => v.lang.startsWith('en'))
                .map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
            </select>
          </div>

          <div className="field-row">
            <div className="field-group">
              <label htmlFor="kokoro-url">
                AI Speech Endpoint (Advanced){' '}
                <span className="helper-note" title="For advanced users: optional self-hosted OpenAI-compatible /v1/audio/speech URL (e.g., Kokoro or Piper). Leave default when using Auto.">
                  — for advanced users
                </span>
              </label>
              <input
                id="kokoro-url"
                type="url"
                value={progress.kokoroUrl}
                onChange={(e) => onUpdate({ kokoroUrl: e.target.value })}
                placeholder="http://localhost:8880/v1/audio/speech"
              />
            </div>

            <div className="field-group">
              <label htmlFor="kokoro-voice">AI Speech Voice (Advanced)</label>
              <input
                id="kokoro-voice"
                type="text"
                value={progress.kokoroVoice}
                onChange={(e) => onUpdate({ kokoroVoice: e.target.value })}
                placeholder="af_bella"
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="speech-rate">
              Speech Speed: {progress.speechRate.toFixed(2)}x
            </label>
            <input
              id="speech-rate"
              type="range"
              min="0.65"
              max="1.2"
              step="0.05"
              value={progress.speechRate}
              onChange={(e) => onUpdate({ speechRate: Number(e.target.value) })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="session-timer">
              Session Timer (minutes): {progress.sessionTimerMinutes} min
            </label>
            <input
              id="session-timer"
              type="range"
              min="1"
              max="60"
              step="1"
              value={progress.sessionTimerMinutes}
              onChange={(e) => onUpdate({ sessionTimerMinutes: Number(e.target.value) })}
            />
          </div>

          <div className="checkbox-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={progress.muted}
                onChange={(e) => onUpdate({ muted: e.target.checked })}
              />
              Mute spoken words
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={progress.sfxMuted}
                onChange={(e) => onUpdate({ sfxMuted: e.target.checked })}
              />
              Mute sound effects
            </label>
          </div>

          <div className="field-group">
            <div>
              <button type="button" className="primary-action-btn" onClick={runVoiceTest}>
                <Volume2 size={18} aria-hidden="true" /> Test Voice (“apple”)
              </button>
            </div>
            {testStatus && (
              <p className="module-sub" aria-live="polite">
                {testStatus}
              </p>
            )}
          </div>
        </div>
      )}

      {tab === 'recorder' && (
        <div className="settings-body">
          {micDevices.length > 0 && (
            <div className="field-group">
              <label htmlFor="mic-select">Microphone Input</label>
              <select
                id="mic-select"
                value={selectedMicId}
                onChange={(e) => setSelectedMicId(e.target.value)}
              >
                <option value="">Default Browser Microphone</option>
                {micDevices.map((d, idx) => (
                  <option key={d.deviceId || idx} value={d.deviceId}>
                    {d.label || `Microphone ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {recordingKey && (
            <div className="field-group">
              <span className="module-sub">
                Recording live level: {Math.round(liveLevel * 100)}%
              </span>
              <progress value={Math.min(1, liveLevel * 2)} max={1} style={{ width: '100%' }} />
            </div>
          )}

          {micError && (
            <p className="mic-error" role="alert">
              {micError}
            </p>
          )}
          {recStatus && (
            <p className="module-sub" aria-live="polite">
              {recStatus}
            </p>
          )}

          <div className="custom-word-recorder">
            <label htmlFor="custom-word-input">Record any word (saved locally in browser):</label>
            <div className="custom-word-row">
              <input
                id="custom-word-input"
                type="text"
                value={customWord}
                onChange={(e) => setCustomWord(e.target.value)}
                placeholder="e.g. said, because, elephant"
              />
              {customWord.trim() && (
                <>
                  <button
                    type="button"
                    className={`rec-btn ${
                      recordingKey === `word:${slugifyWord(customWord)}` ? 'is-recording' : ''
                    }`}
                    onClick={() => startOrStopRecording(`word:${slugifyWord(customWord)}`)}
                  >
                    {recordingKey === `word:${slugifyWord(customWord)}` ? (
                      <>
                        <Square size={16} aria-hidden="true" /> Stop
                      </>
                    ) : (
                      <>
                        <Mic size={16} aria-hidden="true" /> Record
                      </>
                    )}
                  </button>
                  {recordedKeys.has(`word:${slugifyWord(customWord)}`) && (
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => speakText(customWord.trim(), audioOpts)}
                    >
                      <Play size={16} aria-hidden="true" /> Play
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="pill-row" role="group" aria-label="Phoneme categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn small-pill ${catFilter === cat ? 'is-active' : ''}`}
                onClick={() => setCatFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="recorder-list">
            {filteredPhonemes.map((ph) => {
              const key = `phoneme:${ph.id}`;
              const isRec = recordingKey === key;
              const hasRec = recordedKeys.has(key);

              return (
                <div key={ph.id} className={`recorder-row ${hasRec ? 'is-saved' : ''}`}>
                  <div className="recorder-info">
                    <span className="recorder-grapheme">{ph.grapheme}</span>
                    <div>
                      <div className="recorder-cue">{ph.soundCue}</div>
                      <div className="recorder-cat">{ph.category}</div>
                    </div>
                  </div>

                  <div className="recorder-actions">
                    <button
                      type="button"
                      className={`rec-btn ${isRec ? 'is-recording' : ''}`}
                      onClick={() => startOrStopRecording(key)}
                      aria-label={isRec ? `Stop recording ${ph.grapheme}` : `Record ${ph.grapheme}`}
                    >
                      {isRec ? (
                        <>
                          <Square size={15} aria-hidden="true" /> Stop
                        </>
                      ) : (
                        <>
                          <Mic size={15} aria-hidden="true" /> {hasRec ? 'Re-record' : 'Record'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="icon-btn"
                      onClick={async () => {
                        const res = await speakPhoneme(ph.id, audioOpts);
                        setRecStatus(`Played "${ph.grapheme}" via: ${res}`);
                      }}
                      aria-label={`Play ${ph.grapheme}`}
                    >
                      <Play size={16} aria-hidden="true" />
                    </button>

                    {hasRec && (
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => handleDelete(key)}
                        aria-label={`Delete recording for ${ph.grapheme}`}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </dialog>
  );
}
