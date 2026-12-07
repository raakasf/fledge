export interface ExplorerCard {
  id: string;
  label: string;
  sublabel: string;
  emoji: string;
  spokenText: string;
  colorHex?: string;
  dots?: number;
}

export interface ExplorerCategory {
  id: string;
  title: string;
  emoji: string;
  cards: ExplorerCard[];
}

export const EXPLORER_CATEGORIES: ExplorerCategory[] = [
  {
    id: 'alphabet',
    title: 'Alphabet A–Z',
    emoji: '🔠',
    cards: [
      { id: 'exp-a', label: 'A a', sublabel: 'Apple', emoji: '🍎', spokenText: 'A is for Apple' },
      { id: 'exp-b', label: 'B b', sublabel: 'Ball', emoji: '⚽', spokenText: 'B is for Ball' },
      { id: 'exp-c', label: 'C c', sublabel: 'Cat', emoji: '🐱', spokenText: 'C is for Cat' },
      { id: 'exp-d', label: 'D d', sublabel: 'Dog', emoji: '🐶', spokenText: 'D is for Dog' },
      { id: 'exp-e', label: 'E e', sublabel: 'Elephant', emoji: '🐘', spokenText: 'E is for Elephant' },
      { id: 'exp-f', label: 'F f', sublabel: 'Fish', emoji: '🐟', spokenText: 'F is for Fish' },
      { id: 'exp-g', label: 'G g', sublabel: 'Grapes', emoji: '🍇', spokenText: 'G is for Grapes' },
      { id: 'exp-h', label: 'H h', sublabel: 'House', emoji: '🏠', spokenText: 'H is for House' },
      { id: 'exp-i', label: 'I i', sublabel: 'Igloo', emoji: '🧊', spokenText: 'I is for Igloo' },
      { id: 'exp-j', label: 'J j', sublabel: 'Juice', emoji: '🧃', spokenText: 'J is for Juice' },
      { id: 'exp-k', label: 'K k', sublabel: 'Kite', emoji: '🪁', spokenText: 'K is for Kite' },
      { id: 'exp-l', label: 'L l', sublabel: 'Lion', emoji: '🦁', spokenText: 'L is for Lion' },
      { id: 'exp-m', label: 'M m', sublabel: 'Moon', emoji: '🌙', spokenText: 'M is for Moon' },
      { id: 'exp-n', label: 'N n', sublabel: 'Nest', emoji: '🪺', spokenText: 'N is for Nest' },
      { id: 'exp-o', label: 'O o', sublabel: 'Orange', emoji: '🍊', spokenText: 'O is for Orange' },
      { id: 'exp-p', label: 'P p', sublabel: 'Penguin', emoji: '🐧', spokenText: 'P is for Penguin' },
      { id: 'exp-q', label: 'Q q', sublabel: 'Queen', emoji: '👑', spokenText: 'Q is for Queen' },
      { id: 'exp-r', label: 'R r', sublabel: 'Rainbow', emoji: '🌈', spokenText: 'R is for Rainbow' },
      { id: 'exp-s', label: 'S s', sublabel: 'Sun', emoji: '☀️', spokenText: 'S is for Sun' },
      { id: 'exp-t', label: 'T t', sublabel: 'Tree', emoji: '🌳', spokenText: 'T is for Tree' },
      { id: 'exp-u', label: 'U u', sublabel: 'Umbrella', emoji: '☂️', spokenText: 'U is for Umbrella' },
      { id: 'exp-v', label: 'V v', sublabel: 'Violin', emoji: '🎻', spokenText: 'V is for Violin' },
      { id: 'exp-w', label: 'W w', sublabel: 'Whale', emoji: '🐳', spokenText: 'W is for Whale' },
      { id: 'exp-x', label: 'X x', sublabel: 'Xylophone', emoji: '🎶', spokenText: 'X is for Xylophone' },
      { id: 'exp-y', label: 'Y y', sublabel: 'Yarn', emoji: '🧶', spokenText: 'Y is for Yarn' },
      { id: 'exp-z', label: 'Z z', sublabel: 'Zebra', emoji: '🦓', spokenText: 'Z is for Zebra' },
    ],
  },
  {
    id: 'numbers',
    title: 'Numbers 0–10',
    emoji: '🔢',
    cards: [
      { id: 'exp-0', label: '0', sublabel: 'Zero', emoji: '⭕', spokenText: 'Zero', dots: 0 },
      { id: 'exp-1', label: '1', sublabel: 'One', emoji: '🍓', spokenText: 'One', dots: 1 },
      { id: 'exp-2', label: '2', sublabel: 'Two', emoji: '🍒', spokenText: 'Two', dots: 2 },
      { id: 'exp-3', label: '3', sublabel: 'Three', emoji: '🐥', spokenText: 'Three', dots: 3 },
      { id: 'exp-4', label: '4', sublabel: 'Four', emoji: '🦋', spokenText: 'Four', dots: 4 },
      { id: 'exp-5', label: '5', sublabel: 'Five', emoji: '⭐', spokenText: 'Five', dots: 5 },
      { id: 'exp-6', label: '6', sublabel: 'Six', emoji: '🐝', spokenText: 'Six', dots: 6 },
      { id: 'exp-7', label: '7', sublabel: 'Seven', emoji: '🌈', spokenText: 'Seven', dots: 7 },
      { id: 'exp-8', label: '8', sublabel: 'Eight', emoji: '🐙', spokenText: 'Eight', dots: 8 },
      { id: 'exp-9', label: '9', sublabel: 'Nine', emoji: '🎈', spokenText: 'Nine', dots: 9 },
      { id: 'exp-10', label: '10', sublabel: 'Ten', emoji: '🚀', spokenText: 'Ten', dots: 10 },
    ],
  },
  {
    id: 'animals',
    title: 'Animals & Sounds',
    emoji: '🐾',
    cards: [
      { id: 'exp-dog', label: 'Dog', sublabel: 'Woof, woof!', emoji: '🐶', spokenText: 'Dog says woof woof!' },
      { id: 'exp-cat', label: 'Cat', sublabel: 'Meow!', emoji: '🐱', spokenText: 'Cat says meow!' },
      { id: 'exp-cow', label: 'Cow', sublabel: 'Moooo!', emoji: '🐄', spokenText: 'Cow says moo!' },
      { id: 'exp-duck', label: 'Duck', sublabel: 'Quack, quack!', emoji: '🦆', spokenText: 'Duck says quack quack!' },
      { id: 'exp-frog', label: 'Frog', sublabel: 'Ribbit, ribbit!', emoji: '🐸', spokenText: 'Frog says ribbit!' },
      { id: 'exp-sheep', label: 'Sheep', sublabel: 'Baaaa!', emoji: '🐑', spokenText: 'Sheep says baa!' },
      { id: 'exp-pig', label: 'Pig', sublabel: 'Oink, oink!', emoji: '🐷', spokenText: 'Pig says oink oink!' },
      { id: 'exp-owl', label: 'Owl', sublabel: 'Hoot, hoot!', emoji: '🦉', spokenText: 'Owl says hoot hoot!' },
    ],
  },
  {
    id: 'colors-shapes',
    title: 'Colors & Shapes',
    emoji: '🎨',
    cards: [
      { id: 'exp-red', label: 'Red', sublabel: 'Color', emoji: '🔴', spokenText: 'Red', colorHex: '#ef4444' },
      { id: 'exp-blue', label: 'Blue', sublabel: 'Color', emoji: '🔵', spokenText: 'Blue', colorHex: '#3b82f6' },
      { id: 'exp-yellow', label: 'Yellow', sublabel: 'Color', emoji: '🟡', spokenText: 'Yellow', colorHex: '#eab308' },
      { id: 'exp-green', label: 'Green', sublabel: 'Color', emoji: '🟢', spokenText: 'Green', colorHex: '#22c55e' },
      { id: 'exp-orange', label: 'Orange', sublabel: 'Color', emoji: '🟠', spokenText: 'Orange', colorHex: '#f97316' },
      { id: 'exp-purple', label: 'Purple', sublabel: 'Color', emoji: '🟣', spokenText: 'Purple', colorHex: '#a855f7' },
      { id: 'exp-circle', label: 'Circle', sublabel: 'Round shape', emoji: '⚪', spokenText: 'Circle' },
      { id: 'exp-square', label: 'Square', sublabel: '4 equal sides', emoji: '🟦', spokenText: 'Square' },
      { id: 'exp-triangle', label: 'Triangle', sublabel: '3 sides', emoji: '🔺', spokenText: 'Triangle' },
      { id: 'exp-star', label: 'Star', sublabel: '5 points', emoji: '⭐', spokenText: 'Star' },
    ],
  },
  {
    id: 'body',
    title: 'Body & World',
    emoji: '🌍',
    cards: [
      { id: 'exp-eyes', label: 'Eyes', sublabel: 'For seeing', emoji: '👀', spokenText: 'Eyes. We see with our eyes.' },
      { id: 'exp-ears', label: 'Ears', sublabel: 'For hearing', emoji: '👂', spokenText: 'Ears. We hear with our ears.' },
      { id: 'exp-nose', label: 'Nose', sublabel: 'For smelling', emoji: '👃', spokenText: 'Nose. We smell with our nose.' },
      { id: 'exp-hands', label: 'Hands', sublabel: 'For clapping', emoji: '👏', spokenText: 'Hands. We clap with our hands.' },
      { id: 'exp-feet', label: 'Feet', sublabel: 'For walking', emoji: '🦶', spokenText: 'Feet. We walk with our feet.' },
      { id: 'exp-earth', label: 'Earth', sublabel: 'Our planet', emoji: '🌍', spokenText: 'Earth is our home planet.' },
    ],
  },
];
