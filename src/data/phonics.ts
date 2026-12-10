export interface PhonemeEntry {
  id: string;
  grapheme: string;
  soundCue: string;
  exampleWord: string;
  emoji: string;
  category: 'Consonants' | 'Short Vowels' | 'Long Vowels' | 'Digraphs & Teams' | 'R-Controlled';
}

export interface BlendingWord {
  id: string;
  word: string;
  phonemes: string[];
  emoji: string;
  sentence: string;
  level: 'cvc' | 'blends' | 'digraphs' | 'silent-e' | 'vowel-teams' | 'r-controlled';
}

export interface AffixWord {
  id: string;
  word: string;
  base: string;
  affix: string;
  type: 'prefix' | 'suffix';
  meaning: string;
}

// 44 core English phonemes for both Phonics learning & Parent Voice Studio recording.
export const PHONEME_CATALOG: PhonemeEntry[] = [
  // Short Vowels
  { id: 'a', grapheme: 'a', soundCue: '/ă/ as in apple', exampleWord: 'apple', emoji: '🍎', category: 'Short Vowels' },
  { id: 'e', grapheme: 'e', soundCue: '/ĕ/ as in egg', exampleWord: 'egg', emoji: '🥚', category: 'Short Vowels' },
  { id: 'i', grapheme: 'i', soundCue: '/ĭ/ as in igloo', exampleWord: 'igloo', emoji: '🧊', category: 'Short Vowels' },
  { id: 'o', grapheme: 'o', soundCue: '/ŏ/ as in octopus', exampleWord: 'octopus', emoji: '🐙', category: 'Short Vowels' },
  { id: 'u', grapheme: 'u', soundCue: '/ŭ/ as in umbrella', exampleWord: 'umbrella', emoji: '☂️', category: 'Short Vowels' },

  // Consonants
  { id: 'b', grapheme: 'b', soundCue: '/b/ as in ball', exampleWord: 'ball', emoji: '⚽', category: 'Consonants' },
  { id: 'c', grapheme: 'c', soundCue: '/k/ as in cat', exampleWord: 'cat', emoji: '🐱', category: 'Consonants' },
  { id: 'd', grapheme: 'd', soundCue: '/d/ as in dog', exampleWord: 'dog', emoji: '🐶', category: 'Consonants' },
  { id: 'f', grapheme: 'f', soundCue: '/f/ as in fish', exampleWord: 'fish', emoji: '🐟', category: 'Consonants' },
  { id: 'g', grapheme: 'g', soundCue: '/g/ as in grapes', exampleWord: 'grapes', emoji: '🍇', category: 'Consonants' },
  { id: 'h', grapheme: 'h', soundCue: '/h/ as in hat', exampleWord: 'hat', emoji: '👒', category: 'Consonants' },
  { id: 'j', grapheme: 'j', soundCue: '/j/ as in jump', exampleWord: 'jump', emoji: '🦘', category: 'Consonants' },
  { id: 'k', grapheme: 'k', soundCue: '/k/ as in kite', exampleWord: 'kite', emoji: '🪁', category: 'Consonants' },
  { id: 'l', grapheme: 'l', soundCue: '/l/ as in lion', exampleWord: 'lion', emoji: '🦁', category: 'Consonants' },
  { id: 'm', grapheme: 'm', soundCue: '/m/ as in moon', exampleWord: 'moon', emoji: '🌙', category: 'Consonants' },
  { id: 'n', grapheme: 'n', soundCue: '/n/ as in nest', exampleWord: 'nest', emoji: '🪺', category: 'Consonants' },
  { id: 'p', grapheme: 'p', soundCue: '/p/ as in pig', exampleWord: 'pig', emoji: '🐷', category: 'Consonants' },
  { id: 'qu', grapheme: 'qu', soundCue: '/kw/ as in queen', exampleWord: 'queen', emoji: '👑', category: 'Consonants' },
  { id: 'r', grapheme: 'r', soundCue: '/r/ as in rainbow', exampleWord: 'rainbow', emoji: '🌈', category: 'Consonants' },
  { id: 's', grapheme: 's', soundCue: '/s/ as in sun', exampleWord: 'sun', emoji: '☀️', category: 'Consonants' },
  { id: 't', grapheme: 't', soundCue: '/t/ as in turtle', exampleWord: 'turtle', emoji: '🐢', category: 'Consonants' },
  { id: 'v', grapheme: 'v', soundCue: '/v/ as in violin', exampleWord: 'violin', emoji: '🎻', category: 'Consonants' },
  { id: 'w', grapheme: 'w', soundCue: '/w/ as in whale', exampleWord: 'whale', emoji: '🐳', category: 'Consonants' },
  { id: 'x', grapheme: 'x', soundCue: '/ks/ as in fox', exampleWord: 'fox', emoji: '🦊', category: 'Consonants' },
  { id: 'y', grapheme: 'y', soundCue: '/y/ as in yarn', exampleWord: 'yarn', emoji: '🧶', category: 'Consonants' },
  { id: 'z', grapheme: 'z', soundCue: '/z/ as in zebra', exampleWord: 'zebra', emoji: '🦓', category: 'Consonants' },

  // Long Vowels
  { id: 'a_e', grapheme: 'ā', soundCue: '/ā/ as in cake (a_e)', exampleWord: 'cake', emoji: '🍰', category: 'Long Vowels' },
  { id: 'ee', grapheme: 'ē', soundCue: '/ē/ as in tree (ee)', exampleWord: 'tree', emoji: '🌳', category: 'Long Vowels' },
  { id: 'i_e', grapheme: 'ī', soundCue: '/ī/ as in bike (i_e)', exampleWord: 'bike', emoji: '🚲', category: 'Long Vowels' },
  { id: 'o_e', grapheme: 'ō', soundCue: '/ō/ as in boat (o_e)', exampleWord: 'boat', emoji: '⛵', category: 'Long Vowels' },
  { id: 'u_e', grapheme: 'ū', soundCue: '/ū/ as in flute (u_e)', exampleWord: 'flute', emoji: '🎶', category: 'Long Vowels' },

  // Digraphs & Teams
  { id: 'sh', grapheme: 'sh', soundCue: '/sh/ as in ship', exampleWord: 'ship', emoji: '🚢', category: 'Digraphs & Teams' },
  { id: 'ch', grapheme: 'ch', soundCue: '/ch/ as in cheese', exampleWord: 'cheese', emoji: '🧀', category: 'Digraphs & Teams' },
  { id: 'th', grapheme: 'th', soundCue: '/th/ as in thumb', exampleWord: 'thumb', emoji: '👍', category: 'Digraphs & Teams' },
  { id: 'wh', grapheme: 'wh', soundCue: '/wh/ as in whale', exampleWord: 'whale', emoji: '🐳', category: 'Digraphs & Teams' },
  { id: 'ck', grapheme: 'ck', soundCue: '/k/ as in duck', exampleWord: 'duck', emoji: '🦆', category: 'Digraphs & Teams' },
  { id: 'ng', grapheme: 'ng', soundCue: '/ng/ as in ring', exampleWord: 'ring', emoji: '💍', category: 'Digraphs & Teams' },
  { id: 'oo', grapheme: 'oo', soundCue: '/oo/ as in moon', exampleWord: 'moon', emoji: '🌙', category: 'Digraphs & Teams' },
  { id: 'ow', grapheme: 'ow', soundCue: '/ow/ as in cow', exampleWord: 'cow', emoji: '🐄', category: 'Digraphs & Teams' },
  { id: 'oi', grapheme: 'oi', soundCue: '/oi/ as in coin', exampleWord: 'coin', emoji: '🪙', category: 'Digraphs & Teams' },

  // R-Controlled
  { id: 'ar', grapheme: 'ar', soundCue: '/ar/ as in car', exampleWord: 'car', emoji: '🚗', category: 'R-Controlled' },
  { id: 'er', grapheme: 'er', soundCue: '/er/ as in fern', exampleWord: 'fern', emoji: '🌿', category: 'R-Controlled' },
  { id: 'ir', grapheme: 'ir', soundCue: '/ir/ as in bird', exampleWord: 'bird', emoji: '🐦', category: 'R-Controlled' },
  { id: 'or', grapheme: 'or', soundCue: '/or/ as in fork', exampleWord: 'fork', emoji: '🍴', category: 'R-Controlled' },
];

