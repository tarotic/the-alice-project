// Spoken prompts, so the games need no reading. Uses the device's own voice (speech synthesis):
// nothing is downloaded and nothing leaves the device. Without a voice the games still work.
import { chooseVoice, rankVoices } from './voices.js'

function synth() {
  try {
    return window.speechSynthesis ?? null
  } catch (e) {
    return null
  }
}

// How each letter's sound is written for the voice to say it. A voice reads "b" as "bee",
// so the sound is spelled out instead ("buh"). Short vowels: a as in cat, e as in bed, and so on.
export const LETTER_SOUNDS = Object.freeze({
  a: 'aah', b: 'buh', c: 'kuh', d: 'duh', e: 'eh', f: 'fff', g: 'guh', h: 'huh', i: 'ih',
  j: 'juh', k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', o: 'aw', p: 'puh', q: 'kwuh', r: 'rrr',
  s: 'sss', t: 'tuh', u: 'uh', v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz',
})

export function letterSound(letter) {
  return LETTER_SOUNDS[String(letter).toLowerCase()] ?? String(letter)
}

// The voice: a soft, clear, female English voice if the device has one (see voices.js), or the
// one the parent picked in settings. Voices load late on some browsers, so the choice is redone
// when the list changes.
let savedVoiceName = null
let voice = null

function refreshVoice() {
  const s = synth()
  if (!s) return
  try {
    voice = chooseVoice(s.getVoices(), savedVoiceName)
  } catch (e) {
    voice = null
  }
}

export function setVoiceName(name) {
  savedVoiceName = name || null
  refreshVoice()
}

export function currentVoiceName() {
  if (!voice) refreshVoice()
  return voice?.name ?? null
}

// The device's English voices, best first, for the picker in settings.
export function englishVoices() {
  const s = synth()
  if (!s) return []
  try {
    return rankVoices(s.getVoices())
  } catch (e) {
    return []
  }
}

export function onVoicesChanged(fn) {
  const s = synth()
  if (!s || !s.addEventListener) return
  s.addEventListener('voiceschanged', fn)
}

onVoicesChanged(refreshVoice)

// Says each part in turn, in one queue. A new call cuts off whatever was still being said.
// Slightly slow and at natural pitch: a raised pitch makes device voices sound more robotic.
export function say(...parts) {
  const s = synth()
  if (!s) return
  try {
    s.cancel()
    if (!voice) refreshVoice()
    for (const part of parts.filter((p) => p !== '' && p !== null && p !== undefined)) {
      const u = new window.SpeechSynthesisUtterance(String(part))
      if (voice) {
        u.voice = voice
        u.lang = voice.lang
      }
      u.rate = 0.85
      u.pitch = 1
      s.speak(u)
    }
  } catch (e) {
    // Speech is a bonus; never let it break a game.
  }
}

export function stopSpeech() {
  try {
    synth()?.cancel()
  } catch (e) {
    // Nothing to stop.
  }
}
