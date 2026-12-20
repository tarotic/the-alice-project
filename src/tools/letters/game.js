import { GLYPHS } from './glyphs.js'
import { emptyInk, startStroke, extendStroke, endStroke, inkPoints } from './ink.js'
import { initialHold, parentHold } from './parent-hold.js'
import { coverage, strayRatio, isDone, TRACE_TOLERANCE } from './scoring.js'
import { SEQUENCE_MODE, startIndex, nextIndex } from './modes.js'

export function nextLetter(index, list) {
  if (list.length === 0) throw new Error('letter list is empty')
  return (index + 1) % list.length
}

// `stepped` turns a drawing into steps: one stroke at a time, in order. `step` is the stroke
// being traced now (it equals the stroke count once all are done), and `stepInkFrom` is the
// first ink stroke drawn for it, so each step is scored on its own ink against its own stroke.
export function createLetterGame(mode = SEQUENCE_MODE, { stepped = false } = {}) {
  return { index: 0, mode, ink: emptyInk(), done: false, hold: initialHold(), stepped, step: 0, stepInkFrom: 0 }
}

const freshDrawing = { ink: emptyInk(), done: false, hold: initialHold(), step: 0, stepInkFrom: 0 }

export function stepCount(state, glyphs = GLYPHS) {
  return currentGlyph(state, glyphs).strokes.length
}

// Ink for the current step only, scored against the current stroke only.
export function scoreStep(glyph, ink, step, stepInkFrom) {
  const own = { ...ink, strokes: ink.strokes.slice(stepInkFrom) }
  return scoreInk({ strokes: [glyph.strokes[step]] }, own)
}

// After a finished stroke: move on to the next step, or finish the drawing after the last one.
function advanceStep(state, ink, glyphs) {
  const glyph = currentGlyph(state, glyphs)
  if (state.done || state.step >= glyph.strokes.length) return { ...state, ink }
  if (ink.activePointerId !== null || !scoreStep(glyph, ink, state.step, state.stepInkFrom).done) return { ...state, ink }
  const step = state.step + 1
  return { ...state, ink, step, stepInkFrom: ink.strokes.length, done: step >= glyph.strokes.length }
}

export function currentGlyph(state, glyphs = GLYPHS) {
  return glyphs[state.index]
}

export function scoreInk(glyph, ink) {
  const pts = inkPoints(ink)
  const cov = coverage(glyph.strokes, pts, TRACE_TOLERANCE)
  const stray = strayRatio(glyph.strokes, pts, TRACE_TOLERANCE)
  return { coverage: cov, stray, done: isDone(cov, stray) }
}

export function inkEvent(state, event, glyphs = GLYPHS) {
  let ink = state.ink
  if (event.type === 'down') ink = startStroke(ink, event.pointerId, event.point, event.colour)
  else if (event.type === 'move') ink = extendStroke(ink, event.pointerId, event.point)
  else if (event.type === 'up' || event.type === 'cancel') ink = endStroke(ink, event.pointerId)
  if (ink === state.ink) return state
  // Rescoring costs O(ink points). Doing it on every move made a stroke O(n^2),
  // so moves only extend the ink; the score is checked on down, up and cancel.
  if (event.type === 'move') return { ...state, ink }
  if (state.stepped) return advanceStep(state, ink, glyphs)
  return { ...state, ink, done: state.done || scoreInk(currentGlyph(state, glyphs), ink).done }
}

export function parentEvent(state, event, now) {
  const hold = parentHold(state.hold, event, now)
  if (hold === state.hold) return state
  return { ...state, hold, done: state.done || hold.passed }
}

export function clearInk(state) {
  return { ...state, ...freshDrawing }
}

export function goNext(state, glyphs = GLYPHS, rng) {
  const index = state.mode ? nextIndex(state.index, state.mode, glyphs, rng) : nextLetter(state.index, glyphs)
  return { ...state, index, ...freshDrawing }
}

// Switch to another mode: start on its first glyph and clear the pad.
export function setMode(state, mode, glyphs = GLYPHS) {
  return { ...state, mode, index: startIndex(mode, glyphs), ...freshDrawing }
}

export function isLetterDone(state) {
  return state.done === true
}
