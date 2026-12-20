// Quick Look: the rules, with no DOM. A few things flash up; the child taps how many she saw.
// Seeing a small number at a glance (without counting one by one) is the step before adding.
import { pick, shuffle, sample } from '../../games/random.js'

// layout: 'dice' (the usual dice spots on a 3 by 3 grid), 'scatter' (random spots on that grid)
// or 'frame' (a ten-frame: two rows of five, filled from the top left).
// showMs: how long the things stay up; 0 means they stay until she answers.
export const LEVELS = Object.freeze([
  { level: 1, min: 1, max: 3, layout: 'dice', showMs: 0 },
  { level: 2, min: 1, max: 4, layout: 'dice', showMs: 2000 },
  { level: 3, min: 1, max: 5, layout: 'scatter', showMs: 1500 },
  { level: 4, min: 3, max: 8, layout: 'frame', showMs: 2000 },
  { level: 5, min: 5, max: 10, layout: 'frame', showMs: 1500 },
])
export const MAX_LEVEL = LEVELS.length

// Dice spots on a 3 by 3 grid, cells numbered 0 to 8 from the top left.
export const DICE = Object.freeze({
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
})

export const THINGS = Object.freeze(['🍎', '⭐', '🐞', '🐟', '🌸', '🚀', '🍓', '🐥'])

export function cellsFor(layout, count, rng) {
  if (layout === 'dice') return DICE[count].slice()
  if (layout === 'scatter') return sample(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8], count).sort((a, b) => a - b)
  return Array.from({ length: count }, (_, i) => i) // ten-frame, in reading order
}

// Three choices: the answer and two other numbers close to it, smallest first.
export function choicesFor(answer, rng, lo = 1, hi = 10) {
  const near = []
  for (let d = 1; near.length < 6 && d < 10; d++) {
    if (answer - d >= lo) near.push(answer - d)
    if (answer + d <= hi) near.push(answer + d)
  }
  const others = shuffle(rng, near.slice(0, 4)).slice(0, 2)
  return [answer, ...others].sort((a, b) => a - b)
}

export function makeItem(level, rng, avoid = null) {
  const spec = LEVELS[Math.min(Math.max(level, 1), MAX_LEVEL) - 1]
  const counts = []
  for (let n = spec.min; n <= spec.max; n++) if (n !== avoid) counts.push(n)
  const count = pick(rng, counts)
  return {
    count,
    layout: spec.layout,
    showMs: spec.showMs,
    thing: pick(rng, THINGS),
    cells: cellsFor(spec.layout, count, rng),
    choices: choicesFor(count, rng, 1, Math.max(spec.max, 5)),
    wrongTaps: 0,
  }
}

export function answer(item, n) {
  if (n === item.count) return { item, right: true }
  return { item: { ...item, wrongTaps: item.wrongTaps + 1 }, right: false }
}
