// Number helpers shared by the number games.
import { shuffle } from './random.js'

export const NUMBER_WORDS = Object.freeze(['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'])

export function numberWord(n) {
  return NUMBER_WORDS[n] ?? String(n)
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
