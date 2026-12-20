import test from 'node:test'
import assert from 'node:assert/strict'
import { scoreVoice, rankVoices, chooseVoice, isEnglish } from '../../src/games/voices.js'

const v = (name, lang = 'en-US') => ({ name, lang })

test('female natural English voices rank above male and robotic ones', () => {
  const voices = [
    v('Microsoft David - English (United States)'),
    v('Fred'),
    v('Microsoft Aria Online (Natural) - English (United States)'),
    v('Zarvox'),
    v('Samantha'),
  ]
  assert.equal(rankVoices(voices)[0].name, 'Microsoft Aria Online (Natural) - English (United States)')
  assert.ok(scoreVoice(v('Samantha')) > scoreVoice(v('Microsoft David - English (United States)')))
  assert.ok(scoreVoice(v('Zarvox')) < scoreVoice(v('Fred')))
})

test('Apple enhanced voices beat the plain ones, and Google female voices score well', () => {
  assert.ok(scoreVoice(v('Ava (Premium)')) > scoreVoice(v('Samantha')))
  assert.ok(scoreVoice(v('Google UK English Female', 'en-GB')) > scoreVoice(v('Google UK English Male', 'en-GB')))
})

test('only English voices are offered; Android style language tags count as English', () => {
  assert.equal(isEnglish(v('x', 'en_us')), true)
  assert.equal(isEnglish(v('x', 'fr-FR')), false)
  assert.deepEqual(rankVoices([v('Amélie', 'fr-CA'), v('Karen', 'en-AU')]).map((x) => x.name), ['Karen'])
})

test('the parent pick wins while the device has it; otherwise the best voice; none gives null', () => {
  const voices = [v('Daniel', 'en-GB'), v('Samantha')]
  assert.equal(chooseVoice(voices, 'Daniel').name, 'Daniel')
  assert.equal(chooseVoice(voices, 'Gone').name, 'Samantha')
  assert.equal(chooseVoice(voices).name, 'Samantha')
  assert.equal(chooseVoice([]), null)
  assert.equal(chooseVoice([v('Thomas', 'fr-FR')]), null)
})

test('names are matched as whole words, so "Emmanuel" is not "Emma" and "Samantha" is not "man"', () => {
  assert.equal(scoreVoice(v('Emmanuel')), scoreVoice(v('Plain')))
  assert.ok(scoreVoice(v('Samantha')) > scoreVoice(v('Plain')))
})
