import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Props {
  lessonNumber: number;
  onReveal?: () => void;
}

function renderSceneSvg(lesson: number) {
  switch (lesson) {
    case 1:
      // Dad sat.
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Dad sitting on a chair">
          <rect width="360" height="150" fill="#fef3c7" />
          <rect y="112" width="360" height="38" fill="#fde68a" />
          {/* Window */}
          <rect x="28" y="20" width="58" height="52" rx="6" fill="#bae6fd" stroke="#d97706" strokeWidth="3" />
          <line x1="57" y1="20" x2="57" y2="72" stroke="#d97706" strokeWidth="2" />
          <line x1="28" y1="46" x2="86" y2="46" stroke="#d97706" strokeWidth="2" />
          {/* Chair */}
          <rect x="220" y="54" width="10" height="62" rx="3" fill="#92400e" />
          <rect x="220" y="88" width="48" height="10" rx="3" fill="#b45309" />
          <rect x="258" y="92" width="8" height="24" rx="2" fill="#92400e" />
          {/* Dad walking & sitting */}
          <g className="svg-dad-sit">
            <circle cx="150" cy="48" r="14" fill="#fdba74" />
            <path d="M138 42 Q150 30 162 42" fill="#334155" />
            <circle cx="145" cy="48" r="2" fill="#0f172a" />
            <circle cx="155" cy="48" r="2" fill="#0f172a" />
            <path d="M145 55 Q150 59 155 55" stroke="#0f172a" strokeWidth="2" fill="none" />
            <rect x="138" y="62" width="24" height="30" rx="8" fill="#2563eb" />
            <rect x="140" y="90" width="9" height="24" rx="4" fill="#1e293b" />
            <rect x="151" y="90" width="9" height="24" rx="4" fill="#1e293b" />
          </g>
        </svg>
      );

    case 2:
      // Sam can sit. Cat can nap.
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Sam sitting and cat napping">
          <rect width="360" height="150" fill="#e0f2fe" />
          <rect y="110" width="360" height="40" fill="#bae6fd" />
          {/* Rug */}
          <ellipse cx="180" cy="120" rx="135" ry="18" fill="#fda4af" stroke="#f43f5e" strokeWidth="2" />
          {/* Sam sitting */}
          <circle cx="105" cy="64" r="13" fill="#fed7aa" />
          <path d="M93 59 Q105 46 117 59" fill="#451a03" />
          <rect x="93" y="77" width="24" height="26" rx="8" fill="#16a34a" />
          <rect x="92" y="100" width="32" height="10" rx="5" fill="#1e3a8a" />
          {/* Sleeping cat */}
          <g transform="translate(215, 86)">
            <ellipse cx="28" cy="22" rx="26" ry="15" fill="#fb923c" />
            <circle cx="12" cy="14" r="12" fill="#fb923c" />
            <polygon points="3,6 8,-4 14,4" fill="#ea580c" />
            <polygon points="14,4 20,-4 22,6" fill="#ea580c" />
            <path d="M6 14 Q9 17 12 14" stroke="#0f172a" strokeWidth="1.8" fill="none" />
            <path d="M50 22 Q64 12 58 28" stroke="#ea580c" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
          <text x="242" y="68" className="svg-zzz" fill="#0369a1" fontWeight="900" fontSize="16">Z</text>
          <text x="258" y="52" className="svg-zzz-2" fill="#0369a1" fontWeight="900" fontSize="20">z</text>
          <text x="276" y="38" className="svg-zzz" fill="#0369a1" fontWeight="900" fontSize="14">z</text>
        </svg>
      );

    case 3:
      // I see a red hat. The cat sat on the bed.
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Red hat and cat hopping onto the bed">
          <rect width="360" height="150" fill="#ffe4e6" />
          <rect y="118" width="360" height="32" fill="#fecdd3" />
          {/* Bed */}
          <rect x="155" y="76" width="150" height="34" rx="6" fill="#ffffff" stroke="#9f1239" strokeWidth="3" />
          <rect x="155" y="54" width="12" height="66" rx="3" fill="#9f1239" />
          <rect x="295" y="70" width="12" height="50" rx="3" fill="#9f1239" />
          <rect x="172" y="66" width="32" height="14" rx="5" fill="#fde68a" />
          <rect x="206" y="78" width="92" height="28" rx="4" fill="#60a5fa" />
          {/* Red Hat */}
          <g transform="translate(46, 84)">
            <ellipse cx="26" cy="24" rx="26" ry="7" fill="#dc2626" />
            <path d="M12 22 C12 6, 40 6, 40 22 Z" fill="#ef4444" />
            <rect x="12" y="18" width="28" height="4" fill="#fef08a" />
          </g>
          {/* Hopping Cat */}
          <g className="svg-cat-hop">
            <path d="M98 96 Q80 78 88 68" stroke="#ea580c" strokeWidth="5" fill="none" strokeLinecap="round" />
            <ellipse cx="115" cy="96" rx="18" ry="12" fill="#f97316" />
            <circle cx="128" cy="84" r="10" fill="#f97316" />
            <polygon points="120,76 123,67 128,74" fill="#ea580c" />
            <polygon points="129,74 134,67 137,76" fill="#ea580c" />
            <circle cx="131" cy="83" r="1.8" fill="#0f172a" />
          </g>
        </svg>
      );

    case 4:
      // I see a bug in the sun. It is fun.
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Ladybug crawling in the sunshine">
          <rect width="360" height="150" fill="#dcfce7" />
          <path d="M0 112 Q180 90 360 112 L360 150 L0 150 Z" fill="#4ade80" />
          {/* Spinning Sun */}
          <g transform="translate(295, 42)">
            <g className="svg-spin-slow">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="-28"
                  x2="0"
                  y2="-21"
                  stroke="#f59e0b"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
            <circle r="17" fill="#facc15" />
          </g>
          {/* Ladybug crawling */}
          <g className="svg-crawl-across">
            <ellipse cx="110" cy="106" rx="18" ry="13" fill="#ef4444" />
            <circle cx="127" cy="106" r="8" fill="#1e293b" />
            <circle cx="104" cy="102" r="2.5" fill="#1e293b" />
            <circle cx="114" cy="109" r="2.5" fill="#1e293b" />
            <circle cx="106" cy="111" r="2" fill="#1e293b" />
          </g>
        </svg>
      );

    case 5:
      // Is that a red fox? Can it fit in the box?
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Red fox peeking out of a box">
          <rect width="360" height="150" fill="#ffedd5" />
          <rect y="116" width="360" height="34" fill="#fed7aa" />
          {/* Fox peeking */}
          <g className="svg-fox-peek">
            <polygon points="152,58 160,34 173,54" fill="#ea580c" />
            <polygon points="187,54 200,34 208,58" fill="#ea580c" />
            <ellipse cx="180" cy="68" rx="26" ry="20" fill="#f97316" />
            <ellipse cx="180" cy="75" rx="16" ry="11" fill="#fff7ed" />
            <circle cx="171" cy="64" r="2.5" fill="#0f172a" />
            <circle cx="189" cy="64" r="2.5" fill="#0f172a" />
            <circle cx="180" cy="72" r="3" fill="#0f172a" />
          </g>
          {/* Box */}
          <rect x="132" y="78" width="96" height="52" rx="4" fill="#d97706" stroke="#92400e" strokeWidth="3" />
          <polygon points="132,78 114,64 166,64 176,78" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          <polygon points="228,78 246,64 194,64 184,78" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          <text x="255" y="48" fill="#ea580c" fontWeight="900" fontSize="26">?</text>
        </svg>
      );

    case 6:
      // Stop! The green frog can jump fast!
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Green frog jumping over a pond">
          <rect width="360" height="150" fill="#d1fae5" />
          <ellipse cx="195" cy="126" rx="125" ry="20" fill="#38bdf8" />
          <ellipse cx="195" cy="126" rx="100" ry="12" fill="none" stroke="#bae6fd" strokeWidth="2" className="svg-ripple" />
          {/* Lily pad */}
          <ellipse cx="260" cy="122" rx="28" ry="8" fill="#16a34a" />
          {/* Stop sign */}
          <rect x="52" y="72" width="5" height="48" fill="#64748b" />
          <polygon points="44,38 64,38 74,48 74,64 64,74 44,74 34,64 34,48" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
          <text x="54" y="60" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">STOP</text>
          {/* Jumping frog */}
          <g className="svg-frog-jump">
            <ellipse cx="145" cy="96" rx="20" ry="14" fill="#22c55e" />
            <circle cx="136" cy="82" r="6" fill="#22c55e" />
            <circle cx="154" cy="82" r="6" fill="#22c55e" />
            <circle cx="136" cy="81" r="2.5" fill="#0f172a" />
            <circle cx="154" cy="81" r="2.5" fill="#0f172a" />
            <path d="M138 96 Q145 102 152 96" stroke="#14532d" strokeWidth="2" fill="none" />
          </g>
        </svg>
      );

    case 7:
      // Dad said, "We can ride home and bake a cake."
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Riding a bike home to bake a cake">
          <rect width="360" height="150" fill="#fce7f3" />
          <rect y="114" width="360" height="36" fill="#fbcfe8" />
          {/* House */}
          <rect x="242" y="56" width="84" height="62" fill="#fff1f2" stroke="#be185d" strokeWidth="2.5" />
          <polygon points="234,58 284,22 334,58" fill="#e11d48" />
          <rect x="274" y="84" width="22" height="34" rx="3" fill="#9f1239" />
          {/* Cake */}
          <g transform="translate(20, 74)">
            <rect x="8" y="22" width="40" height="22" rx="4" fill="#fbbf24" />
            <path d="M8 24 Q18 32 28 24 Q38 32 48 24" fill="#f472b6" />
            <rect x="26" y="10" width="4" height="12" fill="#60a5fa" />
            <circle cx="28" cy="7" r="3.5" fill="#f59e0b" />
          </g>
          {/* Bike with spinning wheels */}
          <g className="svg-bike-ride">
            <g transform="translate(110, 102)">
              <circle r="15" fill="none" stroke="#0f172a" strokeWidth="3.5" />
              <g className="svg-wheel-spin">
                <line x1="-13" y1="0" x2="13" y2="0" stroke="#64748b" strokeWidth="2" />
                <line x1="0" y1="-13" x2="0" y2="13" stroke="#64748b" strokeWidth="2" />
              </g>
            </g>
            <g transform="translate(162, 102)">
              <circle r="15" fill="none" stroke="#0f172a" strokeWidth="3.5" />
              <g className="svg-wheel-spin">
                <line x1="-13" y1="0" x2="13" y2="0" stroke="#64748b" strokeWidth="2" />
                <line x1="0" y1="-13" x2="0" y2="13" stroke="#64748b" strokeWidth="2" />
              </g>
            </g>
            <path d="M110 102 L134 80 L154 80 L162 102 M134 80 L138 102 L110 102" stroke="#2563eb" strokeWidth="3.5" fill="none" />
            <line x1="130" y1="72" x2="140" y2="72" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="134" y1="80" x2="134" y2="72" stroke="#0f172a" strokeWidth="3" />
            <path d="M154 80 L151 67 L160 66" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 8:
      // I see the moon, a tall tree, and a bright star.
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Moon and twinkling star above a tall tree">
          <rect width="360" height="150" fill="#1e1b4b" />
          <path d="M0 120 Q180 104 360 120 L360 150 L0 150 Z" fill="#14532d" />
          {/* Moon */}
          <circle cx="84" cy="42" r="20" fill="#fde047" />
          <circle cx="92" cy="37" r="17" fill="#1e1b4b" />
          {/* Twinkling star */}
          <polygon
            points="270,22 275,34 288,35 278,43 281,56 270,49 259,56 262,43 252,35 265,34"
            fill="#facc15"
            className="svg-star-twinkle"
          />
          {/* Tall tree */}
          <rect x="172" y="76" width="16" height="48" fill="#78350f" />
          <circle cx="180" cy="60" r="32" fill="#16a34a" />
          <circle cx="158" cy="70" r="22" fill="#22c55e" />
          <circle cx="202" cy="70" r="22" fill="#22c55e" />
        </svg>
      );

    case 9:
      // A little bird sang near the red car under a bright star.
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Little bird singing near a red car">
          <rect width="360" height="150" fill="#312e81" />
          <rect y="114" width="360" height="36" fill="#334155" />
          <polygon
            points="290,18 294,28 305,29 296,36 299,47 290,41 281,47 284,36 275,29 286,28"
            fill="#fde047"
            className="svg-star-twinkle"
          />
          {/* Red Car */}
          <g transform="translate(155, 72)">
            <path d="M16 20 L30 4 L78 4 L94 20 Z" fill="#ef4444" />
            <rect x="6" y="20" width="102" height="22" rx="6" fill="#dc2626" />
            <rect x="34" y="8" width="20" height="11" rx="2" fill="#bae6fd" />
            <rect x="58" y="8" width="20" height="11" rx="2" fill="#bae6fd" />
            <circle cx="28" cy="42" r="10" fill="#0f172a" />
            <circle cx="84" cy="42" r="10" fill="#0f172a" />
          </g>
          {/* Singing Bird */}
          <g transform="translate(65, 76)">
            <ellipse cx="22" cy="22" rx="16" ry="12" fill="#38bdf8" />
            <circle cx="34" cy="14" r="9" fill="#38bdf8" />
            <polygon points="42,13 50,16 42,19" fill="#f59e0b" />
            <circle cx="36" cy="12" r="2" fill="#0f172a" />
            <ellipse cx="18" cy="22" rx="8" ry="5" fill="#0284c7" className="svg-wing-flap" />
          </g>
          <text x="115" y="64" fill="#fde047" fontSize="18" fontWeight="900" className="svg-zzz">♪</text>
          <text x="132" y="52" fill="#f9a8d4" fontSize="20" fontWeight="900" className="svg-zzz-2">♫</text>
        </svg>
      );

    default:
      // Lesson 10: The sun is up. I rode my bike past the red barn and played a fun game!
      return (
        <svg viewBox="0 0 360 150" className="story-svg" role="img" aria-label="Sun rising over a red barn with a bike riding past">
          <rect width="360" height="150" fill="#bae6fd" />
          <circle cx="62" cy="38" r="20" fill="#facc15" />
          <path d="M0 112 Q180 94 360 112 L360 150 L0 150 Z" fill="#4ade80" />
          {/* Red Barn */}
          <rect x="235" y="58" width="84" height="56" fill="#dc2626" />
          <polygon points="228,60 277,26 326,60" fill="#991b1b" />
          <rect x="262" y="80" width="30" height="34" fill="#fef3c7" stroke="#7f1d1d" strokeWidth="2" />
          <line x1="262" y1="80" x2="292" y2="114" stroke="#7f1d1d" strokeWidth="2" />
          <line x1="292" y1="80" x2="262" y2="114" stroke="#7f1d1d" strokeWidth="2" />
          {/* Bike riding */}
          <g className="svg-bike-ride">
            <g transform="translate(95, 108)">
              <circle r="14" fill="none" stroke="#0f172a" strokeWidth="3.5" />
              <g className="svg-wheel-spin">
                <line x1="-12" y1="0" x2="12" y2="0" stroke="#64748b" strokeWidth="2" />
                <line x1="0" y1="-12" x2="0" y2="12" stroke="#64748b" strokeWidth="2" />
              </g>
            </g>
            <g transform="translate(145, 108)">
              <circle r="14" fill="none" stroke="#0f172a" strokeWidth="3.5" />
              <g className="svg-wheel-spin">
                <line x1="-12" y1="0" x2="12" y2="0" stroke="#64748b" strokeWidth="2" />
                <line x1="0" y1="-12" x2="0" y2="12" stroke="#64748b" strokeWidth="2" />
              </g>
            </g>
            <path d="M95 108 L118 88 L137 88 L145 108 M118 88 L122 108 L95 108" stroke="#7c3aed" strokeWidth="3.5" fill="none" />
            <line x1="114" y1="80" x2="124" y2="80" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="118" y1="88" x2="118" y2="80" stroke="#0f172a" strokeWidth="3" />
            <path d="M137 88 L134 75 L143 74" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );
  }
}

