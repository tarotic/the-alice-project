// Sound Train: the rules, with no DOM. A picture word sits over a train with one car per letter.
// Some cars already hold their letter; the child taps letter tiles to fill the empty ones, in order.
import { THREE_LETTER_WORDS, FOUR_LETTER_WORDS } from './words.js'
import { pick, sample, shuffle } from '../../games/random.js'

// Which cars start empty, and how many extra (wrong) tiles there are, for each level.
export const LEVELS = Object.freeze([
  { level: 1, words: 3, empty: 'first', extra: 1 }, // c _ _ ... "_at": pick the first letter from 2
  { level: 2, words: 3, empty: 'last', extra: 2 }, // "ca_": pick the last letter from 3
  { level: 3, words: 3, empty: 'middle', extra: 2 }, // "c_t": pick the vowel from 3
  { level: 4, words: 3, empty: 'all', extra: 1 }, // spell the whole word, one extra tile
  { level: 5, words: 4, empty: 'all', extra: 1 }, // four-letter words
])
export const MAX_LEVEL = LEVELS.length

const VOWELS = ['a', 'e', 'i', 'o', 'u']
const CONSONANTS = 'bcdfghjklmnprstvwz'.split('')

function emptySlots(len, empty) {
  if (empty === 'first') return [0]
  if (empty === 'last') return [len - 1]
  if (empty === 'middle') return [1]
  return Array.from({ length: len }, (_, i) => i)
}

// One item: a word, its cars, and the tiles to choose from. `avoid` is the previous word.
export function makeItem(level, rng, avoid = null) {
  const spec = LEVELS[Math.min(Math.max(level, 1), MAX_LEVEL) - 1]
  const bank = spec.words === 4 ? FOUR_LETTER_WORDS : THREE_LETTER_WORDS
  const choices = bank.filter((w) => w.word !== avoid)
  const { word, picture } = pick(rng, choices)
  const letters = word.split('')
  const empty = emptySlots(letters.length, spec.empty)
  const needed = empty.map((i) => letters[i])
  // Wrong tiles: a vowel for a vowel gap, a consonant otherwise, never a letter the word uses.
  const pool = spec.empty === 'middle' ? VOWELS : spec.empty === 'all' ? [...VOWELS, ...CONSONANTS] : CONSONANTS
  const extra = sample(rng, pool, spec.extra, letters)
  return {
    word,
    picture,
    cars: letters.map((letter, i) => ({ letter, filled: !empty.includes(i) })),
    tiles: shuffle(rng, [...needed, ...extra]),
    wrongTaps: 0,
  }
}

// The car the next tile goes to, or -1 when the word is complete.
export function nextCar(item) {
  return item.cars.findIndex((c) => !c.filled)
}

export function isComplete(item) {
  return nextCar(item) === -1
}

// A tap on a tile. Right letter: it fills the next empty car. Wrong letter: nothing moves and the
// item is no longer a first-try answer. Returns the new item and whether the tap was right.
export function tapTile(item, letter) {
  const at = nextCar(item)
  if (at === -1) return { item, right: false }
  if (item.cars[at].letter !== letter) return { item: { ...item, wrongTaps: item.wrongTaps + 1 }, right: false }
  const cars = item.cars.map((c, i) => (i === at ? { ...c, filled: true } : c))
  // A used tile leaves the row, so a word with a repeated letter still needs both copies.
  const tiles = item.tiles.slice()
  tiles.splice(tiles.indexOf(letter), 1)
  return { item: { ...item, cars, tiles }, right: true }
}
