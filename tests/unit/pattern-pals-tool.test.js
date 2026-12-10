import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { installFakeDom } from './fake-dom.js'
import { REPO_ROOT } from './helpers/files.js'

const dom = installFakeDom()
const { patternPalsTool, PATTERN_PALS_SRC } = await import('../../src/tools/pattern-pals/tool.js')

const frames = (host) => host.children.filter((c) => c.tag === 'iframe')

test('mount puts exactly one game frame in the host; unmount empties it', () => {
  const host = dom.makeHost()
  assert.equal(patternPalsTool.getState(), null)
  patternPalsTool.mount(host)
  assert.equal(host.children.length, 1)
  assert.equal(frames(host).length, 1)
  assert.equal(frames(host)[0].className, 'game-frame')
  assert.deepEqual(patternPalsTool.getState(), { src: PATTERN_PALS_SRC })
  patternPalsTool.unmount()
  assert.equal(host.children.length, 0)
  assert.equal(patternPalsTool.getState(), null)
})

test('remounting never stacks frames', () => {
  const host = dom.makeHost()
  for (let i = 0; i < 3; i++) { patternPalsTool.mount(host); patternPalsTool.unmount(); patternPalsTool.mount(host) }
  assert.equal(frames(host).length, 1)
  patternPalsTool.unmount()
})

test('the frame points at a local page that exists in the repo', () => {
  assert.ok(PATTERN_PALS_SRC.startsWith('./'))
  assert.ok(existsSync(REPO_ROOT + PATTERN_PALS_SRC.slice(2)), PATTERN_PALS_SRC)
})
