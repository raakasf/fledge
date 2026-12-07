import { useEffect, useRef } from 'react';

export interface WheelItem {
  id: string;
  label: string;
  emoji?: string;
}

interface CardWheelProps {
  items: WheelItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  ariaLabel: string;
}

export function CardWheel({ items, activeIndex, onSelect, ariaLabel }: CardWheelProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeIndex, items]);

  return (
    <div className="wheel-wrap">
      <div
        ref={trackRef}
        className="card-wheel"
        role="listbox"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            onSelect((activeIndex + 1) % items.length);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            onSelect((activeIndex - 1 + items.length) % items.length);
          }
        }}
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              ref={(node) => {
                itemRefs.current[idx] = node;
              }}
              type="button"
              role="option"
              aria-selected={isActive}
              className={`wheel-item ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelect(idx)}
            >
              {item.emoji && (
                <span className="wheel-emoji" aria-hidden="true">
                  {item.emoji}
                </span>
              )}
              <span className="wheel-label reading-font">{item.label}</span>
            </button>
          );
        })}
      </div>
      <p className="counter-label">
        Swipe card or pick below • {activeIndex + 1} of {items.length}
      </p>
    </div>
  );
}
