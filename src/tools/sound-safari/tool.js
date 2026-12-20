// Sound Safari as a tool. A letter card shows the sound's letter; the voice says its sound.
// Tapping a picture says its name. The right picture glows and the voice links sound and word.
import { makeItem, answer, MAX_LEVEL } from './game.js'
import { createLadder, recordItem } from '../../games/ladder.js'
import { createGameFrame, mk, mkButton, wiggle, after, ROUND_LENGTH, stopGameAudio } from '../../games/kit.js'
import { say, letterSound } from '../../games/speech.js'

let ladder = createLadder(MAX_LEVEL)
let mountedHost = null
let cancels = []

export const soundSafariTool = {
  id: 'sound-safari',
  label: 'Sound Safari',
  startsHidden: true,
  mount(host) {
    mountedHost = host
    const rng = Math.random
    let item = null
    let done = 0
    let locked = false

    const frame = createGameFrame(host, { name: 'sound-safari', onNext: nextItem, onAgain: startRound })
    const card = mkButton('ss-card', '', 'Hear the sound')
    const where = mk('div', 'ss-where')
    const grid = mk('div', 'ss-grid')
    frame.stage.append(card, where, grid)

    const wait = (ms, fn) => cancels.push(after(ms, fn))
    const sound = () => letterSound(item.letter)

    function prompt() {
      if (item.where === 'first') say(`Which one starts with`, sound() + '?')
      else say(`Which one ends with`, sound() + '?')
    }

    function draw() {
      card.replaceChildren(mk('span', 'ss-letter', item.letter), mk('span', 'ss-speaker', '🔊'))
      // A little picture of where the sound is: the dot at the start or the end of a word.
      where.dataset.where = item.where
      where.replaceChildren(mk('span', 'ss-dot'), mk('span', 'ss-line'), mk('span', 'ss-dot'))
      where.setAttribute('aria-hidden', 'true')
      grid.dataset.count = String(item.pictures.length)
      grid.replaceChildren(
        ...item.pictures.map((p) => {
          const b = mkButton('ss-pic', p.picture, p.word)
          b.addEventListener('click', () => onPick(p.word, b))
          return b
        }),
      )
    }

    card.addEventListener('click', () => {
      if (item) prompt()
    })

    function onPick(word, el) {
      if (!item || locked) return
      const res = answer(item, word)
      item = res.item
      if (!res.right) {
        wiggle(el)
        say(word, 'Hmm, not that one.')
        return
      }
      locked = true
      el.classList.add('is-right')
      grid.classList.add('is-done')
      say(`${word}!`, `${sound()}, ${word}!`)
      ladder = recordItem(ladder, item.wrongTaps === 0)
      done += 1
      frame.setStars(done)
      wait(1300, () => {
        if (done >= ROUND_LENGTH) frame.showFinish()
        else frame.showNext()
      })
    }

    function nextItem() {
      for (const c of cancels) c()
      cancels = []
      locked = false
      grid.classList.remove('is-done')
      item = makeItem(ladder.level, rng, item?.target ?? null)
      draw()
      prompt()
    }

    function startRound() {
      done = 0
      frame.setStars(0)
      frame.resetFinish()
      item = null
      nextItem()
    }

    startRound()
  },
  unmount() {
    for (const c of cancels) c()
    cancels = []
    stopGameAudio()
    if (mountedHost) mountedHost.replaceChildren()
    mountedHost = null
  },
  getState() {
    return mountedHost === null ? null : { level: ladder.level }
  },
}
