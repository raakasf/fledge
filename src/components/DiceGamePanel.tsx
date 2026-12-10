import { Dices, HelpCircle, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EXPLORER_CATEGORIES } from '../data/explorers';
import { AFFIX_WORDS, BLENDING_WORDS } from '../data/phonics';
import { SIGHT_WORDS } from '../data/sightWords';
import { playCelebrate, playSuccess, playTap } from '../utils/sfx';
import { speakPhoneme, speakText, type SpeakOptions } from '../utils/speech';
import { CardFireworks } from './CardFireworks';

export type GameAgeGroup = 'ages-2-4' | 'ages-4-6' | 'ages-6-8' | 'grades-3-4';

interface Props {
  group: GameAgeGroup;
  audioOptions: SpeakOptions;
  sfxMuted: boolean;
  onEarnStar: (itemId: string) => void;
}

interface DieFace {
  id: string;
  main: string;
  emoji?: string;
  prompt: string;
  hint: string;
  speakMode: 'phoneme' | 'word' | 'text';
  speakValue: string;
}

const ALPHABET_HINTS: Record<string, { word: string; emoji: string }> = {
  A: { word: 'Apple', emoji: '🍎' },
  B: { word: 'Ball', emoji: '⚽' },
  C: { word: 'Cat', emoji: '🐱' },
  D: { word: 'Dog', emoji: '🐶' },
  E: { word: 'Elephant', emoji: '🐘' },
  F: { word: 'Fish', emoji: '🐟' },
  G: { word: 'Grapes', emoji: '🍇' },
  H: { word: 'Hat', emoji: '👒' },
  I: { word: 'Igloo', emoji: '🧊' },
  J: { word: 'Jump', emoji: '🦘' },
  K: { word: 'Kite', emoji: '🪁' },
  L: { word: 'Lion', emoji: '🦁' },
  M: { word: 'Moon', emoji: '🌙' },
  N: { word: 'Nest', emoji: '🪺' },
  O: { word: 'Octopus', emoji: '🐙' },
  P: { word: 'Penguin', emoji: '🐧' },
  Q: { word: 'Queen', emoji: '👑' },
  R: { word: 'Rainbow', emoji: '🌈' },
  S: { word: 'Sun', emoji: '☀️' },
  T: { word: 'Turtle', emoji: '🐢' },
  U: { word: 'Umbrella', emoji: '☂️' },
  V: { word: 'Violin', emoji: '🎻' },
  W: { word: 'Whale', emoji: '🐳' },
  X: { word: 'Xylophone', emoji: '🎶' },
  Y: { word: 'Yarn', emoji: '🧶' },
  Z: { word: 'Zebra', emoji: '🦓' },
};

const K_G2_WORDS = SIGHT_WORDS.filter((w) =>
  ['dolch-prek', 'dolch-k', 'dolch-g1', 'dolch-g2', 'fry-1', 'fry-2'].includes(w.level)
);
const G3_G4_WORDS = SIGHT_WORDS.filter((w) =>
  ['dolch-g3', 'fry-4', 'fry-5', 'fry-6', 'fry-7', 'fry-8'].includes(w.level)
);

