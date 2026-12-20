import test from 'node:test'
import assert from 'node:assert/strict'
import { drawGuide, pointAlong, startMarkers, START_COLOUR, MARKER_GAP } from '../../src/tools/letters/views/guide.js'
import { GLYPHS } from '../../src/tools/letters/glyphs.js'
import { SHAPES } from '../../src/tools/shapes/shapes.js'
import { PICTURES } from '../../src/tools/complex/pictures.js'

const ALL = [...GLYPHS, ...SHAPES, ...PICTURES]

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

const onStroke = (p, s) => s.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 2.5)

test('pointAlong walks the stroke and gives a unit direction', () => {
  assert.deepEqual(Object.values(pointAlong([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }], 15)), [10, 5, 0, 1])
  assert.equal(pointAlong([{ x: 1, y: 1 }], 5), null)
})

test('every drawing gets one start dot per stroke, on its stroke, and no two dots overlap', () => {
  for (const item of ALL) {
    const { ctx, dots } = recorder()
    drawGuide(ctx, item, 100)
    assert.equal(dots.length, item.strokes.length, item.id)
    item.strokes.forEach((s, i) => assert.ok(onStroke(dots[i], s), `${item.id} dot ${i + 1} is off its stroke`))
    for (let i = 0; i < dots.length; i++) for (let j = 0; j < i; j++) {
      assert.ok(Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y) >= MARKER_GAP - 0.01, `${item.id}: dots ${j + 1} and ${i + 1} overlap`)
    }
  }
})

test('a dot only moves off its stroke start when the start is taken', () => {
  for (const item of ALL) {
    const m = startMarkers(item.strokes)
    assert.deepEqual({ x: m[0].x, y: m[0].y }, { x: item.strokes[0][0].x, y: item.strokes[0][0].y }, item.id)
    m.forEach((p, i) => { if (p.at > 0) assert.ok(m.slice(0, i).some((q) => Math.hypot(q.x - item.strokes[i][0].x, q.y - item.strokes[i][0].y) < MARKER_GAP), item.id) })
  }
})

test('step by step: only the current stroke gets a start dot, on its start', () => {
  const pic = PICTURES[0]
  for (let step = 0; step < pic.strokes.length; step++) {
    const { ctx, dots } = recorder()
    drawGuide(ctx, pic, 100, step)
    assert.deepEqual(dots, [{ x: pic.strokes[step][0].x, y: pic.strokes[step][0].y }])
  }
  const { ctx, dots } = recorder()
  drawGuide(ctx, pic, 100, pic.strokes.length)
  assert.equal(dots.length, 0, 'no dot once every step is done')
})
