import test from 'node:test'
import assert from 'node:assert/strict'
import { makeRound, sortCard, binFor, isConflict, LEVELS, MAX_LEVEL } from '../../src/tools/switch-sort/game.js'
import { ROUND_LENGTH } from '../../src/games/kit-constants.js'
import { seeded } from '../../src/games/random.js'
import { installFakeDom } from './fake-dom.js'

test('bins: red and circles go left, blue and squares go right; red squares and blue circles conflict', () => {
  assert.equal(binFor({ colour: 'red', shape: 'square' }, 'colour'), 0)
  assert.equal(binFor({ colour: 'red', shape: 'square' }, 'shape'), 1)
  assert.equal(isConflict({ colour: 'red', shape: 'square' }), true)
  assert.equal(isConflict({ colour: 'blue', shape: 'circle' }), true)
  assert.equal(isConflict({ colour: 'red', shape: 'circle' }), false)
})

test('rounds follow the level: the rule switches exactly where the level says, onto a conflict card', () => {
  const rng = seeded(31)
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const spec = LEVELS[level - 1]
    for (let n = 0; n < 50; n++) {
      const round = makeRound(level, rng)
      assert.equal(round.length, ROUND_LENGTH)
      for (let i = 0; i < round.length; i++) {
        const c = round[i]
        assert.equal(c.hidden, spec.hidden)
        assert.equal(c.switched, spec.switchAt.includes(i))
        if (i > 0) assert.equal(c.rule !== round[i - 1].rule, c.switched)
        if (c.switched) assert.ok(isConflict(c))
        if (i > 0) assert.ok(!(c.colour === round[i - 1].colour && c.shape === round[i - 1].shape), 'same card twice')
      }
      if (spec.start !== 'either') assert.equal(round[0].rule, spec.start)
    }
  }
})

test('sortCard accepts only the bin for the rule of the card', () => {
  const card = { colour: 'blue', shape: 'circle', rule: 'shape' }
  assert.equal(sortCard(card, 0), true)
  assert.equal(sortCard(card, 1), false)
})

test('Switch Sort starts hidden, mounts a sign, a card and two bins, and unmounts cleanly', async () => {
  const { makeHost, find } = installFakeDom()
  const { switchSortTool } = await import('../../src/tools/switch-sort/tool.js')
  assert.equal(switchSortTool.startsHidden, true)
  const host = makeHost()
  switchSortTool.mount(host)
  assert.ok(find(host, (e) => e.className === 'sw-sign'))
  assert.equal(find(host, (e) => e.className === 'sw-bins').children.length, 2)
  switchSortTool.unmount()
  assert.equal(host.children.length, 0)
})
