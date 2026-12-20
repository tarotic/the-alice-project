// Sound Train as a tool. Tap the picture to hear the word; tap a letter to hear its sound and,
// if it is the right one, see it hop into the next car. When all cars are full the train says
// the sounds one by one, then the whole word.
import { makeItem, tapTile, nextCar, isComplete, MAX_LEVEL } from './game.js'
import { createLadder, recordItem } from '../../games/ladder.js'
import { createGameFrame, mk, mkButton, wiggle, after, ROUND_LENGTH, stopGameAudio } from '../../games/kit.js'
import { say, letterSound } from '../../games/speech.js'

// The level is kept while the app is open, so the next round starts where she left off.
let ladder = createLadder(MAX_LEVEL)
let mountedHost = null
let controller = null
let cancelWait = () => {}

export function currentLevel() {
  return ladder.level
}

export const soundTrainTool = {
  id: 'sound-train',
  label: 'Sound Train',
  startsHidden: true,
  mount(host) {
    mountedHost = host
    controller = new AbortController()
    const rng = Math.random
    let item = null
    let done = 0

    const frame = createGameFrame(host, { name: 'sound-train', onNext: nextItem, onAgain: startRound })
    const picture = mkButton('st-picture', '', 'Hear the word')
    const train = mk('div', 'st-train')
    const tiles = mk('div', 'st-tiles')
    frame.stage.append(picture, train, tiles)

    picture.addEventListener('click', () => {
      if (item) say(item.word)
    })

    function draw() {
      picture.textContent = item.picture
      const engine = mk('span', 'st-engine', '🚂')
      engine.setAttribute('aria-hidden', 'true')
      const cars = item.cars.map((c, i) => {
        const car = mk('span', 'st-car' + (c.filled ? ' is-filled' : '') + (i === nextCar(item) ? ' is-next' : ''), c.filled ? c.letter : '')
        car.dataset.index = String(i)
        return car
      })
      train.replaceChildren(engine, ...cars)
      train.setAttribute('aria-label', item.cars.map((c) => (c.filled ? c.letter : 'blank')).join(' '))
      tiles.replaceChildren(
        ...item.tiles.map((letter) => {
          const t = mkButton('st-tile', letter, letter)
          t.addEventListener('click', () => onTile(letter, t))
          return t
        }),
      )
    }

    function onTile(letter, tileEl) {
      if (!item || isComplete(item)) return
      const res = tapTile(item, letter)
      item = res.item
      say(letterSound(letter))
      if (!res.right) {
        wiggle(tileEl)
        return
      }
      draw()
      if (isComplete(item)) celebrate()
    }

    // The train says each sound, its car lighting up in turn, then the word.
    function celebrate() {
      ladder = recordItem(ladder, item.wrongTaps === 0)
      done += 1
      frame.setStars(done)
      tiles.replaceChildren()
      train.classList.add('is-blending')
      say(...item.word.split('').map(letterSound), item.word + '!')
      cancelWait = after(1200, () => {
        if (done >= ROUND_LENGTH) frame.showFinish()
        else frame.showNext()
      })
    }

    function nextItem() {
      train.classList.remove('is-blending')
      item = makeItem(ladder.level, rng, item?.word ?? null)
      draw()
      say(item.word)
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
    cancelWait()
    stopGameAudio()
    controller?.abort()
    controller = null
    if (mountedHost) mountedHost.replaceChildren()
    mountedHost = null
  },
  getState() {
    return mountedHost === null ? null : { level: ladder.level }
  },
}