type RawPhonicsItem = [string, string[], string, BlendingWord['level']];

const RAW_PHONICS_WORDS: RawPhonicsItem[] = [
  // CVC Words
  ['sat', ['s', 'a', 't'], '🪑', 'cvc'],
  ['mat', ['m', 'a', 't'], '🟫', 'cvc'],
  ['cat', ['c', 'a', 't'], '🐱', 'cvc'],
  ['hat', ['h', 'a', 't'], '👒', 'cvc'],
  ['bat', ['b', 'a', 't'], '🦇', 'cvc'],
  ['rat', ['r', 'a', 't'], '🐀', 'cvc'],
  ['pat', ['p', 'a', 't'], '👋', 'cvc'],
  ['man', ['m', 'a', 'n'], '👨', 'cvc'],
  ['pan', ['p', 'a', 'n'], '🍳', 'cvc'],
  ['fan', ['f', 'a', 'n'], '🪭', 'cvc'],
  ['can', ['c', 'a', 'n'], '🥫', 'cvc'],
  ['van', ['v', 'a', 'n'], '🚐', 'cvc'],
  ['map', ['m', 'a', 'p'], '🗺️', 'cvc'],
  ['cap', ['c', 'a', 'p'], '🧢', 'cvc'],
  ['tap', ['t', 'a', 'p'], '🚰', 'cvc'],
  ['nap', ['n', 'a', 'p'], '😴', 'cvc'],
  ['bag', ['b', 'a', 'g'], '🎒', 'cvc'],
  ['tag', ['t', 'a', 'g'], '🏷️', 'cvc'],
  ['jam', ['j', 'a', 'm'], '🍓', 'cvc'],
  ['ham', ['h', 'a', 'm'], '🍖', 'cvc'],
  ['bed', ['b', 'e', 'd'], '🛏️', 'cvc'],
  ['red', ['r', 'e', 'd'], '🔴', 'cvc'],
  ['fed', ['f', 'e', 'd'], '🍽️', 'cvc'],
  ['hen', ['h', 'e', 'n'], '🐔', 'cvc'],
  ['pen', ['p', 'e', 'n'], '🖊️', 'cvc'],
  ['ten', ['t', 'e', 'n'], '🔟', 'cvc'],
  ['men', ['m', 'e', 'n'], '👥', 'cvc'],
  ['net', ['n', 'e', 't'], '🥅', 'cvc'],
  ['pet', ['p', 'e', 't'], '🐾', 'cvc'],
  ['wet', ['w', 'e', 't'], '💧', 'cvc'],
  ['jet', ['j', 'e', 't'], '✈️', 'cvc'],
  ['leg', ['l', 'e', 'g'], '🦵', 'cvc'],
  ['peg', ['p', 'e', 'g'], '🪝', 'cvc'],
  ['web', ['w', 'e', 'b'], '🕸️', 'cvc'],
  ['pin', ['p', 'i', 'n'], '📌', 'cvc'],
  ['bin', ['b', 'i', 'n'], '🗑️', 'cvc'],
  ['win', ['w', 'i', 'n'], '🏆', 'cvc'],
  ['fin', ['f', 'i', 'n'], '🦈', 'cvc'],
  ['sit', ['s', 'i', 't'], '🧘', 'cvc'],
  ['hit', ['h', 'i', 't'], '⚾', 'cvc'],
  ['kit', ['k', 'i', 't'], '🧰', 'cvc'],
  ['pig', ['p', 'i', 'g'], '🐷', 'cvc'],
  ['big', ['b', 'i', 'g'], '🐘', 'cvc'],
  ['dig', ['d', 'i', 'g'], '⛏️', 'cvc'],
  ['wig', ['w', 'i', 'g'], '💇', 'cvc'],
  ['lip', ['l', 'i', 'p'], '👄', 'cvc'],
  ['zip', ['z', 'i', 'p'], '🤐', 'cvc'],
  ['dip', ['d', 'i', 'p'], '🥣', 'cvc'],
  ['six', ['s', 'i', 'x'], '6️⃣', 'cvc'],
  ['mix', ['m', 'i', 'x'], '🥣', 'cvc'],
  ['dog', ['d', 'o', 'g'], '🐶', 'cvc'],
  ['log', ['l', 'o', 'g'], '🪵', 'cvc'],
  ['fog', ['f', 'o', 'g'], '🌫️', 'cvc'],
  ['frog', ['f', 'r', 'o', 'g'], '🐸', 'blends'],
  ['pot', ['p', 'o', 't'], '🍲', 'cvc'],
  ['hot', ['h', 'o', 't'], '🔥', 'cvc'],
  ['dot', ['d', 'o', 't'], '⚫', 'cvc'],
  ['cot', ['c', 'o', 't'], '🛏️', 'cvc'],
  ['hop', ['h', 'o', 'p'], '🐇', 'cvc'],
  ['mop', ['m', 'o', 'p'], '🧹', 'cvc'],
  ['top', ['t', 'o', 'p'], '🔝', 'cvc'],
  ['box', ['b', 'o', 'x'], '📦', 'cvc'],
  ['fox', ['f', 'o', 'x'], '🦊', 'cvc'],
  ['sun', ['s', 'u', 'n'], '☀️', 'cvc'],
  ['run', ['r', 'u', 'n'], '🏃', 'cvc'],
  ['fun', ['f', 'u', 'n'], '🎉', 'cvc'],
  ['bun', ['b', 'u', 'n'], '🍔', 'cvc'],
  ['bug', ['b', 'u', 'g'], '🐞', 'cvc'],
  ['rug', ['r', 'u', 'g'], '🟫', 'cvc'],
  ['hug', ['h', 'u', 'g'], '🤗', 'cvc'],
  ['mug', ['m', 'u', 'g'], '☕', 'cvc'],
  ['cup', ['c', 'u', 'p'], '🥤', 'cvc'],
  ['pup', ['p', 'u', 'p'], '🐶', 'cvc'],
  ['bus', ['b', 'u', 's'], '🚌', 'cvc'],
  ['nut', ['n', 'u', 't'], '🥜', 'cvc'],
  ['cut', ['c', 'u', 't'], '✂️', 'cvc'],
  ['tub', ['t', 'u', 'b'], '🛁', 'cvc'],

  // Blends
  ['clap', ['c', 'l', 'a', 'p'], '👏', 'blends'],
  ['flag', ['f', 'l', 'a', 'g'], '🚩', 'blends'],
  ['sled', ['s', 'l', 'e', 'd'], '🛷', 'blends'],
  ['crab', ['c', 'r', 'a', 'b'], '🦀', 'blends'],
  ['drum', ['d', 'r', 'u', 'm'], '🥁', 'blends'],
  ['plum', ['p', 'l', 'u', 'm'], '🫐', 'blends'],
  ['stop', ['s', 't', 'o', 'p'], '🛑', 'blends'],
  ['star', ['s', 't', 'ar'], '⭐', 'r-controlled'],
  ['swim', ['s', 'w', 'i', 'm'], '🏊', 'blends'],
  ['twin', ['t', 'w', 'i', 'n'], '👯', 'blends'],
  ['snap', ['s', 'n', 'a', 'p'], '🫰', 'blends'],
  ['spin', ['s', 'p', 'i', 'n'], '🌀', 'blends'],
  ['spot', ['s', 'p', 'o', 't'], '🔦', 'blends'],
  ['drip', ['d', 'r', 'i', 'p'], '💧', 'blends'],
  ['grin', ['g', 'r', 'i', 'n'], '😁', 'blends'],
  ['trip', ['t', 'r', 'i', 'p'], '🧳', 'blends'],
  ['plug', ['p', 'l', 'u', 'g'], '🔌', 'blends'],
  ['skip', ['s', 'k', 'i', 'p'], '🏃', 'blends'],
  ['jump', ['j', 'u', 'm', 'p'], '🦘', 'blends'],
  ['lamp', ['l', 'a', 'm', 'p'], '💡', 'blends'],
  ['tent', ['t', 'e', 'n', 't'], '⛺', 'blends'],
  ['hand', ['h', 'a', 'n', 'd'], '✋', 'blends'],
  ['milk', ['m', 'i', 'l', 'k'], '🥛', 'blends'],
  ['nest', ['n', 'e', 's', 't'], '🪺', 'blends'],
  ['gift', ['g', 'i', 'f', 't'], '🎁', 'blends'],

  // Digraphs
  ['ship', ['sh', 'i', 'p'], '🚢', 'digraphs'],
  ['shop', ['sh', 'o', 'p'], '🛍️', 'digraphs'],
  ['fish', ['f', 'i', 'sh'], '🐟', 'digraphs'],
  ['dish', ['d', 'i', 'sh'], '🍽️', 'digraphs'],
  ['wish', ['w', 'i', 'sh'], '🌠', 'digraphs'],
  ['chat', ['ch', 'a', 't'], '💬', 'digraphs'],
  ['chin', ['ch', 'i', 'n'], '🤔', 'digraphs'],
  ['chip', ['ch', 'i', 'p'], '🍪', 'digraphs'],
  ['chop', ['ch', 'o', 'p'], '🪓', 'digraphs'],
  ['rich', ['r', 'i', 'ch'], '💎', 'digraphs'],
  ['thin', ['th', 'i', 'n'], '📏', 'digraphs'],
  ['this', ['th', 'i', 's'], '👇', 'digraphs'],
  ['that', ['th', 'a', 't'], '👉', 'digraphs'],
  ['bath', ['b', 'a', 'th'], '🛁', 'digraphs'],
  ['math', ['m', 'a', 'th'], '🧮', 'digraphs'],
  ['path', ['p', 'a', 'th'], '🛣️', 'digraphs'],
  ['duck', ['d', 'u', 'ck'], '🦆', 'digraphs'],
  ['sock', ['s', 'o', 'ck'], '🧦', 'digraphs'],
  ['lock', ['l', 'o', 'ck'], '🔒', 'digraphs'],
  ['rock', ['r', 'o', 'ck'], '🪨', 'digraphs'],
  ['ring', ['r', 'i', 'ng'], '💍', 'digraphs'],
  ['king', ['k', 'i', 'ng'], '👑', 'digraphs'],
  ['sing', ['s', 'i', 'ng'], '🎤', 'digraphs'],
  ['wing', ['w', 'i', 'ng'], '🪽', 'digraphs'],

  // Silent-E
  ['cake', ['c', 'a_e', 'k'], '🍰', 'silent-e'],
  ['make', ['m', 'a_e', 'k'], '🛠️', 'silent-e'],
  ['lake', ['l', 'a_e', 'k'], '🏞️', 'silent-e'],
  ['game', ['g', 'a_e', 'm'], '🎮', 'silent-e'],
  ['name', ['n', 'a_e', 'm'], '🏷️', 'silent-e'],
  ['bike', ['b', 'i_e', 'k'], '🚲', 'silent-e'],
  ['kite', ['k', 'i_e', 't'], '🪁', 'silent-e'],
  ['five', ['f', 'i_e', 'v'], '5️⃣', 'silent-e'],
  ['time', ['t', 'i_e', 'm'], '⏰', 'silent-e'],
  ['home', ['h', 'o_e', 'm'], '🏠', 'silent-e'],
  ['bone', ['b', 'o_e', 'n'], '🦴', 'silent-e'],
  ['nose', ['n', 'o_e', 's'], '👃', 'silent-e'],
  ['rose', ['r', 'o_e', 's'], '🌹', 'silent-e'],
  ['cube', ['c', 'u_e', 'b'], '🧊', 'silent-e'],
  ['tube', ['t', 'u_e', 'b'], '🧪', 'silent-e'],

  // Vowel Teams
  ['tree', ['t', 'r', 'ee'], '🌳', 'vowel-teams'],
  ['bee', ['b', 'ee'], '🐝', 'vowel-teams'],
  ['seed', ['s', 'ee', 'd'], '🌱', 'vowel-teams'],
  ['feet', ['f', 'ee', 't'], '🦶', 'vowel-teams'],
  ['moon', ['m', 'oo', 'n'], '🌙', 'vowel-teams'],
  ['spoon', ['s', 'p', 'oo', 'n'], '🥄', 'vowel-teams'],
  ['book', ['b', 'oo', 'k'], '📖', 'vowel-teams'],
  ['rain', ['r', 'ai', 'n'], '🌧️', 'vowel-teams'],
  ['train', ['t', 'r', 'ai', 'n'], '🚂', 'vowel-teams'],
  ['boat', ['b', 'oa', 't'], '⛵', 'vowel-teams'],
  ['coat', ['c', 'oa', 't'], '🧥', 'vowel-teams'],
  ['cow', ['c', 'ow'], '🐄', 'vowel-teams'],
  ['coin', ['c', 'oi', 'n'], '🪙', 'vowel-teams'],

  // R-Controlled
  ['car', ['c', 'ar'], '🚗', 'r-controlled'],
  ['jar', ['j', 'ar'], '🫙', 'r-controlled'],
  ['barn', ['b', 'ar', 'n'], '🚜', 'r-controlled'],
  ['park', ['p', 'ar', 'k'], '🏞️', 'r-controlled'],
  ['bird', ['b', 'ir', 'd'], '🐦', 'r-controlled'],
  ['girl', ['g', 'ir', 'l'], '👧', 'r-controlled'],
  ['fern', ['f', 'er', 'n'], '🌿', 'r-controlled'],
  ['fork', ['f', 'or', 'k'], '🍴', 'r-controlled'],
  ['corn', ['c', 'or', 'n'], '🌽', 'r-controlled'],
  ['horn', ['h', 'or', 'n'], '📯', 'r-controlled'],
];

