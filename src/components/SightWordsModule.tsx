import { CheckCircle2, Sparkles, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SIGHT_WORD_LEVELS, SIGHT_WORDS, type SightWordLevel } from '../data/sightWords';
import { playSuccess, playTap, playTryAgain } from '../utils/sfx';
import { speakText, type SpeakOptions } from '../utils/speech';
import { createSwipeHandlers } from '../utils/swipe';
import { CardFireworks } from './CardFireworks';
import { CardWheel } from './CardWheel';
import { DiceGamePanel } from './DiceGamePanel';
import { WordWheelPanel } from './WordWheelPanel';

interface Props {
  audioOptions: SpeakOptions;
  sfxMuted: boolean;
  masteredIds: string[];
  onEarnStar: (itemId: string) => void;
}

export function SightWordsModule({ audioOptions, sfxMuted, masteredIds, onEarnStar }: Props) {
  const [group, setGroup] = useState<'Dolch' | 'Fry'>('Dolch');
  const [level, setLevel] = useState<SightWordLevel>('dolch-prek');
  const [mode, setMode] = useState<'cards' | 'quiz' | 'die' | 'wheel'>('cards');
  const [cardIdx, setCardIdx] = useState(0);
  const [showSentence, setShowSentence] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const groupLevels = useMemo(
    () => SIGHT_WORD_LEVELS.filter((l) => l.group === group),
    [group]
  );

  const words = useMemo(() => SIGHT_WORDS.filter((w) => w.level === level), [level]);
  const card = words[cardIdx % words.length];
  const isMastered = masteredIds.includes(card.id);

  const quizTarget = words[quizIdx % words.length];
  const quizChoices = useMemo(() => {
    const others = words.filter((w) => w.id !== quizTarget.id).slice(0, 3);
    return [quizTarget, ...others].sort((a, b) => a.word.localeCompare(b.word));
  }, [words, quizTarget]);

  const switchGroup = (nextGroup: 'Dolch' | 'Fry') => {
    playTap(sfxMuted);
    setGroup(nextGroup);
    const firstLevel = SIGHT_WORD_LEVELS.find((l) => l.group === nextGroup)!;
    setLevel(firstLevel.id);
    setCardIdx(0);
    setQuizIdx(0);
    setShowSentence(false);
    setFeedback('idle');
  };

  const changeLevel = (next: SightWordLevel) => {
    playTap(sfxMuted);
    setLevel(next);
    setCardIdx(0);
    setQuizIdx(0);
    setShowSentence(false);
    setFeedback('idle');
  };

  const stepCard = (delta: number) => {
    playTap(sfxMuted);
    setShowSentence(false);
    const nextIdx = (cardIdx + delta + words.length) % words.length;
    setCardIdx(nextIdx);
    speakText(words[nextIdx].word, audioOptions);
  };

  const selectCard = (nextIdx: number) => {
    playTap(sfxMuted);
    setShowSentence(false);
    setCardIdx(nextIdx);
    speakText(words[nextIdx].word, audioOptions);
  };

  const swipe = createSwipeHandlers(
    () => stepCard(1),
    () => stepCard(-1)
  );

  const handleQuizPick = (id: string) => {
    if (id === quizTarget.id) {
      playSuccess(sfxMuted);
      setFeedback('correct');
      onEarnStar(quizTarget.id);
      speakText(`Yes! ${quizTarget.word}`, audioOptions);
      setTimeout(() => {
        const nextIdx = (quizIdx + 1) % words.length;
        setFeedback('idle');
        setQuizIdx(nextIdx);
        speakText(words[nextIdx].word, audioOptions);
      }, 1100);
    } else {
      playTryAgain(sfxMuted);
      setFeedback('wrong');
    }
  };

  return (
    <section aria-labelledby="sight-heading" className="module-panel">
      <div className="module-header">
        <div>
          <h2 id="sight-heading">Sight Words ({SIGHT_WORDS.length.toLocaleString()} Cards)</h2>
          <p className="module-sub">
            Full Dolch (315) & Fry (1,000) decks from Pre-K through Grade 4.
          </p>
        </div>
        <div className="mode-toggle" role="group" aria-label="Word list collection">
          <button
            type="button"
            className={`pill-btn ${group === 'Dolch' ? 'is-active' : ''}`}
            onClick={() => switchGroup('Dolch')}
          >
            Dolch (315)
          </button>
          <button
            type="button"
            className={`pill-btn ${group === 'Fry' ? 'is-active' : ''}`}
            onClick={() => switchGroup('Fry')}
          >
            Fry (1,000)
          </button>
        </div>
      </div>

      <div className="pill-row" role="tablist" aria-label="Sight word grade levels">
        {groupLevels.map((lvl) => (
          <button
            key={lvl.id}
            type="button"
            role="tab"
            aria-selected={level === lvl.id}
            className={`pill-btn small-pill ${level === lvl.id ? 'is-active' : ''}`}
            onClick={() => changeLevel(lvl.id)}
          >
            {lvl.label}
          </button>
        ))}
      </div>

      <div className="mode-toggle" role="group" aria-label="Practice mode">
        <button
          type="button"
          className={`pill-btn ${mode === 'cards' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('cards');
          }}
        >
          🃏 Flashcards
        </button>
        <button
          type="button"
          className={`pill-btn ${mode === 'quiz' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('quiz');
            setFeedback('idle');
            speakText(quizTarget.word, audioOptions);
          }}
        >
          🎧 Listening Quiz
        </button>
        <button
          type="button"
          className={`pill-btn ${mode === 'die' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('die');
          }}
        >
          🎲 Sentence Die
        </button>
        <button
          type="button"
          className={`pill-btn ${mode === 'wheel' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('wheel');
          }}
        >
          🎡 Word Wheel
        </button>
      </div>

      {mode === 'cards' && (
        <>
          <div className="card-stage" {...swipe}>
            <div className="sight-card">
              <button
                type="button"
                className="sight-word-btn"
                onClick={() => {
                  playTap(sfxMuted);
                  speakText(card.word, audioOptions);
                }}
                aria-label={`Sight word ${card.word}. Tap to hear`}
              >
                <span className="sight-word-text reading-font">{card.word}</span>
                <span className="tap-hint">
                  <Volume2 size={18} aria-hidden="true" /> Tap word to hear
                </span>
              </button>

              <div className="sight-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    playTap(sfxMuted);
                    setShowSentence((s) => !s);
                    if (!showSentence) {
                      speakText(card.sentence, audioOptions);
                    }
                  }}
                >
                  {showSentence ? 'Hide Sentence' : 'Use in a Sentence'}
                </button>

                <button
                  type="button"
                  className={`primary-action-btn ${isMastered ? 'is-done' : ''}`}
                  onClick={() => {
                    playSuccess(sfxMuted);
                    onEarnStar(card.id);
                    stepCard(1);
                  }}
                >
                  <CheckCircle2 size={18} aria-hidden="true" />{' '}
                  {isMastered ? 'Mastered! Next' : 'Got It! (+1 ⭐)'}
                </button>
              </div>

              {showSentence && <p className="sentence-reveal">“{card.sentence}”</p>}
            </div>
          </div>

          <CardWheel
            items={words.map((w) => ({ id: w.id, label: w.word }))}
            activeIndex={cardIdx % words.length}
            onSelect={selectCard}
            ariaLabel="Sight words wheel"
          />
        </>
      )}

      {mode === 'quiz' && (
        <div className={`quiz-panel ${feedback === 'correct' ? 'is-celebrating' : ''}`}>
          <CardFireworks active={feedback === 'correct'} />
          <button
            type="button"
            className="primary-action-btn"
            onClick={() => speakText(quizTarget.word, audioOptions)}
          >
            <Volume2 size={20} aria-hidden="true" /> Hear Sight Word
          </button>

          <div className="choice-grid">
            {quizChoices.map((choice) => (
              <button
                key={`${quizIdx}-${choice.id}`}
                type="button"
                className="choice-card"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleQuizPick(choice.id);
                }}
              >
                <span className="choice-word">{choice.word}</span>
              </button>
            ))}
          </div>

          <div className="quiz-feedback" aria-live="polite">
            {feedback === 'correct' && (
              <span className="feedback-good">
                <Sparkles size={18} aria-hidden="true" /> Spot on! “{quizTarget.word}”!
              </span>
            )}
            {feedback === 'wrong' && (
              <span className="feedback-retry">Not quite—tap “Hear Sight Word” and try again.</span>
            )}
          </div>
        </div>
      )}

      {mode === 'die' && (
        <DiceGamePanel
          group={
            ['dolch-g3', 'fry-4', 'fry-5', 'fry-6', 'fry-7', 'fry-8', 'fry-9', 'fry-10'].includes(
              level
            )
              ? 'grades-3-4'
              : 'ages-6-8'
          }
          audioOptions={audioOptions}
          sfxMuted={sfxMuted}
          onEarnStar={onEarnStar}
        />
      )}

      {mode === 'wheel' && (
        <WordWheelPanel
          key={level}
          pool={words.map((w) => ({
            id: w.id,
            word: w.word,
            prompt: `Use "${w.word}" in a sentence!`,
            hint: `Example: "${w.sentence}"`,
          }))}
          audioOptions={audioOptions}
          sfxMuted={sfxMuted}
          onEarnStar={onEarnStar}
        />
      )}
    </section>
  );
}