export function StoryScene({ lessonNumber, onReveal }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [playKey, setPlayKey] = useState(0);
  const [lastLesson, setLastLesson] = useState(lessonNumber);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    };
  }, [lessonNumber]);

  if (lessonNumber !== lastLesson) {
    setLastLesson(lessonNumber);
    setRevealed(false);
  }

  if (!revealed) {
    return (
      <button
        type="button"
        className="secondary-btn"
        onClick={() => {
          setRevealed(true);
          setPlayKey((k) => k + 1);
          if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
          if (onReveal) {
            revealTimerRef.current = setTimeout(() => {
              onReveal();
            }, 1000);
          }
        }}
      >
        <Eye size={17} aria-hidden="true" /> 🎬 Reveal Story Scene (After Reading)
      </button>
    );
  }

  return (
    <div className="story-scene-wrap">
      <div key={`${lessonNumber}-${playKey}`} className="story-svg-frame">
        {renderSceneSvg(lessonNumber)}
      </div>

      <div className="pill-row">
        <button
          type="button"
          className="secondary-btn small-pill"
          onClick={() => setPlayKey((k) => k + 1)}
        >
          <RotateCcw size={14} aria-hidden="true" /> Replay Scene
        </button>
        <button
          type="button"
          className="secondary-btn small-pill"
          onClick={() => setRevealed(false)}
        >
          <EyeOff size={14} aria-hidden="true" /> Hide
        </button>
      </div>
    </div>
  );
}
