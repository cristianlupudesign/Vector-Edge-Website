/**
 * House style rules shared by `npm run lint` (scripts/check-style.mjs)
 * and the weekly automation (automation/lib.mjs), so a draft that fails
 * here never reaches a pull request.
 */

// Phrases banned in automation/style-guide.md. Matched case-insensitively on word boundaries.
export const BANNED = [
  "in today's fast-paced world",
  "whether you're a seasoned driver",
  'game-changer',
  'game changer',
  'navigate the complexities',
  'navigate',
  'navigating',
  'unlock',
  'unlocks',
  'elevate',
  'elevates',
  'dive in',
  'deep dive',
  'delve',
  'seamless',
  'seamlessly',
  'leverage',
  'empower',
  'landscape',
  'realm',
  'robust',
  'cutting-edge',
  'look no further',
  "it's important to note",
  'in conclusion',
  'furthermore',
  'moreover',
  'plethora',
  'myriad',
  'boasts',
  'a testament to',
  'hustle',
];

// American spelling → British. "license" is correct as a verb in British English
// ("TfL won't license the car"), so only the noun phrases are flagged.
export const SPELLING = {
  'a license': 'a licence',
  'the license': 'the licence',
  'your license': 'your licence',
  'pco license': 'PCO licence',
  'private hire license': 'private hire licence',
  'driving license': 'driving licence',
  'license fee': 'licence fee',
  'license number': 'licence number',
  'license holder': 'licence holder',
  'licenses are': 'licences are',
  tire: 'tyre',
  tires: 'tyres',
  color: 'colour',
  colors: 'colours',
  colored: 'coloured',
  curb: 'kerb',
  curbs: 'kerbs',
  center: 'centre',
  centers: 'centres',
  favorite: 'favourite',
  favorites: 'favourites',
  neighborhood: 'neighbourhood',
  neighborhoods: 'neighbourhoods',
  behavior: 'behaviour',
  labor: 'labour',
  honor: 'honour',
  defense: 'defence',
  offense: 'offence',
  canceled: 'cancelled',
  canceling: 'cancelling',
  traveled: 'travelled',
  traveling: 'travelling',
  fulfill: 'fulfil',
  aluminum: 'aluminium',
  gray: 'grey',
  'parking lot': 'car park',
  'gas station': 'petrol station',
  'zip code': 'postcode',
  'cell phone': 'mobile',
  'license plate': 'number plate',
  'driver’s license': 'driving licence',
  "driver's license": 'driving licence',
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (phrase) => new RegExp(`(?<![\\w-])${esc(phrase).replace(/'/g, "['’]")}(?![\\w-])`, 'gi');

const bannedRes = BANNED.map((p) => [p, wordRe(p)]);
const spellingRes = Object.entries(SPELLING).map(([us, uk]) => [us, uk, wordRe(us)]);

/** Remove things that are not prose: URLs, inline code, fenced code, HTML attributes. */
export function proseOnly(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/https?:\/\/[^\s)"'>\]]+/g, ' ')
    .replace(/\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?(?=[\s)"'\]])/gi, ' ');
}

/**
 * @param {string} text prose to check
 * @param {{ spelling?: boolean }} opts
 * @returns {{ rule: string, match: string, line: number, hint?: string }[]}
 */
export function findStyleProblems(text, { spelling = true } = {}) {
  const clean = proseOnly(text);
  const lineOf = (i) => clean.slice(0, i).split('\n').length;
  const out = [];
  for (const [phrase, re] of bannedRes) {
    for (const m of clean.matchAll(re)) out.push({ rule: 'banned', match: m[0], line: lineOf(m.index), hint: `"${phrase}" is banned` });
  }
  if (spelling) {
    for (const [, uk, re] of spellingRes) {
      for (const m of clean.matchAll(re)) out.push({ rule: 'spelling', match: m[0], line: lineOf(m.index), hint: `use "${uk}"` });
    }
  }
  // Exclamation marks: style guide allows one per guide at most.
  const bangs = [...clean.matchAll(/[A-Za-z0-9)]!(?=\s|$)/g)];
  if (bangs.length > 1) out.push({ rule: 'exclamation', match: '!', line: lineOf(bangs[1].index), hint: `${bangs.length} exclamation marks (max 1)` });
  return out;
}
