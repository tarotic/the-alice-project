import test from 'node:test'
import assert from 'node:assert/strict'
import { drawGuide, pointAlong, START_COLOUR } from '../../src/tools/letters/views/guide.js'
import { GLYPHS } from '../../src/tools/letters/glyphs.js'
import { SHAPES } from '../../src/tools/shapes/shapes.js'
import { PICTURES } from '../../src/tools/complex/pictures.js'

// A canvas stand-in that records the start dots (arcs filled in the start colour).
function recorder() {
  const dots = []
  let pending = null
  const ctx = {
    save() {}, restore() {}, beginPath() { pending = null }, moveTo() {}, lineTo() {}, closePath() {}, stroke() {}, fillText() {},
    arc(x, y) { pending = { x, y } },
    fill() { if (pending && this.fillStyle === START_COLOUR) dots.push(pending) },
  }
  return { ctx, dots }
}

test('pointAlong walks the stroke and gives a unit direction', () => {
  const p = pointAlong([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }], 15)
  assert.deepEqual([p.x, p.y, p.dx, p.dy], [10, 5, 0, 1])
  assert.equal(pointAlong([{ x: 1, y: 1 }], 5), null)
})

test('every drawing gets one start dot per stroke, on the stroke start', () => {
  for (const item of [...GLYPHS, ...SHAPES, ...PICTURES]) {
    const { ctx, dots } = recorder()
    drawGuide(ctx, item, 100)
    assert.equal(dots.length, item.strokes.length, item.id)
    item.strokes.forEach((s, i) => assert.deepEqual(dots[i], { x: s[0].x, y: s[0].y }, item.id))
  }
})
