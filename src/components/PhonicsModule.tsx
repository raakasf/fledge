import { ArrowRight, Mic, Shuffle, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  AFFIX_WORDS,
  BLENDING_WORDS,
  PHONEME_CATALOG,
  type BlendingWord,
} from '../data/phonics';
import { listRecordingKeys } from '../utils/audioStore';
import { playSuccess, playTap, playTryAgain } from '../utils/sfx';
import { speakPhoneme, speakText, stopSpeaking, type SpeakOptions } from '../utils/speech';
import { createSwipeHandlers } from '../utils/swipe';
import { CardFireworks } from './CardFireworks';
import { CardWheel } from './CardWheel';
import { DiceGamePanel } from './DiceGamePanel';
import { LessonsPanel } from './LessonsPanel';
import { WordWheelPanel } from './WordWheelPanel';

interface Props {
  audioOptions: SpeakOptions;
  sfxMuted: boolean;
  onEarnStar: (itemId: string) => void;
  onOpenVoiceStudio: () => void;
}

type PhonicsMode = 'start' | 'blend' | 'sounds' | 'affixes' | 'quiz' | 'die' | 'wheel';
type BlendFilter = 'all' | BlendingWord['level'];
type PhonemeFilter = 'all' | 'vowels' | 'consonants' | 'diphthongs' | 'digraphs' | 'r-controlled';

const DIPHTHONG_IDS = new Set(['ow', 'oi', 'oo']);

function getPhonemeGroup(item: (typeof PHONEME_CATALOG)[number]): Exclude<PhonemeFilter, 'all'> {
  if (item.category === 'Short Vowels' || item.category === 'Long Vowels') return 'vowels';
  if (item.category === 'Consonants') return 'consonants';
  if (item.category === 'R-Controlled') return 'r-controlled';
  if (DIPHTHONG_IDS.has(item.id)) return 'diphthongs';
  return 'digraphs';
}

const LONG_VOWEL_DISPLAY: Record<string, string> = {
  a_e: 'ā',
  i_e: 'ī',
  o_e: 'ō',
  u_e: 'ū',
  ee: 'ēe',
  ai: 'āi',
  oa: 'ōa',
};

function formatGraphemeVisual(grapheme: string): { text: string; isDigraph: boolean; isLong: boolean } {
  if (grapheme in LONG_VOWEL_DISPLAY) {
    const text = LONG_VOWEL_DISPLAY[grapheme];
    return { text, isDigraph: text.length > 1, isLong: true };
  }
  return { text: grapheme, isDigraph: grapheme.length > 1, isLong: false };
}

