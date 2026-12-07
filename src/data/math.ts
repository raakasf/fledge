export type MathGradeId = 'preschool' | 'k' | 'g1' | 'g2' | 'g3' | 'g4';

export interface MathQuestion {
  id: string;
  prompt: string;
  spokenPrompt: string;
  visualEmojis?: string[];
  addition?: {
    a: number;
    b: number;
    emojiA: string;
    emojiB: string;
    itemName: string;
  };
  subtraction?: {
    total: number;
    remove: number;
    emoji: string;
    itemName: string;
  };
  answer: string;
  choices: string[];
  hint: string;
}

export interface MathGradeMeta {
  id: MathGradeId;
  label: string;
  age: string;
  topics: string;
}

export const MATH_GRADES: MathGradeMeta[] = [
  { id: 'preschool', label: 'Preschool', age: '2–4 yo', topics: 'Counting 1–10' },
  { id: 'k', label: 'Kindergarten', age: '4–5 yo', topics: 'Add & Subtract within 10' },
  { id: 'g1', label: 'Grade 1', age: '6–7 yo', topics: 'Add & Subtract within 20' },
  { id: 'g2', label: 'Grade 2', age: '7–8 yo', topics: '2-Digit & Skip Counting' },
  { id: 'g3', label: 'Grade 3', age: '8–9 yo', topics: 'Multiply & Divide (to 10×10)' },
  { id: 'g4', label: 'Grade 4', age: '9–10 yo', topics: '12×12, Multi-digit & Fractions' },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeNumericChoices(correct: number, spread = 5, minVal = 0): string[] {
  const set = new Set<number>([correct]);
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const delta = randInt(-spread, spread);
    const candidate = correct + delta;
    if (candidate >= minVal && candidate !== correct) {
      set.add(candidate);
    }
  }
  while (set.size < 4) {
    set.add(correct + set.size);
  }
  return Array.from(set)
    .sort(() => Math.random() - 0.5)
    .map(String);
}

const SUBTRACT_ITEMS = [
  { emoji: '🎈', name: 'balloons' },
  { emoji: '⚽', name: 'balls' },
  { emoji: '🍪', name: 'cookies' },
  { emoji: '🧁', name: 'cupcakes' },
  { emoji: '🍓', name: 'strawberries' },
  { emoji: '⭐', name: 'stars' },
  { emoji: '🚗', name: 'cars' },
  { emoji: '🦋', name: 'butterflies' },
];

