// The only file allowed to touch device storage. It keeps one thing: which tabs the parent turned
// on or off. Nothing leaves the device. If storage is blocked, settings still work until reload.
import { parseChoices, serializeChoices } from './settings.js'

const KEY = 'play.tabs.v1'

function store() {
  try {
    return window.localStorage ?? null
  } catch (e) {
    return null
  }
}

export function loadChoices() {
  const s = store()
  if (!s) return {}
  try {
    return parseChoices(s.getItem(KEY) ?? '{}')
  } catch (e) {
    return {}
  }
}

export function saveChoices(choices) {
  const s = store()
  if (!s) return
  try {
    s.setItem(KEY, serializeChoices(choices))
  } catch (e) {
    // Storage full or blocked: the choice still applies until the page reloads.
  }
}
