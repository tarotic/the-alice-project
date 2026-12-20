import test from 'node:test'
import assert from 'node:assert/strict'
import { createLadder, recordItem, UP_AFTER, DOWN_AFTER } from '../../src/games/ladder.js'
import { seeded, sample, shuffle } from '../../src/games/random.js'

const run = (ladder, answers) => answers.reduce((l, a) => recordItem(l, a), ladder)

test('three first-try answers in a row move up one level', () => {
  const l = run(createLadder(5), Array(UP_AFTER).fill(true))
  assert.equal(l.level, 2)
  assert.equal(l.streak, 0)
})

test('two misses in a row move down one level, never below 1', () => {
  assert.equal(run(createLadder(5, 3), Array(DOWN_AFTER).fill(false)).level, 2)
  assert.equal(run(createLadder(5, 1), [false, false, false, false]).level, 1)
})

test('a miss resets the streak, and a first-try answer resets the misses', () => {
  assert.equal(run(createLadder(5), [true, true, false, true, true]).level, 1)
  assert.equal(run(createLadder(5, 3), [false, true, false]).level, 3)
})

test('the level never goes past the top', () => {
  assert.equal(run(createLadder(2), Array(20).fill(true)).level, 2)
})

test('createLadder clamps the starting level', () => {
  assert.equal(createLadder(5, 9).level, 5)
  assert.equal(createLadder(5, 0).level, 1)
})

test('seeded random repeats, and sample avoids the given items', () => {
  const a = seeded(7), b = seeded(7)
  assert.deepEqual([a(), a(), a()], [b(), b(), b()])
  const r = seeded(3)
  for (let i = 0; i < 50; i++) {
    const s = sample(r, ['a', 'b', 'c', 'd'], 2, ['a'])
    assert.equal(s.length, 2)
    assert.ok(!s.includes('a'))
  }
  assert.deepEqual(shuffle(seeded(1), [1, 2, 3]).sort(), [1, 2, 3])
})
