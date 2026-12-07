import { RotateCcw, Settings, Star, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ExplorersModule } from './components/ExplorersModule';
import { MathModule } from './components/MathModule';
import { PhonicsModule } from './components/PhonicsModule';
import { SettingsModal } from './components/SettingsModal';
import { SightWordsModule } from './components/SightWordsModule';
import { STAGES } from './data/stages';
import { loadProgress, saveProgress, type ProgressState, type StageId } from './utils/progress';
import { playTap } from './utils/sfx';
import { stopSpeaking, type SpeakOptions } from './utils/speech';

export function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'audio' | 'recorder'>('audio');
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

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
          <div className="star-counter" aria-label={`Total stars earned: ${progress.stars}`}>
            <Star size={20} fill="#f59e0b" color="#d97706" aria-hidden="true" />
            <span>{progress.stars}</span>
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

          <button
            type="button"
            className="icon-btn"
            onClick={() => openSettings('audio')}
            aria-label="Open settings and voice recorder"
          >
            <Settings size={20} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={resetProgress}
            aria-label="Reset progress"
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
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
        onUpdate={(patch) => setProgress((prev) => ({ ...prev, ...patch }))}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
