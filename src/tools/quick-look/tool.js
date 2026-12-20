// Quick Look as a tool. Things flash up on a board; she taps the number of things she saw.
// The eyes button shows them again. Early levels keep them up until she answers.
import { makeItem, answer, MAX_LEVEL } from './game.js'
import { createLadder, recordItem } from '../../games/ladder.js'
import { createGameFrame, mk, mkButton, wiggle, after, ROUND_LENGTH, stopGameAudio } from '../../games/kit.js'
import { say } from '../../games/speech.js'

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

let ladder = createLadder(MAX_LEVEL)
let mountedHost = null
let cancels = []

export const quickLookTool = {
  id: 'quick-look',
  label: 'Quick Look',
  startsHidden: true,
  mount(host) {
    mountedHost = host
    const rng = Math.random
    let item = null
    let done = 0
    let locked = false

    const frame = createGameFrame(host, { name: 'quick-look', onNext: nextItem, onAgain: startRound })
    const board = mk('div', 'ql-board')
    const look = mkButton('ql-look', '👀', 'Look again')
    const choices = mk('div', 'ql-choices')
    frame.stage.append(board, look, choices)

    const wait = (ms, fn) => cancels.push(after(ms, fn))

    function showThings() {
      board.classList.remove('is-covered')
      look.hidden = true
      if (item.showMs > 0) {
        wait(item.showMs, () => {
          board.classList.add('is-covered')
          look.hidden = false
        })
      }
    }

    function draw() {
      const size = item.layout === 'frame' ? 10 : 9
      board.dataset.layout = item.layout
      const cells = []
      for (let i = 0; i < size; i++) {
        const cell = mk('span', 'ql-cell', item.cells.includes(i) ? item.thing : '')
        if (item.cells.includes(i)) cell.classList.add('has-thing')
        cells.push(cell)
      }
      board.replaceChildren(...cells)
      board.setAttribute('aria-label', 'Things on the board')
      choices.replaceChildren(
        ...item.choices.map((n) => {
          const b = mkButton('ql-choice', String(n), String(n))
          b.addEventListener('click', () => onChoice(n, b))
          return b
        }),
      )
      showThings()
    }

    look.addEventListener('click', () => {
      if (item && !locked) showThings()
    })

    function onChoice(n, el) {
      if (!item || locked) return
      const res = answer(item, n)
      item = res.item
      if (!res.right) {
        wiggle(el)
        say(NUMBER_WORDS[n] + '? Look again!')
        showThings()
        return
      }
      locked = true
      board.classList.remove('is-covered')
      board.classList.add('is-right')
      el.classList.add('is-right')
      look.hidden = true
      say(NUMBER_WORDS[item.count] + '!')
      ladder = recordItem(ladder, item.wrongTaps === 0)
      done += 1
      frame.setStars(done)
      wait(900, () => {
        if (done >= ROUND_LENGTH) frame.showFinish()
        else frame.showNext()
      })
    }

    function nextItem() {
      for (const c of cancels) c()
      cancels = []
      locked = false
      board.classList.remove('is-right')
      item = makeItem(ladder.level, rng, item?.count ?? null)
      draw()
      say('How many?')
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
