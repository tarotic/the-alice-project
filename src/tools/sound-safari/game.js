// Sound Safari: the rules, with no DOM. The voice says a sound; the child taps the picture that
// starts (or, later, ends) with it. Every other picture starts (or ends) with a different sound.
import { START_WORDS, END_WORDS } from './words.js'
import { pick, shuffle } from '../../games/random.js'

export const LEVELS = Object.freeze([
  { level: 1, where: 'first', pictures: 2 },
  { level: 2, where: 'first', pictures: 3 },
  { level: 3, where: 'first', pictures: 4 },
  { level: 4, where: 'last', pictures: 3 },
  { level: 5, where: 'last', pictures: 4 },
])
export const MAX_LEVEL = LEVELS.length

// Picks `count` words whose sounds all differ from each other and from `sound`.
function distinctOthers(rng, bank, key, sound, count) {
  const out = []
  const used = new Set([sound])
  for (const w of shuffle(rng, bank)) {
    if (out.length === count) break
    if (used.has(w[key])) continue
    used.add(w[key])
    out.push(w)
  }
  return out
}

export function makeItem(level, rng, avoid = null) {
  const spec = LEVELS[Math.min(Math.max(level, 1), MAX_LEVEL) - 1]
  const bank = spec.where === 'first' ? START_WORDS : END_WORDS
  const key = spec.where
  const target = pick(rng, bank.filter((w) => w.word !== avoid))
  const others = distinctOthers(rng, bank, key, target[key], spec.pictures - 1)
  return {
    where: spec.where,
    sound: target[key],
    letter: target.letter,
    target: target.word,
    pictures: shuffle(rng, [target, ...others]).map(({ word, picture }) => ({ word, picture })),
    wrongTaps: 0,
  }
}

export function answer(item, word) {
  if (word === item.target) return { item, right: true }
  return { item: { ...item, wrongTaps: item.wrongTaps + 1 }, right: false }
}
