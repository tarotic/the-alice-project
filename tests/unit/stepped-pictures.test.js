import test from 'node:test'
import assert from 'node:assert/strict'
import { PICTURES } from '../../src/tools/complex/pictures.js'
import { createLetterGame, inkEvent, clearInk, goNext, isLetterDone, stepCount } from '../../src/tools/letters/game.js'
import { SEQUENCE_MODE } from '../../src/tools/letters/modes.js'

let pid = 0
// Trace one stroke with a fresh pointer: down on its first point, move along it, then up.
function trace(state, stroke) {
  const id = ++pid
  let s = inkEvent(state, { type: 'down', pointerId: id, point: stroke[0] }, PICTURES)
  for (const p of stroke.slice(1)) s = inkEvent(s, { type: 'move', pointerId: id, point: p }, PICTURES)
  return inkEvent(s, { type: 'up', pointerId: id }, PICTURES)
}
const fresh = (index = 0) => ({ ...createLetterGame(SEQUENCE_MODE, { stepped: true }), index })

test('every picture is finished by tracing its strokes one by one, in order', () => {
  PICTURES.forEach((pic, index) => {
    let s = fresh(index)
    assert.equal(stepCount(s, PICTURES), pic.strokes.length)
    pic.strokes.forEach((stroke, i) => {
      assert.equal(s.step, i, pic.id)
      assert.equal(isLetterDone(s), false, pic.id)
      s = trace(s, stroke)
    })
    assert.equal(s.step, pic.strokes.length, pic.id)
    assert.equal(isLetterDone(s), true, pic.id)
  })
})

test('tracing a later stroke first does not move the step on', () => {
  for (const [index, pic] of PICTURES.entries()) {
    const s = trace(fresh(index), pic.strokes[pic.strokes.length - 1])
    assert.equal(s.step, 0, pic.id)
    assert.equal(isLetterDone(s), false, pic.id)
  }
})

test('a step can take several strokes, and its ink keeps counting until it is covered', () => {
  const pic = PICTURES[0]
  const body = pic.strokes[0]
  const half = Math.floor(body.length / 2)
  let s = trace(fresh(), body.slice(0, half))
  assert.equal(s.step, 0)
  s = trace(s, body.slice(half - 1))
  assert.equal(s.step, 1)
})

test('Clear, Next and the plain tools start again from step one; unstepped tools are unchanged', () => {
  let s = trace(fresh(), PICTURES[0].strokes[0])
  assert.equal(s.step, 1)
  assert.equal(clearInk(s).step, 0)
  assert.equal(goNext(s, PICTURES).step, 0)
  assert.equal(createLetterGame().stepped, false)
})
