import { ArrowRight, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { READING_LESSONS } from '../data/lessons';
import { PHONEME_CATALOG } from '../data/phonics';
import { playTap } from '../utils/sfx';
import { speakPhoneme, speakText, stopSpeaking, type SpeakOptions } from '../utils/speech';
import { createSwipeHandlers } from '../utils/swipe';
import { CardWheel } from './CardWheel';
import { StoryScene } from './StoryScene';

interface Props {
  audioOptions: SpeakOptions;
  sfxMuted: boolean;
  onEarnStar: (itemId: string) => void;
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

export function LessonsPanel({ audioOptions, sfxMuted, onEarnStar }: Props) {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [topicIdx, setTopicIdx] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [activeSoundKey, setActiveSoundKey] = useState<string | null>(null);
  const [activePhonemeIdx, setActivePhonemeIdx] = useState<number | null>(null);
  const [activeHelperWord, setActiveHelperWord] = useState<string | null>(null);
  const [activeSentenceWordIdx, setActiveSentenceWordIdx] = useState<number | null>(null);

  const lesson = READING_LESSONS[lessonIdx];
  const topic = lesson.topics[topicIdx % lesson.topics.length];

  const selectLesson = (idx: number) => {
    stopSpeaking();
    playTap(sfxMuted);
    setLessonIdx(idx);
    setTopicIdx(0);
    setWordIdx(0);
    setActiveSoundKey(null);
    setActivePhonemeIdx(null);
    setActiveHelperWord(null);
    setActiveSentenceWordIdx(null);
  };

  const selectTopic = (idx: number) => {
    stopSpeaking();
    playTap(sfxMuted);
    setTopicIdx(idx);
    setWordIdx(0);
    setActiveSoundKey(null);
    setActivePhonemeIdx(null);
    setActiveHelperWord(null);
    setActiveSentenceWordIdx(null);
  };

  const words = topic.words ?? [];
  const currentWord = words[wordIdx % Math.max(1, words.length)];

  const stepWord = (delta: number) => {
    if (!words.length) return;
    stopSpeaking();
    playTap(sfxMuted);
    setActivePhonemeIdx(null);
    setWordIdx((prev) => (prev + delta + words.length) % words.length);
  };

  const swipe = createSwipeHandlers(
    () => stepWord(1),
    () => stepWord(-1)
  );

  return (
    <div className="lessons-panel">
      <div className="lesson-picker-box">
        <span className="section-eyebrow">Step 1 • Pick a Lesson</span>
        <div className="lesson-num-row" role="tablist" aria-label="Reading lessons 1 to 10">
          {READING_LESSONS.map((l, idx) => (
            <button
              key={l.id}
              type="button"
              role="tab"
              aria-selected={idx === lessonIdx}
              className={`lesson-num-btn ${idx === lessonIdx ? 'is-active' : ''}`}
              onClick={() => selectLesson(idx)}
            >
              <span className="lesson-num-label">Lesson</span>
              <span className="lesson-num-digit">{l.number}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="lesson-card-box">
        <div className="lesson-card-header">
          <div>
            <span className="section-eyebrow">Step 2 • {lesson.title} Topics</span>
            <p className="lesson-subtitle">{lesson.subtitle}</p>
          </div>
        </div>

        <div className="topic-tab-row" role="tablist" aria-label="Lesson topics">
          {lesson.topics.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={idx === topicIdx}
              className={`topic-tab-btn ${idx === topicIdx ? 'is-active' : ''}`}
              onClick={() => selectTopic(idx)}
            >
              {t.label}
            </button>
          ))}
          {lesson.number === 10 && (
            <a
              href="https://yarareads.finereli.com"
              target="_blank"
              rel="noopener noreferrer"
              className="topic-tab-btn"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
            >
              📚 More Stories ↗
            </a>
          )}
        </div>

        {topic.kind === 'sounds' && topic.phonemeIds && (
          <div className="sound-grid">
            {topic.phonemeIds.map((id) => {
              const info = PHONEME_CATALOG.find((p) => p.id === id);
              if (!info) return null;
              const isActive = activeSoundKey === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`sound-card ${isActive ? 'is-lit' : ''}`}
                  onClick={() => {
                    if (isActive) {
                      stopSpeaking();
                      setActiveSoundKey(null);
                      return;
                    }
                    setActiveSoundKey(id);
                    speakPhoneme(id, { ...audioOptions, loop: true });
                    onEarnStar(`lesson-${lesson.number}-${id}`);
                  }}
                >
                  <span className="sound-letter reading-font">{info.grapheme}</span>
                  <span className="sound-cue">{info.soundCue}</span>
                  <span className="sound-keyword">
                    <span aria-hidden="true">{info.emoji}</span> {info.exampleWord}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {topic.kind === 'helpers' && topic.helperWords && (
          <div className="helper-grid">
            {topic.helperWords.map((hw) => {
              const isSelected = activeHelperWord === hw.word;
              return (
                <button
                  key={hw.word}
                  type="button"
                  aria-pressed={isSelected}
                  className={`helper-card ${isSelected ? 'is-active' : ''}`}
                  onClick={() => {
                    playTap(sfxMuted);
                    setActiveHelperWord(hw.word);
                    speakText(hw.word, audioOptions);
                    onEarnStar(`lesson-${lesson.number}-helper-${hw.word}`);
                  }}
                >
                  <span className="helper-word reading-font">{hw.word}</span>
                  <span className="helper-note">{hw.note}</span>
                  <span className="tap-hint">
                    <Volume2 size={16} aria-hidden="true" /> Tap to hear
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {topic.kind === 'words' && currentWord && (
          <>
            <div className="card-stage" {...swipe}>
              <div className="blend-card">
                <span className="hero-emoji" aria-hidden="true">
                  {currentWord.emoji}
                </span>

                <div className="phoneme-row" role="group" aria-label="Tap each sound">
                  {currentWord.phonemes.map((ph, idx) => {
                    const display = LONG_VOWEL_DISPLAY[ph] ?? ph;
                    const isDigraph = display.length > 1;
                    return (
                      <button
                        key={`${currentWord.word}-${idx}`}
                        type="button"
                        className={`phoneme-tile ${activePhonemeIdx === idx ? 'is-lit' : ''}`}
                        onClick={() => {
                          if (activePhonemeIdx === idx) {
                            stopSpeaking();
                            setActivePhonemeIdx(null);
                            return;
                          }
                          setActivePhonemeIdx(idx);
                          speakPhoneme(ph, { ...audioOptions, loop: true });
                        }}
                      >
                        <span
                          className={`phoneme-text reading-font ${isDigraph ? 'digraph-joined' : ''}`}
                        >
                          {display}
                        </span>
                        <span className="sound-dot" aria-hidden="true" />
                      </button>
                    );
                  })}
                  {currentWord.isSilentE && (
                    <span className="silent-letter-tile reading-font" aria-label="Silent e">
                      e
                    </span>
                  )}
                </div>

                <div className="blend-arrow" aria-hidden="true">
                  <span className="arrow-line" />
                  <ArrowRight size={22} />
                </div>

                <button
                  type="button"
                  className="primary-action-btn"
                  onClick={() => {
                    stopSpeaking();
                    setActivePhonemeIdx(null);
                    playTap(sfxMuted);
                    speakText(currentWord.word, audioOptions);
                    onEarnStar(`lesson-${lesson.number}-${currentWord.word}`);
                  }}
                >
                  <Volume2 size={20} aria-hidden="true" /> Blend: “{currentWord.word}”
                </button>
              </div>
            </div>

            <CardWheel
              items={words.map((w) => ({ id: w.word, label: w.word, emoji: w.emoji }))}
              activeIndex={wordIdx % words.length}
              onSelect={(idx) => {
                stopSpeaking();
                playTap(sfxMuted);
                setActivePhonemeIdx(null);
                setWordIdx(idx);
              }}
              ariaLabel="Lesson words wheel"
            />
          </>
        )}

        {topic.kind === 'sentence' && topic.sentence && (
          <div className="blend-card" style={{ maxWidth: '100%' }}>
            <p
              className={`sentence-big reading-font ${
                lesson.number < 5 ? 'is-early-reader' : ''
              }`}
            >
              {topic.sentence}
            </p>
            <div className="pill-row" style={{ justifyContent: 'center' }}>
              {topic.sentence.split(' ').map((rawWord, idx) => {
                const clean = rawWord.replace(/[^a-zA-Z]/g, '');
                const isSelected = activeSentenceWordIdx === idx;
                return (
                  <button
                    key={`${rawWord}-${idx}`}
                    type="button"
                    aria-pressed={isSelected}
                    className={`pill-btn small-pill reading-font ${isSelected ? 'is-active' : ''}`}
                    onClick={() => {
                      playTap(sfxMuted);
                      setActiveSentenceWordIdx(idx);
                      if (clean) speakText(clean, audioOptions);
                    }}
                  >
                    {rawWord}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="primary-action-btn"
              onClick={() => {
                playTap(sfxMuted);
                setActiveSentenceWordIdx(null);
                speakText(topic.sentence!, audioOptions);
                onEarnStar(`lesson-${lesson.number}-sentence`);
              }}
            >
              <Volume2 size={20} aria-hidden="true" /> Read Sentence
            </button>
            <StoryScene
              lessonNumber={lesson.number}
              onReveal={() => {
                speakText(topic.sentence!, audioOptions);
                onEarnStar(`lesson-${lesson.number}-sentence`);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
