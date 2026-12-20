import test from 'node:test'
import assert from 'node:assert/strict'
import { makeItem, tapTile, nextCar, isComplete, LEVELS, MAX_LEVEL } from '../../src/tools/sound-train/game.js'
import { THREE_LETTER_WORDS, FOUR_LETTER_WORDS } from '../../src/tools/sound-train/words.js'
import { seeded } from '../../src/games/random.js'
import { LETTER_SOUNDS, letterSound } from '../../src/games/speech.js'

const solve = (item) => {
  let it = item
  while (!isComplete(it)) it = tapTile(it, it.cars[nextCar(it)].letter).item
  return it
}

test('every level makes items that can be finished, with the right letters among the tiles', () => {
  const rng = seeded(11)
  for (let level = 1; level <= MAX_LEVEL; level++) {
    for (let n = 0; n < 60; n++) {
      const item = makeItem(level, rng)
      const missing = item.cars.filter((c) => !c.filled).map((c) => c.letter)
      assert.ok(missing.length > 0, 'level ' + level)
      for (const m of missing) assert.ok(item.tiles.includes(m), item.word + ' needs ' + m)
      assert.equal(item.tiles.length, missing.length + LEVELS[level - 1].extra)
      // Extra tiles are never letters of the word, so no tile is "right" by accident.
      for (const t of item.tiles) if (!missing.includes(t)) assert.ok(!item.word.includes(t), item.word + ' extra ' + t)
      assert.ok(isComplete(solve(item)))
    }
  }
})

test('which cars start empty follows the level', () => {
  const rng = seeded(5)
  const emptyAt = (level) => makeItem(level, rng).cars.map((c) => (c.filled ? '.' : '_')).join('')
  assert.equal(emptyAt(1), '_..')
  assert.equal(emptyAt(2), '.._')
  assert.equal(emptyAt(3), '._.')
  assert.equal(emptyAt(4), '___')
  assert.equal(emptyAt(5), '____')
})

test('a wrong tile changes no car and counts as a wrong tap; a right tile fills the next car', () => {
  const item = makeItem(4, seeded(2))
  const right = item.cars[0].letter
  const wrong = item.tiles.find((t) => !item.word.includes(t))
  const w = tapTile(item, wrong)
  assert.equal(w.right, false)
  assert.equal(w.item.wrongTaps, 1)
  assert.deepEqual(w.item.cars, item.cars)
  const r = tapTile(w.item, right)
  assert.equal(r.right, true)
  assert.equal(r.item.cars[0].filled, true)
  assert.equal(r.item.tiles.length, item.tiles.length - 1)
})

test('the same word is not given twice in a row', () => {
  const rng = seeded(9)
  let prev = null
  for (let i = 0; i < 100; i++) {
    const it = makeItem(1, rng, prev)
    assert.notEqual(it.word, prev)
    prev = it.word
  }
})

test('word banks: right lengths, letters only, each with a picture, and every letter has a sound', () => {
  for (const w of THREE_LETTER_WORDS) assert.match(w.word, /^[a-z]{3}$/)
  for (const w of FOUR_LETTER_WORDS) assert.match(w.word, /^[a-z]{4}$/)
  for (const w of [...THREE_LETTER_WORDS, ...FOUR_LETTER_WORDS]) {
    assert.ok(w.picture.length > 0, w.word)
    for (const ch of w.word) assert.ok(LETTER_SOUNDS[ch], ch)
  }
  assert.equal(letterSound('B'), 'buh')
})
