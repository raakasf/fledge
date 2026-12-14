import { RefreshCw, Sparkles, Volume2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { playCelebrate, playTap } from '../utils/sfx';
import { speakText, type SpeakOptions } from '../utils/speech';
import { CardFireworks } from './CardFireworks';

export interface WheelWordItem {
  id: string;
  word: string;
  prompt: string;
  hint: string;
}

interface Props {
  pool: WheelWordItem[];
  audioOptions: SpeakOptions;
  sfxMuted: boolean;
  onEarnStar: (itemId: string) => void;
}

const SLICE_COUNT = 10;
const SLICE_COLORS = [
  '#fde68a',
  '#bae6fd',
  '#fbcfe8',
  '#bbf7d0',
  '#ddd6fe',
  '#fed7aa',
  '#a5f3fc',
  '#fecdd3',
  '#d9f99d',
  '#e9d5ff',
];

function shufflePool(pool: WheelWordItem[]): WheelWordItem[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawNextSlices(deck: WheelWordItem[]): WheelWordItem[] {
  return deck.slice(0, Math.min(SLICE_COUNT, deck.length));
}

function slicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  if (endDeg - startDeg >= 359.9) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  }
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy + r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy + r * Math.sin(rad(endDeg));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}

export function WordWheelPanel({ pool, audioOptions, sfxMuted, onEarnStar }: Props) {
  const [lengthFilter, setLengthFilter] = useState<'all' | 3 | 4 | 5>('all');
  const [queue, setQueue] = useState<WheelWordItem[]>(() => shufflePool(pool));
  const [slices, setSlices] = useState<WheelWordItem[]>(() => drawNextSlices(queue));
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<WheelWordItem | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filteredPool = useMemo(
    () =>
      lengthFilter === 'all'
        ? pool
        : pool.filter((item) => item.word.trim().length === lengthFilter),
    [pool, lengthFilter]
  );

  const count = slices.length;
  const stepDeg = count > 0 ? 360 / count : 360;

  const sliceData = useMemo(
    () =>
      slices.map((item, idx) => {
        const start = idx * stepDeg;
        const end = start + stepDeg;
        const mid = start + stepDeg / 2;
        return {
          item,
          path: slicePath(150, 150, 142, start, end),
          color: SLICE_COLORS[idx % SLICE_COLORS.length],
          midDeg: mid,
        };
      }),
    [slices, stepDeg]
  );

  const handleFilterChange = (nextFilter: 'all' | 3 | 4 | 5) => {
    if (spinning || nextFilter === lengthFilter) return;
    playTap(sfxMuted);
    const nextPool =
      nextFilter === 'all'
        ? pool
        : pool.filter((item) => item.word.trim().length === nextFilter);
    const shuffled = shufflePool(nextPool);
    setLengthFilter(nextFilter);
    setQueue(shuffled);
    setSlices(drawNextSlices(shuffled));
    setWinner(null);
    setCelebrated(false);
  };

  const handleShuffle = () => {
    if (spinning || filteredPool.length === 0) return;
    playTap(sfxMuted);
    const rotated = [...queue.slice(slices.length), ...slices];
    setQueue(rotated);
    setSlices(drawNextSlices(rotated));
    setWinner(null);
    setCelebrated(false);
  };

  const handleSpin = () => {
    if (spinning || filteredPool.length === 0) return;
    playTap(sfxMuted);

    const nextSlices = drawNextSlices(queue);
    const nextCount = nextSlices.length;
    const nextStepDeg = 360 / nextCount;

    setSlices(nextSlices);
    setSpinning(true);
    setWinner(null);
    setCelebrated(false);

    const targetIdx = Math.floor(Math.random() * nextCount);
    const sliceCenter = targetIdx * nextStepDeg + nextStepDeg / 2;
    // Rotate so sliceCenter aligns at 0deg (top pointer)
    const desiredMod = (360 - sliceCenter) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const extraSpins = (4 + Math.floor(Math.random() * 2)) * 360;
    const nextRotation = rotation + extraSpins + delta;

    setRotation(nextRotation);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const picked = nextSlices[targetIdx];
      setQueue((prev) => {
        const rest = prev.slice(nextSlices.length);
        const othersInSlice = nextSlices.filter((item) => item.id !== picked.id);
        return [...rest, ...othersInSlice, picked];
      });
      setSpinning(false);
      setWinner(picked);
      speakText(picked.word, audioOptions);
    }, 3100);
  };

  return (
    <div className="wheel-wrapper">
      <div className="pill-row" role="group" aria-label="Filter wheel words by letter count">
        {(
          [
            ['all', 'All'],
            [3, '3 Letters'],
            [4, '4 Letters'],
            [5, '5 Letters'],
          ] as const
        ).map(([val, label]) => {
          const hasWords =
            val === 'all' || pool.some((item) => item.word.trim().length === val);
          return (
            <button
              key={String(val)}
              type="button"
              className={`pill-btn small-pill ${lengthFilter === val ? 'is-active' : ''}`}
              disabled={spinning || !hasWords}
              onClick={() => handleFilterChange(val)}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="wheel-game-stage">
      <div className="wheel-left">
        <div className="fortune-container">
          <div className="fortune-pointer" aria-hidden="true">
            ▼
          </div>

          <button
            type="button"
            className="fortune-wheel-btn"
            onClick={handleSpin}
            disabled={spinning}
            aria-label="Spin the word wheel"
          >
            <svg
              viewBox="0 0 300 300"
              className="fortune-svg"
              style={{ transform: `rotate(${rotation}deg)` }}
              role="img"
              aria-label="Word wheel with random words"
            >
              {sliceData.map((s) => (
                <g key={s.item.id}>
                  <path d={s.path} fill={s.color} stroke="#ffffff" strokeWidth="2.5" />
                  <text
                    x="150"
                    y="150"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="800"
                    textAnchor="end"
                    dominantBaseline="middle"
                    transform={`rotate(${s.midDeg - 90}, 150, 150) translate(128, 0)`}
                    className="reading-font"
                  >
                    {s.item.word.length > 10 ? `${s.item.word.slice(0, 9)}…` : s.item.word}
                  </text>
                </g>
              ))}
              <circle cx="150" cy="150" r="24" fill="#0f172a" stroke="#ffffff" strokeWidth="4" />
              <text
                x="150"
                y="151"
                fill="#ffffff"
                fontSize="11"
                fontWeight="800"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                SPIN
              </text>
            </svg>
          </button>
        </div>

        <div className="sight-actions wheel-actions">
          <button
            type="button"
            className="primary-action-btn"
            onClick={handleSpin}
            disabled={spinning}
            aria-label="Spin the word wheel"
          >
            🎡 {spinning ? 'Spinning...' : 'Spin!'}
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleShuffle}
            disabled={spinning}
            aria-label="Draw 10 new words"
          >
            <RefreshCw size={17} aria-hidden="true" /> New 10
          </button>
        </div>
      </div>

      <div
        className={`wheel-winner-card ${winner ? '' : 'is-empty'} ${celebrated ? 'is-celebrating' : ''}`}
        aria-live="polite"
      >
        <CardFireworks active={celebrated} />
        {winner ? (
          <>
            <span className="winner-word reading-font">{winner.word}</span>
            <p className="game-prompt">{winner.prompt}</p>
            <div className="sight-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => speakText(winner.word, audioOptions)}
              >
                <Volume2 size={18} aria-hidden="true" /> Hear Word
              </button>
              <button
                type="button"
                className={`primary-action-btn ${celebrated ? 'is-done' : ''}`}
                onClick={() => {
                  playCelebrate(sfxMuted);
                  setCelebrated(true);
                  onEarnStar(`wheel-${winner.id}`);
                }}
              >
                <Sparkles size={18} aria-hidden="true" />{' '}
                {celebrated ? '🎉 Great Job!' : 'We Did It! (+1 ⭐)'}
              </button>
            </div>
          </>
        ) : (
          <p className="wheel-placeholder-text">
            {spinning ? 'Spinning the wheel…' : 'Spin the wheel to land on a word!'}
          </p>
        )}
      </div>
    </div>
    </div>
  );
}