export function generateMathQuestion(grade: MathGradeId, index: number): MathQuestion {
  const id = `math-${grade}-${index}-${Math.random().toString(36).slice(2, 6)}`;

  if (grade === 'preschool') {
    const count = randInt(1, 10);
    const item = SUBTRACT_ITEMS[index % SUBTRACT_ITEMS.length];
    return {
      id,
      prompt: 'How many do you see?',
      spokenPrompt: 'How many do you see? Tap each one to count.',
      addition: { a: count, b: 0, emojiA: item.emoji, emojiB: item.emoji, itemName: item.name },
      answer: String(count),
      choices: makeNumericChoices(count, 3, 1),
      hint: `Tap each ${item.name} to color it and count from 1 to ${count}.`,
    };
  }

  if (grade === 'k') {
    const isAdd = Math.random() > 0.4;
    if (isAdd) {
      const a = randInt(1, 5);
      const b = randInt(1, 5);
      const ans = a + b;
      const itemA = SUBTRACT_ITEMS[randInt(0, SUBTRACT_ITEMS.length - 1)];
      const itemB = SUBTRACT_ITEMS[(SUBTRACT_ITEMS.indexOf(itemA) + 1) % SUBTRACT_ITEMS.length];
      return {
        id,
        prompt: `${a} + ${b} = ?`,
        spokenPrompt: `What is ${a} plus ${b}?`,
        addition: { a, b, emojiA: itemA.emoji, emojiB: itemB.emoji, itemName: 'items' },
        answer: String(ans),
        choices: makeNumericChoices(ans, 4, 1),
        hint: `Tap each one to color it and count all ${a} + ${b} together.`,
      };
    }
    const a = randInt(3, 10);
    const b = randInt(1, a - 1);
    const ans = a - b;
    const item = SUBTRACT_ITEMS[randInt(0, SUBTRACT_ITEMS.length - 1)];
    return {
      id,
      prompt: `${a} − ${b} = ?`,
      spokenPrompt: `You have ${a} ${item.name}. Take away ${b}. How many are left?`,
      subtraction: { total: a, remove: b, emoji: item.emoji, itemName: item.name },
      answer: String(ans),
      choices: makeNumericChoices(ans, 4, 0),
      hint: `Tap ${b} ${item.name} to pop them, then count how many are left.`,
    };
  }

  if (grade === 'g1') {
    const isAdd = Math.random() > 0.45;
    if (isAdd) {
      const a = randInt(4, 12);
      const b = randInt(3, 20 - a);
      const ans = a + b;
      const itemA = SUBTRACT_ITEMS[randInt(0, SUBTRACT_ITEMS.length - 1)];
      const itemB = SUBTRACT_ITEMS[(SUBTRACT_ITEMS.indexOf(itemA) + 2) % SUBTRACT_ITEMS.length];
      return {
        id,
        prompt: `${a} + ${b} = ?`,
        spokenPrompt: `What is ${a} plus ${b}?`,
        addition: { a, b, emojiA: itemA.emoji, emojiB: itemB.emoji, itemName: 'items' },
        answer: String(ans),
        choices: makeNumericChoices(ans, 5, 2),
        hint: `Tap each one to color it and count all ${a} + ${b} together.`,
      };
    }
    const a = randInt(10, 20);
    const b = randInt(2, 9);
    const ans = a - b;
    const item = SUBTRACT_ITEMS[randInt(0, SUBTRACT_ITEMS.length - 1)];
    return {
      id,
      prompt: `${a} − ${b} = ?`,
      spokenPrompt: `You have ${a} ${item.name}. Take away ${b}. How many are left?`,
      subtraction: { total: a, remove: b, emoji: item.emoji, itemName: item.name },
      answer: String(ans),
      choices: makeNumericChoices(ans, 5, 0),
      hint: `Tap ${b} ${item.name} to pop them, then count how many are left.`,
    };
  }

  if (grade === 'g2') {
    const mode = index % 3;
    if (mode === 0) {
      const step = [2, 5, 10][randInt(0, 2)];
      const start = step * randInt(1, 5);
      const next = start + step * 3;
      return {
        id,
        prompt: `${start}, ${start + step}, ${start + step * 2}, ?`,
        spokenPrompt: `Skip count by ${step}s. What number comes next?`,
        answer: String(next),
        choices: makeNumericChoices(next, step * 2, 2),
        hint: `Add ${step} to ${start + step * 2}.`,
      };
    }
    const a = randInt(15, 55);
    const b = randInt(12, 39);
    const ans = a + b;
    return {
      id,
      prompt: `${a} + ${b} = ?`,
      spokenPrompt: `What is ${a} plus ${b}?`,
      answer: String(ans),
      choices: makeNumericChoices(ans, 10, 10),
      hint: `Add the tens first, then add the ones.`,
    };
  }

  if (grade === 'g3') {
    const isMul = Math.random() > 0.35;
    const a = randInt(2, 10);
    const b = randInt(2, 10);
    if (isMul) {
      const ans = a * b;
      return {
        id,
        prompt: `${a} × ${b} = ?`,
        spokenPrompt: `What is ${a} times ${b}?`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 8, 4),
        hint: `Think of ${a} groups of ${b}.`,
      };
    }
    const prod = a * b;
    return {
      id,
      prompt: `${prod} ÷ ${a} = ?`,
      spokenPrompt: `What is ${prod} divided by ${a}?`,
      answer: String(b),
      choices: makeNumericChoices(b, 4, 1),
      hint: `What number times ${a} equals ${prod}?`,
    };
  }

  // Grade 4: 12x12, multi-digit, or simple fractions
  const mode = index % 3;
  if (mode === 0) {
    const pairs: Array<{ prompt: string; answer: string; choices: string[]; hint: string }> = [
      {
        prompt: 'Which fraction is larger: 1/2 or 1/4?',
        answer: '1/2',
        choices: ['1/2', '1/4', 'They are equal', 'Cannot tell'],
        hint: 'Cutting a pizza into 2 slices makes bigger slices than 4.',
      },
      {
        prompt: 'What is 1/2 of 24?',
        answer: '12',
        choices: ['12', '8', '6', '14'],
        hint: 'Divide 24 into 2 equal parts.',
      },
      {
        prompt: 'What is 3/4 + 1/4?',
        answer: '1',
        choices: ['1', '4/8', '2/4', '3/8'],
        hint: '3 fourths plus 1 fourth equals 4 fourths, which is 1 whole.',
      },
    ];
    const picked = pairs[randInt(0, pairs.length - 1)];
    return {
      id,
      prompt: picked.prompt,
      spokenPrompt: picked.prompt,
      answer: picked.answer,
      choices: [...picked.choices].sort(() => Math.random() - 0.5),
      hint: picked.hint,
    };
  }

  if (mode === 1) {
    const a = randInt(6, 12);
    const b = randInt(6, 12);
    const ans = a * b;
    return {
      id,
      prompt: `${a} × ${b} = ?`,
      spokenPrompt: `What is ${a} times ${b}?`,
      answer: String(ans),
      choices: makeNumericChoices(ans, 12, 12),
      hint: `Break ${b} into 10 + ${b - 10} if ${b} > 10.`,
    };
  }

  const a = randInt(120, 450);
  const b = randInt(110, 350);
  const ans = a + b;
  return {
    id,
    prompt: `${a} + ${b} = ?`,
    spokenPrompt: `What is ${a} plus ${b}?`,
    answer: String(ans),
    choices: makeNumericChoices(ans, 25, 100),
    hint: `Add hundreds, then tens, then ones.`,
  };
}
