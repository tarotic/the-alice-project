// Switch Sort as a tool. A sign on top shows the rule (two colour blobs, or two shape outlines);
// the bins show the same hint. Tap a bin to sort the card. When the rule switches, the sign
// flips and the voice says the new rule. On the top level the bins give no hint.
import { makeRound, sortCard, binFor, MAX_LEVEL } from './game.js'
import { createLadder, recordItem } from '../../games/ladder.js'
import { createGameFrame, mk, mkButton, wiggle, after, ROUND_LENGTH, stopGameAudio } from '../../games/kit.js'
import { say } from '../../games/speech.js'

let ladder = createLadder(MAX_LEVEL)
let mountedHost = null
let cancels = []

const RULE_WORDS = { colour: 'color', shape: 'shape' }

// A drawn card or hint: a coloured (or white) circle or square.
const token = (shape, colour, extra = '') => mk('span', `sw-token is-${shape} is-${colour} ${extra}`.trim())

export const switchSortTool = {
  id: 'switch-sort',
  label: 'Switch Sort',
  startsHidden: true,
  mount(host) {
    mountedHost = host
    const rng = Math.random
    let cards = []
    let at = 0
    let wrong = 0
    let locked = false

    const frame = createGameFrame(host, { name: 'switch-sort', onNext: startRound, onAgain: startRound })
    const sign = mkButton('sw-sign', '', 'Hear the rule')
    const cardSlot = mk('div', 'sw-card-slot')
    const bins = mk('div', 'sw-bins')
    const binEls = [0, 1].map((i) => {
      const b = mkButton('sw-bin', '', i === 0 ? 'Left box' : 'Right box')
      b.addEventListener('click', () => onBin(i, b))
      return b
    })
    bins.append(...binEls)
    frame.stage.append(sign, cardSlot, bins)

    const wait = (ms, fn) => cancels.push(after(ms, fn))

    function sayRule(card) {
      if (card.hidden) say('Where does it go?')
      else say(card.switched ? 'Switch!' : '', `Sort by ${RULE_WORDS[card.rule]}!`)
    }

    function drawSign(card) {
      sign.dataset.rule = card.hidden ? 'hidden' : card.rule
      if (card.hidden) sign.replaceChildren(mk('span', 'sw-q', '?'))
      else if (card.rule === 'colour') sign.replaceChildren(mk('span', 'sw-sign-icon', '🎨'), token('blob', 'red'), token('blob', 'blue'))
      else sign.replaceChildren(mk('span', 'sw-sign-icon', '🔷'), token('circle', 'white'), token('square', 'white'))
      if (card.switched) {
        sign.classList.remove('is-flip')
        void sign.offsetWidth
        sign.classList.add('is-flip')
      }
    }

    function drawBins(card) {
      binEls.forEach((b, i) => {
        b.classList.remove('is-right', 'is-hint')
        if (card.hidden) b.replaceChildren()
        else if (card.rule === 'colour') b.replaceChildren(token('blob', i === 0 ? 'red' : 'blue', 'is-hint-token'))
        else b.replaceChildren(token(i === 0 ? 'circle' : 'square', 'white', 'is-hint-token'))
      })
    }

    function showCard() {
      const card = cards[at]
      wrong = 0
      locked = false
      if (at === 0 || card.switched) {
        drawSign(card)
        sayRule(card)
      }
      drawBins(card)
      const t = token(card.shape, card.colour, 'sw-card')
      t.setAttribute('aria-label', `${card.colour} ${card.shape}`)
      cardSlot.replaceChildren(t)
    }

    sign.addEventListener('click', () => {
      if (cards[at]) sayRule(cards[at])
    })

    function onBin(i, el) {
      const card = cards[at]
      if (!card || locked) return
      if (!sortCard(card, i)) {
        wrong += 1
        wiggle(el)
        // On the hidden-rule level, show where it goes, so the rule can be worked out.
        if (card.hidden) binEls[binFor(card, card.rule)].classList.add('is-hint')
        return
      }
      locked = true
      el.classList.add('is-right')
      cardSlot.firstChild?.classList.add('is-sorted', i === 0 ? 'to-left' : 'to-right')
      ladder = recordItem(ladder, wrong === 0)
      at += 1
      frame.setStars(at)
      wait(700, () => {
        if (at >= ROUND_LENGTH) frame.showFinish()
        else showCard()
      })
    }

    function startRound() {
      for (const c of cancels) c()
      cancels = []
      cards = makeRound(ladder.level, rng)
      at = 0
      frame.setStars(0)
      frame.resetFinish()
      sign.classList.remove('is-flip')
      showCard()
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
