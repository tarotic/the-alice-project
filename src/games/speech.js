// Spoken prompts, so the games need no reading. Uses the device's own voice (speech synthesis):
// nothing is downloaded and nothing leaves the device. Without a voice the games still work.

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

// Says each part in turn, in one queue. A new call cuts off whatever was still being said.
export function say(...parts) {
  const s = synth()
  if (!s) return
  try {
    s.cancel()
    for (const part of parts.filter((p) => p !== '' && p !== null && p !== undefined)) {
      const u = new window.SpeechSynthesisUtterance(String(part))
      u.rate = 0.8
      u.pitch = 1.1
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
