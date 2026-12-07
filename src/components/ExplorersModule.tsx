import { Volume2 } from 'lucide-react';
import { useState } from 'react';
import { EXPLORER_CATEGORIES } from '../data/explorers';
import { playTap } from '../utils/sfx';
import { speakText, type SpeakOptions } from '../utils/speech';
import { createSwipeHandlers } from '../utils/swipe';
import { CardWheel } from './CardWheel';
import { DiceGamePanel } from './DiceGamePanel';

interface Props {
  audioOptions: SpeakOptions;
  sfxMuted: boolean;
  onEarnStar: (itemId: string) => void;
}

export function ExplorersModule({ audioOptions, sfxMuted, onEarnStar }: Props) {
  const [catIndex, setCatIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [showDie, setShowDie] = useState(false);

  const category = EXPLORER_CATEGORIES[catIndex];
  const card = category.cards[cardIndex];

  const selectCategory = (idx: number) => {
    playTap(sfxMuted);
    setShowDie(false);
    setCatIndex(idx);
    setCardIndex(0);
    const first = EXPLORER_CATEGORIES[idx].cards[0];
    speakText(first.spokenText, {
      ...audioOptions,
      rate: Math.max(0.75, (audioOptions.rate ?? 0.9) - 0.08),
    });
  };

  const jumpToCard = (nextIdx: number) => {
    playTap(sfxMuted);
    setCardIndex(nextIdx);
    const nextCard = category.cards[nextIdx];
    speakText(nextCard.spokenText, {
      ...audioOptions,
      rate: Math.max(0.75, (audioOptions.rate ?? 0.9) - 0.08),
    });
    onEarnStar(nextCard.id);
  };

  const goCard = (delta: number) => {
    jumpToCard((cardIndex + delta + category.cards.length) % category.cards.length);
  };

  const speakCurrent = () => {
    playTap(sfxMuted);
    speakText(card.spokenText, {
      ...audioOptions,
      rate: Math.max(0.75, (audioOptions.rate ?? 0.9) - 0.08),
    });
    onEarnStar(card.id);
  };

  const swipe = createSwipeHandlers(
    () => goCard(1),
    () => goCard(-1)
  );

  return (
    <section aria-labelledby="explorers-heading" className="module-panel">
      <div className="module-header">
        <div>
          <h2 id="explorers-heading">Little Explorers (Ages 2–4)</h2>
          <p className="module-sub">Tap to hear, swipe left or right for next card!</p>
        </div>
      </div>

      <div className="pill-row" role="tablist" aria-label="Explorer categories">
        {EXPLORER_CATEGORIES.map((cat, idx) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={!showDie && idx === catIndex}
            className={`pill-btn ${!showDie && idx === catIndex ? 'is-active' : ''}`}
            onClick={() => selectCategory(idx)}
          >
            <span aria-hidden="true">{cat.emoji}</span> {cat.title}
          </button>
        ))}
        <button
          type="button"
          role="tab"
          aria-selected={showDie}
          className={`pill-btn ${showDie ? 'is-active' : ''}`}
          onClick={() => {
            playTap(sfxMuted);
            setShowDie(true);
          }}
        >
          🎲 Sound Die
        </button>
      </div>

      {showDie ? (
        <DiceGamePanel
          group="ages-2-4"
          audioOptions={audioOptions}
          sfxMuted={sfxMuted}
          onEarnStar={onEarnStar}
        />
      ) : (
        <>
          <div className="card-stage" {...swipe}>
            <button
              type="button"
              className="hero-flashcard explorers-card"
              style={card.colorHex ? { borderColor: card.colorHex } : undefined}
              onClick={speakCurrent}
              aria-label={`${card.label}, ${card.sublabel}. Tap to hear`}
            >
              {card.colorHex && (
                <span
                  className="color-swatch"
                  style={{ backgroundColor: card.colorHex }}
                  aria-hidden="true"
                />
              )}
              <span className="hero-emoji" aria-hidden="true">
                {card.emoji}
              </span>
              <span className="hero-label reading-font">{card.label}</span>
              <span className="hero-sublabel">{card.sublabel}</span>

              {typeof card.dots === 'number' && card.dots > 0 && (
                <div className="dot-counter" aria-label={`${card.dots} dots`}>
                  {Array.from({ length: card.dots }, (_, i) => (
                    <span key={i} className="count-dot" aria-hidden="true" />
                  ))}
                </div>
              )}

              <span className="tap-hint">
                <Volume2 size={18} aria-hidden="true" /> Tap to hear
              </span>
            </button>
          </div>

          <CardWheel
            items={category.cards.map((c) => ({ id: c.id, label: c.label, emoji: c.emoji }))}
            activeIndex={cardIndex}
            onSelect={jumpToCard}
            ariaLabel="Explorer cards wheel"
          />
        </>
      )}
    </section>
  );
}
