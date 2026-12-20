// The only file allowed to touch device storage. It keeps two things: which tabs the parent turned
// on or off, and which voice the games use. Nothing leaves the device. If storage is blocked, settings still work until reload.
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

const VOICE_KEY = 'play.voice.v1'

// The name of the voice the parent picked, or null to let the games choose.
export function loadVoiceName() {
  const s = store()
  if (!s) return null
  try {
    const v = s.getItem(VOICE_KEY)
    return typeof v === 'string' && v.length > 0 && v.length < 200 ? v : null
  } catch (e) {
    return null
  }
}

export function saveVoiceName(name) {
  const s = store()
  if (!s) return
  try {
    if (name) s.setItem(VOICE_KEY, String(name))
    else s.removeItem(VOICE_KEY)
  } catch (e) {
    // Storage blocked: the pick still applies until the page reloads.
  }
}
