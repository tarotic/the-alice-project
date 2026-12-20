import test from 'node:test'
import assert from 'node:assert/strict'
import { makeItem, answer, pairsFor, LEVELS, MAX_LEVEL } from '../../src/tools/add-it/game.js'
import { seeded } from '../../src/games/random.js'
import { installFakeDom } from './fake-dom.js'

test('every item adds up, stays within its level, and offers the answer among 3 choices', () => {
  const rng = seeded(12)
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const spec = LEVELS[level - 1]
    for (let n = 0; n < 80; n++) {
      const it = makeItem(level, rng)
      assert.equal(it.mode, spec.mode)
      assert.ok(it.a >= 1 && it.b >= 1)
      if (it.mode === 'ten') assert.equal(it.a + it.answer, 10)
      else {
        assert.equal(it.answer, it.a + it.b)
        assert.ok(it.answer <= spec.maxSum)
      }
      assert.equal(it.choices.length, 3)
      assert.equal(new Set(it.choices).size, 3)
      assert.ok(it.choices.includes(it.answer))
    }
  }
})

test('counting on starts from the bigger group, of at least 2', () => {
  for (const [a, b] of pairsFor({ mode: 'on', maxSum: 10 })) assert.ok(a >= b && a >= 2)
  assert.ok(pairsFor({ mode: 'all', maxSum: 5 }).some(([a, b]) => a < b))
})

test('the same sum is not asked twice in a row', () => {
  for (const level of [1, 3, 5]) {
    const rng = seeded(level)
    let prev = null
    for (let i = 0; i < 60; i++) {
      const it = makeItem(level, rng, prev)
      assert.notEqual(it.key, prev)
      prev = it.key
    }
  }
})

test('wrong answers count, the right one is accepted', () => {
  const it = makeItem(1, seeded(2))
  const w = answer(it, it.choices.find((c) => c !== it.answer))
  assert.equal(w.right, false)
  assert.equal(w.item.wrongTaps, 1)
  assert.equal(answer(w.item, it.answer).right, true)
})

test('Add-It Basket starts hidden, mounts a scene and choices, and unmounts cleanly', async () => {
  const { makeHost, find } = installFakeDom()
  const { addItTool } = await import('../../src/tools/add-it/tool.js')
  assert.equal(addItTool.startsHidden, true)
  const host = makeHost()
  addItTool.mount(host)
  assert.ok(find(host, (e) => e.className === 'ab-scene'))
  assert.equal(find(host, (e) => e.className === 'ab-choices').children.length, 3)
  addItTool.unmount()
  assert.equal(host.children.length, 0)
})
