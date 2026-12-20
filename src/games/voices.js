// Choosing the voice. Pure, so it is tested without a browser. Devices list many voices; the
// games want a soft, clear, female English one. Each voice gets a score from its name and
// language, and the best one is used unless the parent picked another in settings.

// Names of well-known female voices on phones, tablets and computers (Apple, Microsoft, Google).
const FEMALE = [
  'ava', 'samantha', 'allison', 'susan', 'karen', 'moira', 'tessa', 'serena', 'victoria', 'fiona',
  'kate', 'nicky', 'zoe', 'aria', 'jenny', 'ana', 'emma', 'michelle', 'libby', 'sonia', 'natasha',
  'clara', 'zira', 'hazel', 'catherine', 'female', 'woman',
]
const MALE = [
  'david', 'mark', 'guy', 'daniel', 'alex', 'fred', 'ryan', 'christopher', 'eric', 'roger',
  'steffan', 'brian', 'william', 'thomas', 'aaron', 'arthur', 'oliver', 'male', 'man ',
]
// Novelty voices on Apple devices that a child would find hard to follow.
const NOVELTY = ['bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos', 'good news', 'jester', 'organ', 'superstar', 'trinoids', 'whisper', 'wobble', 'zarvox', 'albert', 'junior', 'ralph', 'kathy', 'princess']

const words = (name) => ' ' + String(name).toLowerCase().replace(/[^a-z]+/g, ' ') + ' '
const has = (name, list) => list.some((w) => words(name).includes(' ' + w.trim() + ' '))

export function isEnglish(voice) {
  return /^en([-_]|$)/i.test(voice.lang ?? '')
}

export function scoreVoice(voice) {
  if (!isEnglish(voice)) return -Infinity
  const name = voice.name ?? ''
  let score = 0
  if (/^en[-_]us$/i.test(voice.lang)) score += 3
  else if (/^en[-_](gb|au|ca|ie|nz)$/i.test(voice.lang)) score += 2
  if (/natural|neural|premium|enhanced/i.test(name)) score += 5
  if (/online/i.test(name)) score += 1
  if (has(name, FEMALE)) score += 6
  if (/^google (us|uk) english( female)?$/i.test(name)) score += 4
  if (has(name, MALE)) score -= 8
  if (has(name, NOVELTY)) score -= 20
  return score
}

// The English voices, best first.
export function rankVoices(voices) {
  return voices
    .filter(isEnglish)
    .map((v, i) => ({ v, i, s: scoreVoice(v) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.v)
}

// The parent's pick if the device still has it, otherwise the best-scoring voice (or null).
export function chooseVoice(voices, savedName = null) {
  if (savedName) {
    const saved = voices.find((v) => v.name === savedName)
    if (saved) return saved
  }
  return rankVoices(voices)[0] ?? null
}
