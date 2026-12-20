import test from 'node:test'
import assert from 'node:assert/strict'
import { isShown, setShown, shownTools, nextActive, parseChoices, serializeChoices } from '../../src/settings.js'
import { createRegistry } from '../../src/registry.js'

const noop = () => {}
const tools = [
  { id: 'a', startsHidden: false },
  { id: 'b', startsHidden: false },
  { id: 'new', startsHidden: true },
]

test('tools are shown by default, except tools that start hidden', () => {
  assert.deepEqual(shownTools(tools, {}).map((t) => t.id), ['a', 'b'])
})

test('a parent choice wins over the default, both ways', () => {
  let c = setShown({}, 'new', true)
  c = setShown(c, 'a', false)
  assert.deepEqual(shownTools(tools, c).map((t) => t.id), ['b', 'new'])
  assert.equal(isShown(c, tools[2]), true)
})

test('setShown does not change the old choices', () => {
  const before = { a: true }
  setShown(before, 'a', false)
  assert.deepEqual(before, { a: true })
})

test('turning every tab off still leaves the first tool, so the screen is never blank', () => {
  const c = { a: false, b: false, new: false }
  assert.deepEqual(shownTools(tools, c).map((t) => t.id), ['a'])
})

test('nextActive keeps the current tab, or moves to the first shown one when it is turned off', () => {
  assert.equal(nextActive(tools, {}, 'b'), 'b')
  assert.equal(nextActive(tools, { b: false }, 'b'), 'a')
  assert.equal(nextActive(tools, {}, null), 'a')
})

test('saved choices round-trip, and damaged saves fall back to defaults', () => {
  const c = { a: false, new: true }
  assert.deepEqual(parseChoices(serializeChoices(c)), c)
  for (const bad of ['', 'nope', '[]', 'null', '42', '{"a":"yes"}']) {
    const parsed = parseChoices(bad)
    assert.equal(Object.values(parsed).some((v) => typeof v !== 'boolean'), false, bad)
  }
  assert.deepEqual(parseChoices('{"a":"yes","b":false}'), { b: false })
})

test('the registry keeps startsHidden, defaults it to false and rejects non-booleans', () => {
  const r = createRegistry()
  assert.equal(r.registerTool({ id: 'x', label: 'X', mount: noop, unmount: noop }).startsHidden, false)
  assert.equal(r.registerTool({ id: 'y', label: 'Y', mount: noop, unmount: noop, startsHidden: true }).startsHidden, true)
  assert.throws(() => r.registerTool({ id: 'z', label: 'Z', mount: noop, unmount: noop, startsHidden: 'yes' }))
})
