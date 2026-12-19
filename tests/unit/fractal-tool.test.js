import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { installFakeDom } from './fake-dom.js'
import { REPO_ROOT } from './helpers/files.js'

const dom = installFakeDom()
const { fractalTool, FRACTAL_SRC } = await import('../../src/tools/fractal/tool.js')

const frames = (host) => host.children.filter((c) => c.tag === 'iframe')

test('mount puts exactly one game frame in the host; unmount empties it', () => {
  const host = dom.makeHost()
  assert.equal(fractalTool.getState(), null)
  fractalTool.mount(host)
  assert.equal(host.children.length, 1)
  assert.equal(frames(host).length, 1)
  assert.equal(frames(host)[0].className, 'game-frame')
  assert.deepEqual(fractalTool.getState(), { src: FRACTAL_SRC })
  fractalTool.unmount()
  assert.equal(host.children.length, 0)
  assert.equal(fractalTool.getState(), null)
})

test('remounting never stacks frames', () => {
  const host = dom.makeHost()
  for (let i = 0; i < 3; i++) { fractalTool.mount(host); fractalTool.unmount(); fractalTool.mount(host) }
  assert.equal(frames(host).length, 1)
  fractalTool.unmount()
})

test('the frame points at a local page that exists in the repo', () => {
  assert.ok(FRACTAL_SRC.startsWith('./'))
  assert.ok(existsSync(REPO_ROOT + FRACTAL_SRC.slice(2)), FRACTAL_SRC)
})