function pickRandomFace(group: GameAgeGroup): DieFace {
  if (group === 'ages-2-4') {
    const pool = [...EXPLORER_CATEGORIES[2].cards, ...EXPLORER_CATEGORIES[3].cards];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
      id: `game-${picked.id}`,
      main: picked.label,
      emoji: picked.emoji,
      prompt: 'What is this? Can you make its sound?',
      hint: picked.spokenText,
      speakMode: 'text',
      speakValue: picked.spokenText,
    };
  }

  if (group === 'ages-4-6') {
    const letters = Object.keys(ALPHABET_HINTS);
    const letter = letters[Math.floor(Math.random() * letters.length)];
    const info = ALPHABET_HINTS[letter];
    const lower = letter.toLowerCase();
    return {
      id: `game-alpha-${letter}`,
      main: `${letter} ${lower}`,
      prompt: `Say a word that starts with "${letter}"!`,
      hint: `Idea: ${info.emoji} ${info.word}`,
      speakMode: 'phoneme',
      speakValue: lower === 'q' ? 'qu' : lower,
    };
  }

  if (group === 'ages-6-8') {
    const useBlend = Math.random() > 0.65;
    if (useBlend) {
      const picked = BLENDING_WORDS[Math.floor(Math.random() * BLENDING_WORDS.length)];
      return {
        id: `game-${picked.id}`,
        main: picked.word,
        emoji: picked.emoji,
        prompt: `Use "${picked.word}" in a sentence!`,
        hint: `Example: "${picked.sentence}"`,
        speakMode: 'word',
        speakValue: picked.word,
      };
    }
    const picked = K_G2_WORDS[Math.floor(Math.random() * K_G2_WORDS.length)];
    return {
      id: `game-${picked.id}`,
      main: picked.word,
      prompt: `Use "${picked.word}" in a sentence!`,
      hint: `Example: "${picked.sentence}"`,
      speakMode: 'word',
      speakValue: picked.word,
    };
  }

  // Grades 3-4
  const useAffix = Math.random() > 0.55;
  if (useAffix) {
    const picked = AFFIX_WORDS[Math.floor(Math.random() * AFFIX_WORDS.length)];
    return {
      id: `game-${picked.id}`,
      main: picked.word,
      prompt: `Use "${picked.word}" in a sentence (or tell what it means)!`,
      hint: `Meaning: "${picked.meaning}" (${picked.base} + ${picked.affix})`,
      speakMode: 'word',
      speakValue: picked.word,
    };
  }
  const picked = G3_G4_WORDS[Math.floor(Math.random() * G3_G4_WORDS.length)];
  return {
    id: `game-${picked.id}`,
    main: picked.word,
    prompt: `Use "${picked.word}" in a creative sentence!`,
    hint: `Example: "${picked.sentence}"`,
    speakMode: 'word',
    speakValue: picked.word,
  };
}

export function DiceGamePanel({ group, audioOptions, sfxMuted, onEarnStar }: Props) {
  const [face, setFace] = useState<DieFace>(() => pickRandomFace(group));
  const [rolling, setRolling] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const rollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
      if (rollTimeoutRef.current) clearTimeout(rollTimeoutRef.current);
    };
  }, []);

  const speakFace = (target: DieFace) => {
    if (target.speakMode === 'phoneme') {
      speakPhoneme(target.speakValue, audioOptions);
    } else {
      speakText(target.speakValue, audioOptions);
    }
  };

  const triggerRoll = () => {
    if (rolling) return;
    playTap(sfxMuted);
    setRolling(true);
    setShowHint(false);
    setCelebrated(false);

    rollIntervalRef.current = setInterval(() => {
      setFace(pickRandomFace(group));
    }, 90);

    rollTimeoutRef.current = setTimeout(() => {
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
      const finalFace = pickRandomFace(group);
      setFace(finalFace);
      setRolling(false);
      speakFace(finalFace);
    }, 680);
  };

  const handleSuccess = () => {
    playCelebrate(sfxMuted);
    setCelebrated(true);
    onEarnStar(face.id);
    playSuccess(sfxMuted);
  };

  return (
    <div className={`dice-stage ${celebrated ? 'is-celebrating' : ''}`}>
      <CardFireworks active={celebrated} />
      <button
        type="button"
        className={`game-die ${rolling ? 'is-rolling' : ''}`}
        onClick={triggerRoll}
        aria-label={`Roll the die. Current: ${face.main}`}
      >
        <span className="die-corner" aria-hidden="true">
          🎲
        </span>
        {face.emoji && (
          <span className="die-emoji" aria-hidden="true">
            {face.emoji}
          </span>
        )}
        <span className="die-main reading-font">{face.main}</span>
        <span className="tap-hint">
          <Dices size={18} aria-hidden="true" /> {rolling ? 'Rolling...' : 'Tap die to roll!'}
        </span>
      </button>

      <p className="game-prompt">{face.prompt}</p>

      <div className="sight-actions">
        <button
          type="button"
          className="secondary-btn"
          onClick={() => speakFace(face)}
          disabled={rolling}
        >
          <Volume2 size={18} aria-hidden="true" /> Hear Again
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
          className={`primary-action-btn ${celebrated ? 'is-done' : ''}`}
          onClick={handleSuccess}
          disabled={rolling}
        >
          <Sparkles size={18} aria-hidden="true" />{' '}
          {celebrated ? 'Awesome! Roll Again' : 'We Did It! (+1 ⭐)'}
        </button>
      </div>

      {showHint && <p className="sentence-reveal">{face.hint}</p>}
    </div>
  );
}
