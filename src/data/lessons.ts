export interface LessonTopic {
  id: string;
  label: string;
  kind: 'sounds' | 'helpers' | 'words' | 'sentence';
  phonemeIds?: string[];
  helperWords?: Array<{ word: string; note: string }>;
  words?: Array<{ word: string; phonemes: string[]; emoji: string; isSilentE?: boolean }>;
  sentence?: string;
}

export interface ReadingLesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  topics: LessonTopic[];
}

export const READING_LESSONS: ReadingLesson[] = [
  {
    id: 'lesson-1',
    number: 1,
    title: 'Lesson 1',
    subtitle: 'First Sounds: m, s, a, t, d',
    topics: [
      { id: 'l1-t1', label: '🗣️ Sounds: m, s, a', kind: 'sounds', phonemeIds: ['m', 's', 'a'] },
      {
        id: 'l1-t1b',
        label: '🧩 Blend Sounds',
        kind: 'words',
        words: [
          { word: 'am', phonemes: ['a', 'm'], emoji: '🙋' },
          { word: 'as', phonemes: ['a', 's'], emoji: '⚖️' },
          { word: 'Sam', phonemes: ['s', 'a', 'm'], emoji: '🧒' },
        ],
      },
      { id: 'l1-t2', label: '🗣️ Sounds: t, d', kind: 'sounds', phonemeIds: ['t', 'd'] },
      {
        id: 'l1-t3',
        label: '🧩 Blend Sounds',
        kind: 'words',
        words: [
          { word: 'at', phonemes: ['a', 't'], emoji: '📍' },
          { word: 'sat', phonemes: ['s', 'a', 't'], emoji: '🪑' },
          { word: 'mat', phonemes: ['m', 'a', 't'], emoji: '🟫' },
          { word: 'sad', phonemes: ['s', 'a', 'd'], emoji: '😢' },
          { word: 'dad', phonemes: ['d', 'a', 'd'], emoji: '👨' },
          { word: 'mad', phonemes: ['m', 'a', 'd'], emoji: '😠' },
          { word: 'tad', phonemes: ['t', 'a', 'd'], emoji: '🤏' },
          { word: 'dam', phonemes: ['d', 'a', 'm'], emoji: '🦫' },
          { word: 'mast', phonemes: ['m', 'a', 's', 't'], emoji: '⛵' },
        ],
      },
      { id: 'l1-t4', label: '📖 Mini Read', kind: 'sentence', sentence: 'Dad sat.' },
    ],
  },
  {
    id: 'lesson-2',
    number: 2,
    title: 'Lesson 2',
    subtitle: 'Sounds: p, n, i, c',
    topics: [
      { id: 'l2-t1', label: '🗣️ Sounds: p, n', kind: 'sounds', phonemeIds: ['p', 'n'] },
      { id: 'l2-t2', label: '🗣️ Sounds: i, c', kind: 'sounds', phonemeIds: ['i', 'c'] },
      {
        id: 'l2-t3',
        label: '🧩 Blend Sounds',
        kind: 'words',
        words: [
          { word: 'pin', phonemes: ['p', 'i', 'n'], emoji: '📌' },
          { word: 'pan', phonemes: ['p', 'a', 'n'], emoji: '🍳' },
          { word: 'cat', phonemes: ['c', 'a', 't'], emoji: '🐱' },
          { word: 'nap', phonemes: ['n', 'a', 'p'], emoji: '😴' },
          { word: 'sit', phonemes: ['s', 'i', 't'], emoji: '🧘' },
        ],
      },
      { id: 'l2-t4', label: '📖 Mini Read', kind: 'sentence', sentence: 'Sam can sit. Cat can nap.' },
    ],
  },
  {
    id: 'lesson-3',
    number: 3,
    title: 'Lesson 3',
    subtitle: 'Sounds: o, r, e, b, h + Helper Words (I, a, the)',
    topics: [
      { id: 'l3-t1', label: '🗣️ Sounds: o, r, e', kind: 'sounds', phonemeIds: ['o', 'r', 'e'] },
      { id: 'l3-t2', label: '🗣️ Sounds: b, h', kind: 'sounds', phonemeIds: ['b', 'h'] },
      {
        id: 'l3-t3',
        label: '⭐ Helper Words: I, a, the',
        kind: 'helpers',
        helperWords: [
          { word: 'I', note: 'Says its letter name /ī/ — "I am happy!"' },
          { word: 'a', note: 'Said softly like "uh" before a word — "a red hat"' },
          { word: 'the', note: 'Story helper word — "the cat"' },
        ],
      },
      {
        id: 'l3-t4',
        label: '🧩 Blend Sounds',
        kind: 'words',
        words: [
          { word: 'hot', phonemes: ['h', 'o', 't'], emoji: '🔥' },
          { word: 'red', phonemes: ['r', 'e', 'd'], emoji: '🔴' },
          { word: 'bed', phonemes: ['b', 'e', 'd'], emoji: '🛏️' },
          { word: 'hat', phonemes: ['h', 'a', 't'], emoji: '👒' },
          { word: 'bat', phonemes: ['b', 'a', 't'], emoji: '🦇' },
        ],
      },
      {
        id: 'l3-t5',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence: 'I see a red hat. The cat sat on the bed.',
      },
    ],
  },
  {
    id: 'lesson-4',
    number: 4,
    title: 'Lesson 4',
    subtitle: 'Sounds: u, f, g, l, k, j',
    topics: [
      { id: 'l4-t1', label: '🗣️ Sounds: u, f, g', kind: 'sounds', phonemeIds: ['u', 'f', 'g'] },
      { id: 'l4-t2', label: '🗣️ Sounds: l, k, j', kind: 'sounds', phonemeIds: ['l', 'k', 'j'] },
      {
        id: 'l4-t3',
        label: '🧩 Blend Sounds',
        kind: 'words',
        words: [
          { word: 'sun', phonemes: ['s', 'u', 'n'], emoji: '☀️' },
          { word: 'fun', phonemes: ['f', 'u', 'n'], emoji: '🎉' },
          { word: 'bug', phonemes: ['b', 'u', 'g'], emoji: '🐞' },
          { word: 'leg', phonemes: ['l', 'e', 'g'], emoji: '🦵' },
          { word: 'kit', phonemes: ['k', 'i', 't'], emoji: '🧰' },
          { word: 'jam', phonemes: ['j', 'a', 'm'], emoji: '🍓' },
        ],
      },
      {
        id: 'l4-t3b',
        label: '🤡 Funny Words: to, of, is',
        kind: 'helpers',
        helperWords: [
          { word: 'to', note: 'Funny word! Sounds like "too", not "t-ah" — "go to bed"' },
          { word: 'of', note: 'Funny word! Sounds like "uv", not "off" — "a cup of jam"' },
          { word: 'is', note: 'Funny word! The "s" sounds like /z/ — "it is fun"' },
        ],
      },
      {
        id: 'l4-t4',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence: 'I see a bug in the sun. It is fun.',
      },
    ],
  },
  {
    id: 'lesson-5',
    number: 5,
    title: 'Lesson 5',
    subtitle: 'Sounds: v, w, x, y, z + sh, ch, th',
    topics: [
      { id: 'l5-t1', label: '🗣️ Letters: v–z', kind: 'sounds', phonemeIds: ['v', 'w', 'x', 'y', 'z'] },
      { id: 'l5-t2', label: '🗣️ Digraphs: sh, ch, th', kind: 'sounds', phonemeIds: ['sh', 'ch', 'th'] },
      {
        id: 'l5-t3',
        label: '🧩 Blend Sounds',
        kind: 'words',
        words: [
          { word: 'ship', phonemes: ['sh', 'i', 'p'], emoji: '🚢' },
          { word: 'chat', phonemes: ['ch', 'a', 't'], emoji: '💬' },
          { word: 'thin', phonemes: ['th', 'i', 'n'], emoji: '📏' },
          { word: 'box', phonemes: ['b', 'o', 'x'], emoji: '📦' },
          { word: 'fox', phonemes: ['f', 'o', 'x'], emoji: '🦊' },
          { word: 'zip', phonemes: ['z', 'i', 'p'], emoji: '🤐' },
        ],
      },
      {
        id: 'l5-t4',
        label: '✨ Punctuation: ?',
        kind: 'helpers',
        helperWords: [
          { word: '?', note: 'Question mark — voice goes up when asking ("Is it big?")' },
        ],
      },
      {
        id: 'l5-t5',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence: 'Is that a red fox? Can it fit in the box?',
      },
    ],
  },
  {
    id: 'lesson-6',
    number: 6,
    title: 'Lesson 6',
    subtitle: 'Blends & Digraphs: ck, ng, wh, qu',
    topics: [
      { id: 'l6-t1', label: '🗣️ Sounds: ck, ng, wh, qu', kind: 'sounds', phonemeIds: ['ck', 'ng', 'wh', 'qu'] },
      {
        id: 'l6-t2',
        label: '🧩 Blends',
        kind: 'words',
        words: [
          { word: 'clap', phonemes: ['c', 'l', 'a', 'p'], emoji: '👏' },
          { word: 'frog', phonemes: ['f', 'r', 'o', 'g'], emoji: '🐸' },
          { word: 'stop', phonemes: ['s', 't', 'o', 'p'], emoji: '🛑' },
          { word: 'duck', phonemes: ['d', 'u', 'ck'], emoji: '🦆' },
          { word: 'ring', phonemes: ['r', 'i', 'ng'], emoji: '💍' },
        ],
      },
      {
        id: 'l6-t3',
        label: '✨ Punctuation: !',
        kind: 'helpers',
        helperWords: [
          { word: '!', note: 'Exclamation mark — read with excitement ("Stop!")' },
        ],
      },
      {
        id: 'l6-t4',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence: 'Stop! Look at the green frog! Can it jump fast? Yes, it hopped into the pond.',
      },
    ],
  },
  {
    id: 'lesson-7',
    number: 7,
    title: 'Lesson 7',
    subtitle: 'Long Vowels & Silent E',
    topics: [
      { id: 'l7-t1', label: '🗣️ Long Vowels: ā, ī, ō, ū', kind: 'sounds', phonemeIds: ['a_e', 'i_e', 'o_e', 'u_e'] },
      {
        id: 'l7-t2',
        label: '🧩 Silent-E Words',
        kind: 'words',
        words: [
          { word: 'cake', phonemes: ['c', 'a_e', 'k'], emoji: '🍰', isSilentE: true },
          { word: 'bike', phonemes: ['b', 'i_e', 'k'], emoji: '🚲', isSilentE: true },
          { word: 'home', phonemes: ['h', 'o_e', 'm'], emoji: '🏠', isSilentE: true },
          { word: 'cube', phonemes: ['c', 'u_e', 'b'], emoji: '🧊', isSilentE: true },
        ],
      },
      {
        id: 'l7-t2b',
        label: '🤡 Funny Words: said, was, you',
        kind: 'helpers',
        helperWords: [
          { word: 'said', note: 'Funny word! Sounds like "sed", not "say-d" — "Dad said..."' },
          { word: 'was', note: 'Funny word! Sounds like "wuz", not "wass"' },
          { word: 'you', note: 'Funny word! Sounds like "yoo" — "Do you see?"' },
        ],
      },
      {
        id: 'l7-t3',
        label: '✨ Punctuation: ""',
        kind: 'helpers',
        helperWords: [
          { word: '""', note: 'Quotation marks — show when someone is speaking' },
        ],
      },
      {
        id: 'l7-t4',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence:
          'Dad smiled and said, "Grab your bike! Can we ride home and bake a big cake?" "Yes!" I shouted. We rode home fast.',
      },
    ],
  },
  {
    id: 'lesson-8',
    number: 8,
    title: 'Lesson 8',
    subtitle: 'Vowel Teams & Diphthongs',
    topics: [
      { id: 'l8-t1', label: '🗣️ Sounds: ē, oo, ow, oi', kind: 'sounds', phonemeIds: ['ee', 'oo', 'ow', 'oi'] },
      {
        id: 'l8-t2',
        label: '🧩 Team Words',
        kind: 'words',
        words: [
          { word: 'tree', phonemes: ['t', 'r', 'ee'], emoji: '🌳' },
          { word: 'moon', phonemes: ['m', 'oo', 'n'], emoji: '🌙' },
          { word: 'rain', phonemes: ['r', 'ai', 'n'], emoji: '🌧️' },
          { word: 'boat', phonemes: ['b', 'oa', 't'], emoji: '⛵' },
          { word: 'coin', phonemes: ['c', 'oi', 'n'], emoji: '🪙' },
        ],
      },
      {
        id: 'l8-t3',
        label: '✨ Punctuation: ,',
        kind: 'helpers',
        helperWords: [
          { word: ',', note: 'Comma — take a tiny breath pause while reading' },
        ],
      },
      {
        id: 'l8-t4',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence:
          'Look up at the night sky! I see the moon, a tall tree, and a bright star. Do you see the owl, the clouds, and the dark hills too? What a calm, pretty night!',
      },
    ],
  },
  {
    id: 'lesson-9',
    number: 9,
    title: 'Lesson 9',
    subtitle: 'R-Controlled Vowels',
    topics: [
      { id: 'l9-t1', label: '🗣️ Sounds: ar, er, ir, or', kind: 'sounds', phonemeIds: ['ar', 'er', 'ir', 'or'] },
      {
        id: 'l9-t2',
        label: '🧩 R-Words',
        kind: 'words',
        words: [
          { word: 'car', phonemes: ['c', 'ar'], emoji: '🚗' },
          { word: 'star', phonemes: ['s', 't', 'ar'], emoji: '⭐' },
          { word: 'bird', phonemes: ['b', 'ir', 'd'], emoji: '🐦' },
          { word: 'fork', phonemes: ['f', 'or', 'k'], emoji: '🍴' },
        ],
      },
      {
        id: 'l9-t3',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence:
          'A little blue bird sat near the red car under a bright star. "Tweet, tweet!" it sang in the cool night air. Did Dad hear the happy song? Yes, he smiled, waved, and listened to every note.',
      },
    ],
  },
  {
    id: 'lesson-10',
    number: 10,
    title: 'Lesson 10',
    subtitle: 'Read Together!',
    topics: [
      {
        id: 'l10-t1',
        label: '🧩 Challenge Words',
        kind: 'words',
        words: [
          { word: 'train', phonemes: ['t', 'r', 'ai', 'n'], emoji: '🚂' },
          { word: 'spoon', phonemes: ['s', 'p', 'oo', 'n'], emoji: '🥄' },
          { word: 'barn', phonemes: ['b', 'ar', 'n'], emoji: '🚜' },
          { word: 'game', phonemes: ['g', 'a_e', 'm'], emoji: '🎮', isSilentE: true },
        ],
      },
      {
        id: 'l10-t2',
        label: '📖 Story Time',
        kind: 'sentence',
        sentence:
          'The bright sun is up! I grabbed my bike, rode past the red barn, and waved to the cows. "Want to play a fun game?" asked Sam. "Yes, let us race to the big oak tree!" We laughed, cheered, and read our new book together.',
      },
    ],
  },
];