export const BLENDING_WORDS: BlendingWord[] = RAW_PHONICS_WORDS.map(
  ([word, phonemes, emoji, level]) => ({
    id: `bl-${word}`,
    word,
    phonemes,
    emoji,
    sentence: `Let us read the word: ${word}.`,
    level,
  })
);

export const AFFIX_WORDS: AffixWord[] = [
  // Prefixes
  { id: 'af-unhappy', word: 'unhappy', base: 'happy', affix: 'un-', type: 'prefix', meaning: 'not happy' },
  { id: 'af-unlock', word: 'unlock', base: 'lock', affix: 'un-', type: 'prefix', meaning: 'open a lock' },
  { id: 'af-unsafe', word: 'unsafe', base: 'safe', affix: 'un-', type: 'prefix', meaning: 'not safe' },
  { id: 'af-unkind', word: 'unkind', base: 'kind', affix: 'un-', type: 'prefix', meaning: 'not kind' },
  { id: 'af-untie', word: 'untie', base: 'tie', affix: 'un-', type: 'prefix', meaning: 'undo a tie' },
  { id: 'af-reread', word: 'reread', base: 'read', affix: 're-', type: 'prefix', meaning: 'read again' },
  { id: 'af-replay', word: 'replay', base: 'play', affix: 're-', type: 'prefix', meaning: 'play again' },
  { id: 'af-rewrite', word: 'rewrite', base: 'write', affix: 're-', type: 'prefix', meaning: 'write again' },
  { id: 'af-rebuild', word: 'rebuild', base: 'build', affix: 're-', type: 'prefix', meaning: 'build again' },
  { id: 'af-preview', word: 'preview', base: 'view', affix: 'pre-', type: 'prefix', meaning: 'view before' },
  { id: 'af-preheat', word: 'preheat', base: 'heat', affix: 'pre-', type: 'prefix', meaning: 'heat before' },
  { id: 'af-preschool', word: 'preschool', base: 'school', affix: 'pre-', type: 'prefix', meaning: 'before school' },
  { id: 'af-disagree', word: 'disagree', base: 'agree', affix: 'dis-', type: 'prefix', meaning: 'not agree' },
  { id: 'af-dislike', word: 'dislike', base: 'like', affix: 'dis-', type: 'prefix', meaning: 'not like' },
  { id: 'af-misspell', word: 'misspell', base: 'spell', affix: 'mis-', type: 'prefix', meaning: 'spell wrongly' },
  { id: 'af-misplace', word: 'misplace', base: 'place', affix: 'mis-', type: 'prefix', meaning: 'put in wrong place' },

  // Suffixes
  { id: 'af-jumping', word: 'jumping', base: 'jump', affix: '-ing', type: 'suffix', meaning: 'happening now' },
  { id: 'af-playing', word: 'playing', base: 'play', affix: '-ing', type: 'suffix', meaning: 'happening now' },
  { id: 'af-reading', word: 'reading', base: 'read', affix: '-ing', type: 'suffix', meaning: 'happening now' },
  { id: 'af-jumped', word: 'jumped', base: 'jump', affix: '-ed', type: 'suffix', meaning: 'happened in the past' },
  { id: 'af-helped', word: 'helped', base: 'help', affix: '-ed', type: 'suffix', meaning: 'happened in the past' },
  { id: 'af-faster', word: 'faster', base: 'fast', affix: '-er', type: 'suffix', meaning: 'more fast' },
  { id: 'af-taller', word: 'taller', base: 'tall', affix: '-er', type: 'suffix', meaning: 'more tall' },
  { id: 'af-fastest', word: 'fastest', base: 'fast', affix: '-est', type: 'suffix', meaning: 'most fast' },
  { id: 'af-tallest', word: 'tallest', base: 'tall', affix: '-est', type: 'suffix', meaning: 'most tall' },
  { id: 'af-helpful', word: 'helpful', base: 'help', affix: '-ful', type: 'suffix', meaning: 'full of help' },
  { id: 'af-joyful', word: 'joyful', base: 'joy', affix: '-ful', type: 'suffix', meaning: 'full of joy' },
  { id: 'af-careful', word: 'careful', base: 'care', affix: '-ful', type: 'suffix', meaning: 'full of care' },
  { id: 'af-fearless', word: 'fearless', base: 'fear', affix: '-less', type: 'suffix', meaning: 'without fear' },
  { id: 'af-careless', word: 'careless', base: 'care', affix: '-less', type: 'suffix', meaning: 'without care' },
  { id: 'af-slowly', word: 'slowly', base: 'slow', affix: '-ly', type: 'suffix', meaning: 'in a slow way' },
  { id: 'af-kindly', word: 'kindly', base: 'kind', affix: '-ly', type: 'suffix', meaning: 'in a kind way' },
];
