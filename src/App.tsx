import {
  Download,
  HelpCircle,
  Lock,
  Mail,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Star,
  Timer,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ExplorersModule } from './components/ExplorersModule';
import { HelpModal } from './components/HelpModal';
import { MathModule } from './components/MathModule';
import { PhonicsModule } from './components/PhonicsModule';
import { SettingsModal } from './components/SettingsModal';
import { SightWordsModule } from './components/SightWordsModule';
import { STAGES } from './data/stages';
import { loadProgress, saveProgress, type ProgressState, type StageId } from './utils/progress';
import { playCelebrate, playTap } from './utils/sfx';
import { stopSpeaking, type SpeakOptions } from './utils/speech';

export function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'audio' | 'recorder'>('audio');
  const [helpOpen, setHelpOpen] = useState(true);
  const [scrollLocked, setScrollLocked] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => progress.sessionTimerMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [unlockChallenge, setUnlockChallenge] = useState<{ a: number; b: number }>(() => ({
    a: 6,
    b: 7,
  }));
  const [unlockInput, setUnlockInput] = useState('');
  const [unlockError, setUnlockError] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-scroll-locked', scrollLocked);
    document.body.classList.toggle('is-scroll-locked', scrollLocked);
    return () => {
      document.documentElement.classList.remove('is-scroll-locked');
      document.body.classList.remove('is-scroll-locked');
    };
  }, [scrollLocked]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          stopSpeaking();
          playCelebrate(progress.sfxMuted);
          setUnlockChallenge({
            a: Math.floor(Math.random() * 7) + 6,
            b: Math.floor(Math.random() * 7) + 3,
          });
          setUnlockInput('');
          setUnlockError(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, progress.sfxMuted]);

  const formatMinutes = (totalSec: number) => {
    const mins = Math.ceil(totalSec / 60);
    return `${mins} min`;
  };

  const activeStageMeta = STAGES.find((s) => s.id === progress.activeStage) ?? STAGES[0];

  const audioOptions: SpeakOptions = {
    muted: progress.muted,
    rate: progress.speechRate,
    audioBackend: progress.audioBackend,
    browserVoiceName: progress.browserVoiceName,
    kokoroUrl: progress.kokoroUrl,
    kokoroVoice: progress.kokoroVoice,
  };

  const handleStageChange = (stageId: StageId) => {
    playTap(progress.sfxMuted);
    stopSpeaking();
    setProgress((prev) => ({ ...prev, activeStage: stageId }));
    requestAnimationFrame(() => {
      mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleEarnStar = (itemId: string) => {
    setProgress((prev) => {
      const already = prev.masteredIds.includes(itemId);
      return {
        ...prev,
        stars: prev.stars + 1,
        masteredIds: already ? prev.masteredIds : [...prev.masteredIds, itemId],
      };
    });
  };

  const toggleMute = () => {
    setProgress((prev) => {
      const nextMuted = !prev.muted;
      if (nextMuted) stopSpeaking();
      return { ...prev, muted: nextMuted };
    });
  };

  const resetProgress = () => {
    if (!window.confirm('Reset all earned stars and mastered cards?')) return;
    setProgress((prev) => ({ ...prev, stars: 0, masteredIds: [] }));
  };

  const openSettings = (tab: 'audio' | 'recorder') => {
    setSettingsTab(tab);
    setSettingsOpen(true);
  };

  return (
    <div
      className="app-shell"
      style={
        {
          '--stage-accent': activeStageMeta.accent,
          '--stage-soft': activeStageMeta.softBg,
        } as React.CSSProperties
      }
    >
      <header className="top-header">
        <div className="brand-block">
          <span className="brand-logo" aria-hidden="true">
            🐣
          </span>
          <div>
            <h1 className="brand-title">Fledge</h1>
            <p className="brand-tagline">Learn with parents, then fly free • Ages 2–Grade 4</p>
          </div>
        </div>

        <div className="header-controls">
          <div
            className="star-counter"
            tabIndex={0}
            title="Total stars earned across lessons, cards & games"
            aria-label={`Total stars earned: ${progress.stars}`}
          >
            <Star size={20} fill="#f59e0b" color="#d97706" aria-hidden="true" />
            <span>{progress.stars}</span>
            <span className="star-tooltip" role="tooltip">
              ⭐ Stars earned! Reward kids with a sticker at milestones.
            </span>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleMute}
            aria-label={progress.muted ? 'Unmute audio' : 'Mute audio'}
            aria-pressed={progress.muted}
          >
            {progress.muted ? (
              <VolumeX size={20} aria-hidden="true" />
            ) : (
              <Volume2 size={20} aria-hidden="true" />
            )}
          </button>

          <a
            href={`${import.meta.env.BASE_URL}fledge-flashcards.pdf`}
            download="fledge-flashcards.pdf"
            className="icon-btn"
            aria-label="Download printable flashcards PDF"
            title="Download Printable Flashcards (PDF)"
          >
            <Download size={20} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setHelpOpen(true)}
            aria-label="About Fledge and Parent Guide"
            title="Parent Guide & Tips"
          >
            <HelpCircle size={20} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => openSettings('audio')}
            aria-label="Open settings and voice recorder"
            title="Settings & Voice Studio"
          >
            <Settings size={20} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={resetProgress}
            aria-label="Reset progress"
            title="Reset stars & progress"
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>

          <a
            href={`mailto:${import.meta.env.VITE_FEEDBACK_EMAIL || ''}?subject=${encodeURIComponent('Fledge Feedback')}`}
            className="icon-btn"
            aria-label="Send feedback"
            title="Send Feedback"
          >
            <Mail size={19} aria-hidden="true" />
          </a>
        </div>
      </header>

      <nav className="stage-nav" aria-label="Age stages">
        {STAGES.map((stage) => {
          const active = stage.id === progress.activeStage;
          return (
            <button
              key={stage.id}
              type="button"
              className={`stage-card ${active ? 'is-active' : ''}`}
              style={
                {
                  '--card-accent': stage.accent,
                  '--card-soft': stage.softBg,
                } as React.CSSProperties
              }
              aria-current={active ? 'page' : undefined}
              onClick={() => handleStageChange(stage.id)}
            >
              <span className="stage-emoji" aria-hidden="true">
                {stage.emoji}
              </span>
              <span className="stage-age">{stage.ageRange}</span>
              <span className="stage-title">{stage.title}</span>
              <span className="stage-sub">{stage.subtitle}</span>
            </button>
          );
        })}
      </nav>

      <main ref={mainRef} className="main-stage">
        {progress.activeStage === 'explorers' && (
          <ExplorersModule
            audioOptions={audioOptions}
            sfxMuted={progress.sfxMuted}
            onEarnStar={handleEarnStar}
          />
        )}
        {progress.activeStage === 'phonics' && (
          <PhonicsModule
            audioOptions={audioOptions}
            sfxMuted={progress.sfxMuted}
            onEarnStar={handleEarnStar}
            onOpenVoiceStudio={() => openSettings('recorder')}
          />
        )}
        {progress.activeStage === 'sight-words' && (
          <SightWordsModule
            audioOptions={audioOptions}
            sfxMuted={progress.sfxMuted}
            masteredIds={progress.masteredIds}
            onEarnStar={handleEarnStar}
          />
        )}
        {progress.activeStage === 'math' && (
          <MathModule
            audioOptions={audioOptions}
            sfxMuted={progress.sfxMuted}
            onEarnStar={handleEarnStar}
          />
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        tab={settingsTab}
        onTabChange={setSettingsTab}
        progress={progress}
        onUpdate={(patch) => {
          setProgress((prev) => ({ ...prev, ...patch }));
          if (typeof patch.sessionTimerMinutes === 'number' && !timerRunning) {
            setSecondsLeft(patch.sessionTimerMinutes * 60);
          }
        }}
        onClose={() => setSettingsOpen(false)}
      />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      <div className="floating-controls" role="region" aria-label="Scroll lock and session timer">
        <button
          type="button"
          className={`floating-btn ${scrollLocked ? 'is-locked' : ''}`}
          aria-pressed={scrollLocked}
          onClick={() => {
            playTap(progress.sfxMuted);
            setScrollLocked((v) => !v);
          }}
          title={scrollLocked ? 'Unlock page scrolling' : 'Lock page scrolling'}
        >
          {scrollLocked ? <Lock size={16} aria-hidden="true" /> : <Unlock size={16} aria-hidden="true" />}
          <span>{scrollLocked ? 'Locked' : 'Scroll Lock'}</span>
        </button>

        <div className={`floating-timer ${secondsLeft === 0 ? 'is-done' : ''}`}>
          <Timer size={16} aria-hidden="true" />
          <span className="floating-timer-readout" aria-live="off">
            {secondsLeft === 0 ? "Time's up!" : formatMinutes(secondsLeft)}
          </span>
          <button
            type="button"
            className="floating-icon-btn"
            onClick={() => {
              playTap(progress.sfxMuted);
              if (secondsLeft === 0) {
                setSecondsLeft(progress.sessionTimerMinutes * 60);
                setTimerRunning(true);
              } else {
                setTimerRunning((r) => !r);
              }
            }}
            aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
            title={timerRunning ? 'Pause timer' : 'Start timer'}
          >
            {timerRunning ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="floating-icon-btn"
            onClick={() => {
              playTap(progress.sfxMuted);
              setTimerRunning(false);
              setSecondsLeft(progress.sessionTimerMinutes * 60);
            }}
            aria-label="Reset timer"
            title={`Reset timer (${progress.sessionTimerMinutes} min)`}
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {secondsLeft === 0 && (
        <div
          className="session-lock-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-lock-title"
        >
          <div className="session-lock-card">
            <span className="session-lock-emoji" aria-hidden="true">
              ⏰
            </span>
            <h2 id="session-lock-title">Time’s Up!</h2>
            <p className="module-sub">
              Great learning today! Time for a screen break—hand the device back to a parent.
            </p>
            <form
              className="parent-gate-form"
              onSubmit={(e) => {
                e.preventDefault();
                const expected = unlockChallenge.a * unlockChallenge.b;
                if (Number(unlockInput.trim()) === expected) {
                  playTap(progress.sfxMuted);
                  setTimerRunning(false);
                  setSecondsLeft(progress.sessionTimerMinutes * 60);
                  setUnlockInput('');
                  setUnlockError(false);
                } else {
                  setUnlockError(true);
                }
              }}
            >
              <label htmlFor="parent-unlock-input" className="parent-gate-label">
                Parent Unlock: What is {unlockChallenge.a} × {unlockChallenge.b}?
              </label>
              <div className="parent-gate-row">
                <input
                  id="parent-unlock-input"
                  type="number"
                  inputMode="numeric"
                  className="parent-gate-input"
                  value={unlockInput}
                  onChange={(e) => {
                    setUnlockInput(e.target.value);
                    if (unlockError) setUnlockError(false);
                  }}
                  placeholder="?"
                  autoFocus
                />
                <button type="submit" className="primary-action-btn">
                  Unlock ({progress.sessionTimerMinutes} min)
                </button>
              </div>
              {unlockError && (
                <p className="quiz-msg is-no" role="alert">
                  Not quite—try again!
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
