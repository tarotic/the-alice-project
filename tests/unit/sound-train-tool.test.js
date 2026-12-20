import test from 'node:test'
import assert from 'node:assert/strict'
import { installFakeDom } from './fake-dom.js'

const dom = installFakeDom()
const { makeHost, find } = dom
const { soundTrainTool } = await import('../../src/tools/sound-train/tool.js')

test('Sound Train starts hidden, mounts a picture, a train and tiles, and unmounts cleanly', () => {
  assert.equal(soundTrainTool.startsHidden, true)
  const host = makeHost()
  soundTrainTool.mount(host)
  assert.ok(find(host, (e) => e.className === 'st-picture'))
  assert.ok(find(host, (e) => e.className === 'st-train'))
  const tiles = find(host, (e) => e.className === 'st-tiles')
  assert.ok(tiles.children.length >= 2)
  assert.notEqual(soundTrainTool.getState(), null)
  soundTrainTool.unmount()
  assert.equal(host.children.length, 0)
  assert.equal(soundTrainTool.getState(), null)
})
