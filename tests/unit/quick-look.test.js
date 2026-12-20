import test from 'node:test'
import assert from 'node:assert/strict'
import { makeItem, answer, choicesFor, cellsFor, LEVELS, MAX_LEVEL, DICE } from '../../src/tools/quick-look/game.js'
import { seeded } from '../../src/games/random.js'
import { installFakeDom } from './fake-dom.js'

test('every item shows exactly `count` things, in range for its level, with the answer among 3 choices', () => {
  const rng = seeded(4)
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const spec = LEVELS[level - 1]
    for (let n = 0; n < 80; n++) {
      const it = makeItem(level, rng)
      assert.ok(it.count >= spec.min && it.count <= spec.max)
      assert.equal(it.cells.length, it.count)
      assert.equal(new Set(it.cells).size, it.count)
      const size = it.layout === 'frame' ? 10 : 9
      for (const c of it.cells) assert.ok(c >= 0 && c < size)
      assert.equal(it.choices.length, 3)
      assert.equal(new Set(it.choices).size, 3)
      assert.ok(it.choices.includes(it.count))
      assert.deepEqual(it.choices, it.choices.slice().sort((a, b) => a - b))
      for (const c of it.choices) assert.ok(c >= 1 && c <= 10)
    }
  }
})

test('dice patterns have the right number of spots', () => {
  for (const [n, spots] of Object.entries(DICE)) assert.equal(spots.length, Number(n))
  assert.deepEqual(cellsFor('frame', 7, seeded(1)), [0, 1, 2, 3, 4, 5, 6])
})

test('choices stay close to the answer', () => {
  const rng = seeded(8)
  for (let a = 1; a <= 10; a++) for (const c of choicesFor(a, rng)) assert.ok(Math.abs(c - a) <= 4)
})

test('a wrong answer counts a wrong tap; the right one does not', () => {
  const it = makeItem(2, seeded(3))
  const wrong = it.choices.find((c) => c !== it.count)
  const w = answer(it, wrong)
  assert.equal(w.right, false)
  assert.equal(w.item.wrongTaps, 1)
  assert.equal(answer(w.item, it.count).right, true)
})

test('the same count is not asked twice in a row', () => {
  const rng = seeded(6)
  let prev = null
  for (let i = 0; i < 100; i++) {
    const it = makeItem(1, rng, prev)
    assert.notEqual(it.count, prev)
    prev = it.count
  }
})

test('Quick Look starts hidden, mounts a board and choices, and unmounts cleanly', async () => {
  const { makeHost, find } = installFakeDom()
  const { quickLookTool } = await import('../../src/tools/quick-look/tool.js')
  assert.equal(quickLookTool.startsHidden, true)
  const host = makeHost()
  quickLookTool.mount(host)
  assert.ok(find(host, (e) => e.className === 'ql-board'))
  assert.equal(find(host, (e) => e.className === 'ql-choices').children.length, 3)
  quickLookTool.unmount()
  assert.equal(host.children.length, 0)
  assert.equal(quickLookTool.getState(), null)
})
