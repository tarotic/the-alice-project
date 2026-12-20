// Switch Sort: the rules, with no DOM. Cards are red or blue, and circles or squares. There are
// two bins: the left one is for red, or for circles; the right one for blue, or for squares.
// The rule says which: sort by colour or by shape. Switching rules mid-round is the skill:
// a red square goes left by colour but right by shape.
import { pick, shuffle } from '../../games/random.js'
import { ROUND_LENGTH } from '../../games/kit-constants.js'

export const COLOURS = Object.freeze(['red', 'blue'])
export const SHAPES = Object.freeze(['circle', 'square'])

// switchAt: the card numbers (from 0) where the rule changes. hidden: the bins show no hint,
// so she works the rule out from which bin lights up.
export const LEVELS = Object.freeze([
  { level: 1, start: 'colour', switchAt: [], hidden: false },
  { level: 2, start: 'shape', switchAt: [], hidden: false },
  { level: 3, start: 'colour', switchAt: [2], hidden: false },
  { level: 4, start: 'either', switchAt: [2, 4], hidden: false },
  { level: 5, start: 'either', switchAt: [], hidden: true },
])
export const MAX_LEVEL = LEVELS.length

const other = (rule) => (rule === 'colour' ? 'shape' : 'colour')

// The bin a card belongs in under a rule: 0 (left) or 1 (right).
export function binFor(card, rule) {
  if (rule === 'colour') return card.colour === 'red' ? 0 : 1
  return card.shape === 'circle' ? 0 : 1
}

// A "conflict" card goes to different bins under the two rules. These are the ones that test the switch.
export function isConflict(card) {
  return binFor(card, 'colour') !== binFor(card, 'shape')
}

const ALL_CARDS = COLOURS.flatMap((colour) => SHAPES.map((shape) => ({ colour, shape })))

// The cards of one round, each with the rule it is sorted by. The first card after a switch is
// always a conflict card, so the switch matters straight away.
export function makeRound(level, rng) {
  const spec = LEVELS[Math.min(Math.max(level, 1), MAX_LEVEL) - 1]
  let rule = spec.start === 'either' ? pick(rng, ['colour', 'shape']) : spec.start
  const cards = []
  let prev = null
  for (let i = 0; i < ROUND_LENGTH; i++) {
    const switched = spec.switchAt.includes(i)
    if (switched) rule = other(rule)
    const pool = ALL_CARDS.filter((c) => (switched ? isConflict(c) : true) && !(prev && c.colour === prev.colour && c.shape === prev.shape))
    const card = pick(rng, shuffle(rng, pool))
    cards.push({ ...card, rule, switched, hidden: spec.hidden })
    prev = card
  }
  return cards
}

export function sortCard(card, bin) {
  return binFor(card, card.rule) === bin
}
