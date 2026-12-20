import test from 'node:test'
import assert from 'node:assert/strict'
import { makeItem, answer, LEVELS, MAX_LEVEL } from '../../src/tools/sound-safari/game.js'
import { START_WORDS, END_WORDS } from '../../src/tools/sound-safari/words.js'
import { seeded } from '../../src/games/random.js'
import { installFakeDom } from './fake-dom.js'

const byWord = (bank) => new Map(bank.map((w) => [w.word, w]))

test('exactly one picture has the sound; the others all differ from it and from each other', () => {
  const rng = seeded(21)
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const spec = LEVELS[level - 1]
    const bank = byWord(spec.where === 'first' ? START_WORDS : END_WORDS)
    for (let n = 0; n < 80; n++) {
      const it = makeItem(level, rng)
      assert.equal(it.pictures.length, spec.pictures)
      const sounds = it.pictures.map((p) => bank.get(p.word)[spec.where])
      assert.equal(new Set(sounds).size, sounds.length, sounds.join(','))
      assert.equal(sounds.filter((s) => s === it.sound).length, 1)
      assert.ok(it.pictures.some((p) => p.word === it.target))
    }
  }
})

test('word banks are consistent: the letter is the start or end letter and pictures are set', () => {
  for (const w of START_WORDS) {
    assert.equal(w.word[0], w.letter)
    assert.ok(w.picture)
  }
  for (const w of END_WORDS) {
    assert.equal(w.word.at(-1), w.letter)
    assert.ok(w.picture)
  }
  // c and k share one sound key, so a cat and a kite never appear together as "different".
  assert.equal(START_WORDS.find((w) => w.word === 'cat').first, START_WORDS.find((w) => w.word === 'kite').first)
})

test('a wrong picture counts, the target is accepted', () => {
  const it = makeItem(2, seeded(4))
  const wrong = it.pictures.find((p) => p.word !== it.target).word
  const w = answer(it, wrong)
  assert.equal(w.right, false)
  assert.equal(w.item.wrongTaps, 1)
  assert.equal(answer(w.item, it.target).right, true)
})

test('Sound Safari starts hidden, mounts a letter card and pictures, and unmounts cleanly', async () => {
  const { makeHost, find } = installFakeDom()
  const { soundSafariTool } = await import('../../src/tools/sound-safari/tool.js')
  assert.equal(soundSafariTool.startsHidden, true)
  const host = makeHost()
  soundSafariTool.mount(host)
  assert.ok(find(host, (e) => e.className === 'ss-card'))
  assert.equal(find(host, (e) => e.className === 'ss-grid').children.length, 2)
  soundSafariTool.unmount()
  assert.equal(host.children.length, 0)
})
