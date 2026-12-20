// Add-It Basket: the rules, with no DOM. Two groups go into a basket; the child taps how many now.
// The levels follow how children learn to add: count them all, then count on from the first
// group (hidden under a lid with its number), then read a picture sum, then make 10.
import { pick } from '../../games/random.js'
import { choicesFor } from '../../games/numbers.js'

// mode 'all': both groups in view. 'on': the first group is under a lid showing its number.
// 'sum': "a + b = ?" with the things under each number. 'ten': a ten-frame with some filled;
// how many more make 10?
export const LEVELS = Object.freeze([
  { level: 1, mode: 'all', maxSum: 5 },
  { level: 2, mode: 'on', maxSum: 5 },
  { level: 3, mode: 'on', maxSum: 10 },
  { level: 4, mode: 'sum', maxSum: 10 },
  { level: 5, mode: 'ten', maxSum: 10 },
])
export const MAX_LEVEL = LEVELS.length

export const THINGS = Object.freeze(['🍎', '🍊', '🍓', '🥚', '🧁', '🍪'])

// Every pair (a, b) with a, b >= 1 and a + b <= maxSum. For counting on, the first group is the
// bigger one, which is the easier way to count on.
export function pairsFor(spec) {
  const out = []
  for (let a = 1; a < spec.maxSum; a++) {
    for (let b = 1; a + b <= spec.maxSum; b++) {
      if (spec.mode === 'on' && a < b) continue
      if (spec.mode === 'on' && a < 2) continue
      out.push([a, b])
    }
  }
  return out
}

export function makeItem(level, rng, avoid = null) {
  const spec = LEVELS[Math.min(Math.max(level, 1), MAX_LEVEL) - 1]
  const thing = pick(rng, THINGS)
  if (spec.mode === 'ten') {
    const options = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== avoid)
    const a = pick(rng, options)
    const answer = 10 - a
    return { mode: 'ten', a, b: answer, answer, key: a, thing, choices: choicesFor(answer, rng, 1, 9), wrongTaps: 0 }
  }
  const pairs = pairsFor(spec).filter(([a, b]) => `${a}+${b}` !== avoid)
  const [a, b] = pick(rng, pairs)
  const answer = a + b
  return { mode: spec.mode, a, b, answer, key: `${a}+${b}`, thing, choices: choicesFor(answer, rng, 2, spec.maxSum), wrongTaps: 0 }
}

export function answer(item, n) {
  if (n === item.answer) return { item, right: true }
  return { item: { ...item, wrongTaps: item.wrongTaps + 1 }, right: false }
}