export function PhonicsModule({
  audioOptions,
  sfxMuted,
  onEarnStar,
  onOpenVoiceStudio,
}: Props) {
  const [mode, setMode] = useState<PhonicsMode>('start');
  const [blendFilter, setBlendFilter] = useState<BlendFilter>('all');
  const [phonemeFilter, setPhonemeFilter] = useState<PhonemeFilter>('all');
  const [wordIdx, setWordIdx] = useState(0);
  const [activePhonemeIdx, setActivePhonemeIdx] = useState<number | null>(null);
  const [spellMode, setSpellMode] = useState(false);
  const [spellSlots, setSpellSlots] = useState<Array<number | null>>(() =>
    Array(BLENDING_WORDS[0].word.length).fill(null)
  );
  const [spellFeedback, setSpellFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [spellSeed, setSpellSeed] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [recordedKeys, setRecordedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    listRecordingKeys().then((keys) => setRecordedKeys(new Set(keys)));
  }, [mode]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const filteredWords = useMemo(
    () =>
      blendFilter === 'all'
        ? BLENDING_WORDS
        : BLENDING_WORDS.filter((w) => w.level === blendFilter),
    [blendFilter]
  );

  const currentWord = filteredWords[wordIdx % filteredWords.length];
  const quizTarget = BLENDING_WORDS[quizIdx % BLENDING_WORDS.length];

  const targetLetters = useMemo(() => currentWord.word.toLowerCase().split(''), [currentWord.word]);

  const spellBank = useMemo(() => {
    const distractorsPool = ['a', 'e', 'i', 'o', 'u', 'm', 's', 't', 'n', 'r', 'p', 'b', 'c', 'd'];
    const extras = distractorsPool
      .filter((ch) => !targetLetters.includes(ch))
      .slice(0, Math.min(3, Math.max(2, 7 - targetLetters.length)));
    const arr = [...targetLetters, ...extras];
    let seed =
      spellSeed + currentWord.word.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [targetLetters, currentWord.word, spellSeed]);

  const resetSpellForWord = (word: string, shouldSpeak = spellMode) => {
    setSpellSlots(Array(word.length).fill(null));
    setSpellFeedback('idle');
    if (shouldSpeak) {
      speakText(word, audioOptions);
    }
  };

  const quizChoices = useMemo(() => {
    const others = BLENDING_WORDS.filter((w) => w.id !== quizTarget.id).slice(0, 3);
    return [quizTarget, ...others].sort((a, b) => a.word.localeCompare(b.word));
  }, [quizTarget]);

  const handleTapPhoneme = (phoneme: string, idx: number) => {
    if (activePhonemeIdx === idx) {
      stopSpeaking();
      setActivePhonemeIdx(null);
      return;
    }
    setActivePhonemeIdx(idx);
    speakPhoneme(phoneme, { ...audioOptions, loop: true });
  };

  const handleBlendWord = () => {
    stopSpeaking();
    setActivePhonemeIdx(null);
    playTap(sfxMuted);
    speakText(currentWord.word, {
      ...audioOptions,
      rate: Math.max(0.75, (audioOptions.rate ?? 0.9) - 0.1),
    });
    onEarnStar(currentWord.id);
  };

  const handleStepWord = (delta: number) => {
    stopSpeaking();
    playTap(sfxMuted);
    setActivePhonemeIdx(null);
    const nextIdx = (wordIdx + delta + filteredWords.length) % filteredWords.length;
    setWordIdx(nextIdx);
    resetSpellForWord(filteredWords[nextIdx].word);
  };

  const handleSelectWord = (nextIdx: number) => {
    stopSpeaking();
    playTap(sfxMuted);
    setActivePhonemeIdx(null);
    setWordIdx(nextIdx);
    resetSpellForWord(filteredWords[nextIdx % filteredWords.length].word);
  };

  const handleRandomizeWord = () => {
    stopSpeaking();
    playTap(sfxMuted);
    setActivePhonemeIdx(null);
    setSpellSeed((s) => s + 1);
    if (filteredWords.length <= 1) return;
    const current = wordIdx % filteredWords.length;
    let next = Math.floor(Math.random() * filteredWords.length);
    if (next === current) {
      next = (current + 1) % filteredWords.length;
    }
    setWordIdx(next);
    resetSpellForWord(filteredWords[next].word);
  };

  const handleTapSpellTile = (bankIdx: number) => {
    if (spellFeedback === 'correct' || spellSlots.includes(bankIdx)) return;
    const emptyIdx = spellSlots.indexOf(null);
    if (emptyIdx === -1) return;
    const nextSlots = [...spellSlots];
    nextSlots[emptyIdx] = bankIdx;
    setSpellSlots(nextSlots);

    if (nextSlots.every((s) => s !== null)) {
      const attempt = nextSlots.map((bi) => spellBank[bi!]).join('');
      if (attempt === currentWord.word.toLowerCase()) {
        setSpellFeedback('correct');
        playSuccess(sfxMuted);
        speakText(currentWord.word, audioOptions);
        onEarnStar(`spell-${currentWord.id}`);
      } else {
        setSpellFeedback('wrong');
        playTryAgain(sfxMuted);
      }
    } else {
      playTap(sfxMuted);
      setSpellFeedback('idle');
    }
  };

  const handleClearSpellSlot = (slotIdx: number) => {
    if (spellFeedback === 'correct' || spellSlots[slotIdx] === null) return;
    playTap(sfxMuted);
    const nextSlots = [...spellSlots];
    nextSlots[slotIdx] = null;
    setSpellSlots(nextSlots);
    setSpellFeedback('idle');
  };

  const handleResetSpell = () => {
    playTap(sfxMuted);
    setSpellSlots(Array(targetLetters.length).fill(null));
    setSpellFeedback('idle');
  };

  const swipe = createSwipeHandlers(
    () => handleStepWord(1),
    () => handleStepWord(-1)
  );

  const handleQuizPick = (pickedId: string) => {
    if (pickedId === quizTarget.id) {
      playSuccess(sfxMuted);
      setQuizFeedback('correct');
      onEarnStar(`quiz-${quizTarget.id}`);
      speakText(`Great job! ${quizTarget.word}`, audioOptions);
      setTimeout(() => {
        const nextIdx = (quizIdx + 1) % BLENDING_WORDS.length;
        setQuizFeedback('idle');
        setQuizIdx(nextIdx);
        speakText(BLENDING_WORDS[nextIdx].word, audioOptions);
      }, 1200);
    } else {
      playTryAgain(sfxMuted);
      setQuizFeedback('wrong');
    }
  };

  return (
    <section aria-labelledby="phonics-heading" className="module-panel">
      <div className="module-header">
        <div>
          <h2 id="phonics-heading">Phonics, Blending & Affixes (Ages 4–8)</h2>
          <p className="module-sub">
            44 phonemes, {BLENDING_WORDS.length} blending words & {AFFIX_WORDS.length} prefixes/suffixes.
          </p>
        </div>
        <button type="button" className="secondary-btn" onClick={onOpenVoiceStudio}>
          <Mic size={16} aria-hidden="true" /> Record Sounds
        </button>
      </div>

      <div className="mode-tabs-bar" role="tablist" aria-label="Phonics modes">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'start'}
          className={`pill-btn ${mode === 'start' ? 'is-active' : ''}`}
          onClick={() => {
            stopSpeaking();
            playTap(sfxMuted);
            setMode('start');
          }}
        >
          🌟 Start Here (10 Lessons)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'blend'}
          className={`pill-btn ${mode === 'blend' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('blend');
          }}
        >
          🧩 Tap & Blend
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'sounds'}
          className={`pill-btn ${mode === 'sounds' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('sounds');
          }}
        >
          🗣️ 44 Phonemes
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'affixes'}
          className={`pill-btn ${mode === 'affixes' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('affixes');
          }}
        >
          🧱 Prefixes & Suffixes
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'quiz'}
          className={`pill-btn ${mode === 'quiz' ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setMode('quiz');
            setQuizFeedback('idle');
            speakText(quizTarget.word, audioOptions);
          }}
        >
          🎯 Sound Quiz
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'die'}
          className={`pill-btn ${mode === 'die' ? 'is-active' : ''}`}
          onClick={() => {
            stopSpeaking();
            playTap(sfxMuted);
            setMode('die');
          }}
        >
          🎲 Letter Die
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'wheel'}
          className={`pill-btn ${mode === 'wheel' ? 'is-active' : ''}`}
          onClick={() => {
            stopSpeaking();
            playTap(sfxMuted);
            setMode('wheel');
          }}
        >
          🎡 Word Wheel
        </button>
      </div>

      {mode === 'start' && (
        <LessonsPanel
          audioOptions={audioOptions}
          sfxMuted={sfxMuted}
          onEarnStar={onEarnStar}
        />
      )}

      {mode === 'blend' && (
        <>
          <div className="pill-row" role="group" aria-label="Phonics pattern filter">
            {(
              [
                ['all', 'All'],
                ['cvc', 'CVC'],
                ['blends', 'Blends'],
                ['digraphs', 'Digraphs'],
                ['silent-e', 'Silent-E'],
                ['vowel-teams', 'Vowel Teams'],
                ['r-controlled', 'R-Controlled'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`pill-btn small-pill ${blendFilter === id ? 'is-active' : ''}`}
                onClick={() => {
                  playTap(sfxMuted);
                  setBlendFilter(id);
                  setWordIdx(0);
                  setActivePhonemeIdx(null);
                  const nextList =
                    id === 'all' ? BLENDING_WORDS : BLENDING_WORDS.filter((w) => w.level === id);
                  resetSpellForWord(nextList[0].word);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="card-stage" {...swipe}>
            <div className={`blend-card ${spellMode && spellFeedback === 'correct' ? 'is-celebrating' : ''}`}>
              <CardFireworks active={spellMode && spellFeedback === 'correct'} />
              <div className="blend-card-top">
                <span className="level-badge">{currentWord.level.toUpperCase()}</span>
                <div className="mode-switch-group" role="group" aria-label="Card mode">
                  <button
                    type="button"
                    className={`pill-btn small-pill ${!spellMode ? 'is-active' : ''}`}
                    aria-pressed={!spellMode}
                    onClick={() => {
                      if (!spellMode) return;
                      stopSpeaking();
                      playTap(sfxMuted);
                      setActivePhonemeIdx(null);
                      setSpellMode(false);
                      resetSpellForWord(currentWord.word, false);
                    }}
                  >
                    🧩 Blend Mode
                  </button>
                  <button
                    type="button"
                    className={`pill-btn small-pill ${spellMode ? 'is-active' : ''}`}
                    aria-pressed={spellMode}
                    onClick={() => {
                      if (spellMode) return;
                      stopSpeaking();
                      playTap(sfxMuted);
                      setActivePhonemeIdx(null);
                      setSpellMode(true);
                      resetSpellForWord(currentWord.word, true);
                    }}
                  >
                    🐝 Spell Mode
                  </button>
                </div>
              </div>
              <span className="hero-emoji" aria-hidden="true">
                {currentWord.emoji}
              </span>

              {spellMode ? (
                <div className="spell-stage">
                  <button
                    type="button"
                    className="primary-action-btn"
                    onClick={() => speakText(currentWord.word, audioOptions)}
                  >
                    <Volume2 size={20} aria-hidden="true" /> Hear Word
                  </button>

                  <div className="spell-slots-row" role="group" aria-label="Spelling slots">
                    {spellSlots.map((bankIdx, slotIdx) => {
                      const letter = bankIdx !== null ? spellBank[bankIdx] : '';
                      return (
                        <button
                          key={`slot-${slotIdx}`}
                          type="button"
                          className={`spell-slot reading-font ${
                            letter ? 'is-filled' : ''
                          } ${spellFeedback === 'correct' ? 'is-correct' : ''} ${
                            spellFeedback === 'wrong' ? 'is-wrong' : ''
                          }`}
                          onClick={() => handleClearSpellSlot(slotIdx)}
                          aria-label={
                            letter
                              ? `Slot ${slotIdx + 1}: ${letter}, tap to remove`
                              : `Empty slot ${slotIdx + 1}`
                          }
                        >
                          {letter || '_'}
                        </button>
                      );
                    })}
                  </div>

                  <div className="spell-bank-row" role="group" aria-label="Letter tiles">
                    {spellBank.map((ch, bankIdx) => {
                      const used = spellSlots.includes(bankIdx);
                      return (
                        <button
                          key={`bank-${currentWord.id}-${bankIdx}`}
                          type="button"
                          className={`spell-tile reading-font ${used ? 'is-used' : ''}`}
                          disabled={used || spellFeedback === 'correct'}
                          onClick={() => handleTapSpellTile(bankIdx)}
                          aria-label={`Letter ${ch}`}
                        >
                          {ch}
                        </button>
                      );
                    })}
                  </div>

                  <div className="spell-actions-row">
                    {spellFeedback === 'correct' ? (
                      <>
                        <span className="quiz-msg is-ok">🎉 Great spelling!</span>
                        <button
                          type="button"
                          className="pill-btn small-pill is-active"
                          onClick={() => handleStepWord(1)}
                        >
                          Next Word →
                        </button>
                      </>
                    ) : (
                      <>
                        {spellFeedback === 'wrong' && (
                          <span className="quiz-msg is-no">Almost! Tap a letter to fix it.</span>
                        )}
                        {spellSlots.some((s) => s !== null) && (
                          <button
                            type="button"
                            className="pill-btn small-pill"
                            onClick={handleResetSpell}
                          >
                            Clear
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="phoneme-row" role="group" aria-label="Tap each sound">
                    {currentWord.phonemes.map((ph, idx) => {
                      const visual = formatGraphemeVisual(ph);
                      return (
                        <button
                          key={`${currentWord.id}-${idx}`}
                          type="button"
                          className={`phoneme-tile ${activePhonemeIdx === idx ? 'is-lit' : ''} ${
                            visual.isLong ? 'is-long-vowel' : ''
                          }`}
                          onClick={() => handleTapPhoneme(ph, idx)}
                          aria-label={`Sound ${ph}`}
                        >
                          <span
                            className={`phoneme-text reading-font ${
                              visual.isDigraph ? 'digraph-joined' : ''
                            }`}
                          >
                            {visual.text}
                          </span>
                          <span className="sound-dot" aria-hidden="true" />
                        </button>
                      );
                    })}
                    {currentWord.level === 'silent-e' && (
                      <span
                        className="silent-letter-tile reading-font"
                        title="Silent e (helps the vowel say its name)"
                        aria-label="Silent e"
                      >
                        e
                      </span>
                    )}
                  </div>

                  <div className="blend-arrow" aria-hidden="true">
                    <span className="arrow-line" />
                    <ArrowRight size={22} />
                  </div>

                  <button type="button" className="primary-action-btn" onClick={handleBlendWord}>
                    <Volume2 size={20} aria-hidden="true" /> Blend: “{currentWord.word}”
                  </button>

                  <button
                    type="button"
                    className="sentence-pill"
                    onClick={() => speakText(currentWord.sentence, audioOptions)}
                  >
                    “{currentWord.sentence}”
                  </button>
                </>
              )}
            </div>

            <div className="card-side-actions">
              <button
                type="button"
                className="nav-circle-btn"
                onClick={() => handleStepWord(1)}
                aria-label="Next word"
                title="Next word"
              >
                <ArrowRight size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="nav-circle-btn"
                onClick={handleRandomizeWord}
                aria-label="Randomize word"
                title="Randomize word"
              >
                <Shuffle size={20} aria-hidden="true" />
              </button>
            </div>
          </div>

          <CardWheel
            items={filteredWords.map((w) => ({
              id: w.id,
              label: spellMode ? '• • •' : w.word,
              emoji: w.emoji,
            }))}
            activeIndex={wordIdx % filteredWords.length}
            onSelect={handleSelectWord}
            ariaLabel="Blending words wheel"
          />
        </>
      )}

      {mode === 'sounds' && (
        <>
          <div className="pill-row" role="group" aria-label="Phoneme categories">
            {(
              [
                ['all', 'All (44)'],
                ['vowels', 'Vowels'],
                ['consonants', 'Consonants'],
                ['diphthongs', 'Diphthongs'],
                ['digraphs', 'Digraphs'],
                ['r-controlled', 'R-Controlled'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`pill-btn small-pill ${phonemeFilter === id ? 'is-active' : ''}`}
                onClick={() => {
                  playTap(sfxMuted);
                  setPhonemeFilter(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="sound-grid">
            {PHONEME_CATALOG.filter(
              (item) => phonemeFilter === 'all' || getPhonemeGroup(item) === phonemeFilter
            ).map((item) => {
              const hasCustom = recordedKeys.has(`phoneme:${item.id}`);
              const group = getPhonemeGroup(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sound-card sound-${group} ${hasCustom ? 'has-recording' : ''}`}
                  onClick={() => {
                    playTap(sfxMuted);
                    speakPhoneme(item.id, audioOptions);
                    onEarnStar(`ph-${item.id}`);
                  }}
                >
                  {hasCustom && (
                    <span className="recorded-dot" title="Custom recording saved">
                      🎙️
                    </span>
                  )}
                  <span className="sound-letter reading-font">{item.grapheme}</span>
                  <span className="sound-cue">{item.soundCue}</span>
                  <span className="sound-keyword">
                    <span aria-hidden="true">{item.emoji}</span> {item.exampleWord}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {mode === 'affixes' && (
        <div className="affix-grid">
          {AFFIX_WORDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="affix-card"
              onClick={() => {
                playTap(sfxMuted);
                speakText(`${item.word}. ${item.meaning}.`, audioOptions);
                onEarnStar(item.id);
              }}
            >
              <span className="level-badge">{item.type.toUpperCase()}</span>
              <span className="affix-word">{item.word}</span>
              <span className="affix-parts">
                {item.type === 'prefix'
                  ? `${item.affix} + ${item.base}`
                  : `${item.base} + ${item.affix}`}
              </span>
              <span className="affix-meaning">{item.meaning}</span>
            </button>
          ))}
        </div>
      )}

      {mode === 'quiz' && (
        <div className={`quiz-panel ${quizFeedback === 'correct' ? 'is-celebrating' : ''}`}>
          <CardFireworks active={quizFeedback === 'correct'} />
          <button
            type="button"
            className="primary-action-btn"
            onClick={() => speakText(quizTarget.word, audioOptions)}
          >
            <Volume2 size={20} aria-hidden="true" /> Hear the Word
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
            {quizFeedback === 'correct' && (
              <span className="feedback-good">
                <Sparkles size={18} aria-hidden="true" /> Awesome! You found “{quizTarget.word}”!
              </span>
            )}
            {quizFeedback === 'wrong' && (
              <span className="feedback-retry">Almost! Tap “Hear the Word” and try again.</span>
            )}
          </div>
        </div>
      )}
      {mode === 'die' && (
        <DiceGamePanel
          group="ages-4-6"
          audioOptions={audioOptions}
          sfxMuted={sfxMuted}
          onEarnStar={onEarnStar}
        />
      )}

      {mode === 'wheel' && (
        <WordWheelPanel
          pool={BLENDING_WORDS.map((w) => ({
            id: w.id,
            word: w.word,
            prompt: `Sound out and read "${w.word}"!`,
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
