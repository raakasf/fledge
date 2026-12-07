import type { StageId } from '../utils/progress';

export interface StageMeta {
  id: StageId;
  title: string;
  ageRange: string;
  subtitle: string;
  emoji: string;
  accent: string;
  softBg: string;
}

export const STAGES: StageMeta[] = [
  {
    id: 'explorers',
    title: 'Little Explorers',
    ageRange: 'Ages 2–4',
    subtitle: 'ABCs, 123s, colors, shapes & animals',
    emoji: '🌱',
    accent: '#0d9488',
    softBg: '#ccfbf1',
  },
  {
    id: 'phonics',
    title: 'Phonics & Blending',
    ageRange: 'Ages 4–6',
    subtitle: 'Letter sounds, tap-to-blend words & digraphs',
    emoji: '🔤',
    accent: '#d97706',
    softBg: '#fef3c7',
  },
  {
    id: 'sight-words',
    title: 'Sight Words',
    ageRange: 'Ages 5–7 (K–G2)',
    subtitle: 'High-frequency reading cards & listening quiz',
    emoji: '📖',
    accent: '#2563eb',
    softBg: '#dbeafe',
  },
  {
    id: 'math',
    title: 'Math Journey',
    ageRange: 'Ages 3–Grade 4',
    subtitle: 'Counting, +/- , ×/÷ & fractions',
    emoji: '🧮',
    accent: '#7c3aed',
    softBg: '#ede9fe',
  },
];
