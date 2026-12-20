// Add-It Basket as a tool. The voice tells the little story ("Three apples. Two more.
// How many now?") while the things drop into the basket; she taps the number.
import { makeItem, answer, MAX_LEVEL } from './game.js'
import { createLadder, recordItem } from '../../games/ladder.js'
import { createGameFrame, mk, mkButton, wiggle, after, ROUND_LENGTH, stopGameAudio } from '../../games/kit.js'
import { say } from '../../games/speech.js'
import { numberWord } from '../../games/numbers.js'

let ladder = createLadder(MAX_LEVEL)
let mountedHost = null
let cancels = []

const things = (n, thing, cls) => Array.from({ length: n }, (_, i) => {
  const t = mk('span', 'ab-thing ' + cls, thing)
  t.dataset.i = String(i)
  return t
})

export const addItTool = {
  id: 'add-it',
  label: 'Add-It Basket',
  startsHidden: true,
  mount(host) {
    mountedHost = host
    const rng = Math.random
    let item = null
    let done = 0
    let locked = false

    const frame = createGameFrame(host, { name: 'add-it', onNext: nextItem, onAgain: startRound })
    const scene = mk('div', 'ab-scene')
    const hear = mkButton('ab-hear', '🔊', 'Hear it again')
    const choices = mk('div', 'ab-choices')
    frame.stage.append(scene, hear, choices)

    const wait = (ms, fn) => cancels.push(after(ms, fn))

    function story() {
      const a = numberWord(item.a)
      const b = numberWord(item.b)
      if (item.mode === 'ten') say(`${a}. How many more make ten?`)
      else if (item.mode === 'sum') say(`${a} plus ${b}. How many?`)
      else say(`${a}.`, `And ${b} more.`, 'How many now?')
    }

    function drawBasket() {
      const basket = mk('div', 'ab-basket')
      if (item.mode === 'all') {
        basket.append(...things(item.a, item.thing, 'grp-a'), ...things(item.b, item.thing, 'grp-b'))
      } else {
        const lid = mk('div', 'ab-lid')
        const inside = mk('div', 'ab-lid-inside')
        inside.append(...things(item.a, item.thing, 'grp-a'))
        const num = mk('span', 'ab-lid-number', String(item.a))
        lid.append(inside, num)
        basket.append(lid, ...things(item.b, item.thing, 'grp-b'))
      }
      return basket
    }

    function drawSum() {
      const row = mk('div', 'ab-sum')
      const part = (n, cls) => {
        const col = mk('div', 'ab-part')
        const pile = mk('div', 'ab-pile')
        pile.append(...things(n, item.thing, cls))
        col.append(pile, mk('span', 'ab-num', String(n)))
        return col
      }
      const q = mk('div', 'ab-part')
      q.append(mk('div', 'ab-pile ab-pile-answer'), mk('span', 'ab-num ab-q', '?'))
      row.append(part(item.a, 'grp-a'), mk('span', 'ab-op', '+'), part(item.b, 'grp-b'), mk('span', 'ab-op', '='), q)
      return row
    }

    function drawTen() {
      const grid = mk('div', 'ab-ten')
      for (let i = 0; i < 10; i++) {
        const cell = mk('span', 'ab-cell')
        if (i < item.a) cell.append(...things(1, item.thing, 'grp-a'))
        grid.append(cell)
      }
      return grid
    }

    function draw() {
      scene.dataset.mode = item.mode
      scene.classList.remove('is-right')
      const view = item.mode === 'sum' ? drawSum() : item.mode === 'ten' ? drawTen() : drawBasket()
      scene.replaceChildren(view)
      choices.replaceChildren(
        ...item.choices.map((n) => {
          const b = mkButton('ab-choice', String(n), String(n))
          b.addEventListener('click', () => onChoice(n, b))
          return b
        }),
      )
    }

    // The right answer: lift the lid, fill the ten-frame or the "?" pile, and say the whole sum.
    function reveal() {
      scene.classList.add('is-right')
      if (item.mode === 'ten') {
        const cells = scene.querySelectorAll ? scene.querySelectorAll('.ab-cell') : []
        for (let i = item.a; i < cells.length; i++) cells[i].append(...things(1, item.thing, 'grp-b'))
        say(`${numberWord(item.a)} and ${numberWord(item.b)} make ten!`)
        return
      }
      if (item.mode === 'sum') {
        const pile = scene.querySelector ? scene.querySelector('.ab-pile-answer') : null
        pile?.append(...things(item.answer, item.thing, 'grp-b'))
        const q = scene.querySelector ? scene.querySelector('.ab-q') : null
        if (q) q.textContent = String(item.answer)
      }
      say(`${numberWord(item.a)} and ${numberWord(item.b)} make ${numberWord(item.answer)}!`)
    }

    hear.addEventListener('click', () => {
      if (item && !locked) story()
    })

    function onChoice(n, el) {
      if (!item || locked) return
      const res = answer(item, n)
      item = res.item
      if (!res.right) {
        wiggle(el)
        say('Let\'s count again.')
        return
      }
      locked = true
      el.classList.add('is-right')
      reveal()
      ladder = recordItem(ladder, item.wrongTaps === 0)
      done += 1
      frame.setStars(done)
      wait(1400, () => {
        if (done >= ROUND_LENGTH) frame.showFinish()
        else frame.showNext()
      })
    }

    function nextItem() {
      for (const c of cancels) c()
      cancels = []
      locked = false
      item = makeItem(ladder.level, rng, item?.key ?? null)
      draw()
      story()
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
