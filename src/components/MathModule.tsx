import { ArrowRight, HelpCircle, Sparkles, Volume2 } from 'lucide-react';
import { useState } from 'react';
import {
  MATH_GRADES,
  generateMathQuestion,
  type MathGradeId,
  type MathQuestion,
} from '../data/math';
import { playCelebrate, playSuccess, playTap, playTryAgain } from '../utils/sfx';
import { speakText, type SpeakOptions } from '../utils/speech';
import { CardFireworks } from './CardFireworks';

interface Props {
  audioOptions: SpeakOptions;
  sfxMuted: boolean;
  onEarnStar: (itemId: string) => void;
}

export function MathModule({ audioOptions, sfxMuted, onEarnStar }: Props) {
  const [grade, setGrade] = useState<MathGradeId>('preschool');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<MathQuestion>(() =>
    generateMathQuestion('preschool', 0)
  );
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [popped, setPopped] = useState<Set<number>>(new Set());
  const [counted, setCounted] = useState<Set<number>>(new Set());

  const selectGrade = (nextGrade: MathGradeId) => {
    playTap(sfxMuted);
    setGrade(nextGrade);
    setQuestionIndex(0);
    setStreak(0);
    setShowHint(false);
    setFeedback('idle');
    setPopped(new Set());
    setCounted(new Set());
    const nextQ = generateMathQuestion(nextGrade, 0);
    setQuestion(nextQ);
    speakText(nextQ.spokenPrompt, audioOptions);
  };

  const handleToggleCount = (idx: number) => {
    playTap(sfxMuted);
    setCounted((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const handleTogglePop = (idx: number) => {
    if (!question.subtraction) return;
    playTap(sfxMuted);
    setPopped((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else if (next.size < question.subtraction!.remove) {
        next.add(idx);
      }
      return next;
    });
  };

  const handleAnswer = (choice: string) => {
    if (choice === question.answer) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setFeedback('correct');
      if (nextStreak % 5 === 0) {
        playCelebrate(sfxMuted);
      } else {
        playSuccess(sfxMuted);
      }
      onEarnStar(question.id);
      speakText(`Correct! ${question.answer}`, audioOptions);

      setTimeout(() => {
        const nextIdx = questionIndex + 1;
        setQuestionIndex(nextIdx);
        setQuestion(generateMathQuestion(grade, nextIdx));
        setShowHint(false);
        setFeedback('idle');
        setPopped(new Set());
        setCounted(new Set());
      }, 950);
    } else {
      setStreak(0);
      playTryAgain(sfxMuted);
      setFeedback('wrong');
    }
  };

  const handleNextQuestion = () => {
    playTap(sfxMuted);
    const nextIdx = questionIndex + 1;
    setQuestionIndex(nextIdx);
    const nextQ = generateMathQuestion(grade, nextIdx);
    setQuestion(nextQ);
    setShowHint(false);
    setFeedback('idle');
    setPopped(new Set());
    setCounted(new Set());
  };

  const activeGradeMeta = MATH_GRADES.find((g) => g.id === grade)!;

  return (
    <section aria-labelledby="math-heading" className="module-panel">
      <div className="module-header">
        <div>
          <h2 id="math-heading">Math Journey (Ages 3–Grade 4)</h2>
          <p className="module-sub">
            {activeGradeMeta.label} ({activeGradeMeta.age}): {activeGradeMeta.topics}
          </p>
        </div>
        <span className="streak-badge" aria-label={`Current streak: ${streak}`}>
          🔥 Streak: {streak}
        </span>
      </div>

      <div className="pill-row" role="tablist" aria-label="Math grade levels">
        {MATH_GRADES.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={grade === g.id}
            className={`pill-btn ${grade === g.id ? 'is-active' : ''}`}
            onClick={() => selectGrade(g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className={`math-card ${feedback === 'correct' ? 'is-celebrating' : ''}`}>
        <CardFireworks active={feedback === 'correct'} />
        <div className="math-top-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => speakText(question.spokenPrompt, audioOptions)}
          >
            <Volume2 size={18} aria-hidden="true" /> Read Aloud
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              playTap(sfxMuted);
              setShowHint((h) => !h);
            }}
          >
            <HelpCircle size={18} aria-hidden="true" /> {showHint ? 'Hide Hint' : 'Hint'}
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleNextQuestion}
            aria-label="Next math question"
          >
            Next <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="math-prompt">{question.prompt}</p>

        {question.addition && (
          <div className="pop-stage">
            <p className="pop-status">
              {counted.size < question.addition.a + question.addition.b
                ? `Tap each one to count! (${counted.size}/${question.addition.a + question.addition.b})`
                : `All ${question.addition.a + question.addition.b} counted! Pick the answer below:`}
            </p>
            <div className="pop-grid" role="group" aria-label="Tap items to count">
              {Array.from({ length: question.addition.a }, (_, idx) => {
                const isCounted = counted.has(idx);
                return (
                  <button
                    key={`a-${idx}`}
                    type="button"
                    className={`pop-item count-item ${isCounted ? 'is-counted' : ''}`}
                    onClick={() => handleToggleCount(idx)}
                    aria-pressed={isCounted}
                    aria-label={`Item ${idx + 1}${isCounted ? ' counted' : ''}`}
                  >
                    <span aria-hidden="true">{question.addition!.emojiA}</span>
                  </button>
                );
              })}
              {question.addition.b > 0 && (
                <>
                  <span className="visual-plus" aria-hidden="true">
                    +
                  </span>
                  {Array.from({ length: question.addition.b }, (_, idx) => {
                    const globalIdx = question.addition!.a + idx;
                    const isCounted = counted.has(globalIdx);
                    return (
                      <button
                        key={`b-${idx}`}
                        type="button"
                        className={`pop-item count-item ${isCounted ? 'is-counted' : ''}`}
                        onClick={() => handleToggleCount(globalIdx)}
                        aria-pressed={isCounted}
                        aria-label={`Item ${globalIdx + 1}${isCounted ? ' counted' : ''}`}
                      >
                        <span aria-hidden="true">{question.addition!.emojiB}</span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        )}

        {question.subtraction && (
          <div className="pop-stage">
            <p className="pop-status">
              {popped.size < question.subtraction.remove
                ? `Tap ${question.subtraction.remove - popped.size} ${question.subtraction.itemName} to pop! (${popped.size}/${question.subtraction.remove})`
                : `All ${question.subtraction.remove} popped! Count how many ${question.subtraction.itemName} are left:`}
            </p>
            <div className="pop-grid" role="group" aria-label="Tap items to take away">
              {Array.from({ length: question.subtraction.total }, (_, idx) => {
                const isPopped = popped.has(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`pop-item ${isPopped ? 'is-popped' : ''}`}
                    onClick={() => handleTogglePop(idx)}
                    aria-pressed={isPopped}
                    aria-label={`${question.subtraction!.itemName} ${idx + 1}${isPopped ? ' popped' : ''}`}
                  >
                    <span aria-hidden="true">{isPopped ? '💥' : question.subtraction!.emoji}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {showHint && <p className="hint-box">{question.hint}</p>}

        <div className="choice-grid">
          {question.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              className="choice-card math-choice"
              onClick={() => handleAnswer(choice)}
            >
              <span className="choice-word">{choice}</span>
            </button>
          ))}
        </div>

        <div className="quiz-feedback" aria-live="polite">
          {feedback === 'correct' && (
            <span className="feedback-good">
              <Sparkles size={18} aria-hidden="true" /> Great job! +1 ⭐
            </span>
          )}
          {feedback === 'wrong' && (
            <span className="feedback-retry">Try again—or tap Hint for a clue!</span>
          )}
        </div>
      </div>
    </section>
  );
}
