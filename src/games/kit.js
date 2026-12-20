// Shared pieces for the learning games: elements, the row of round stars, the Next button,
// the end-of-round screen, and a frame-based wait (the app uses no timers).
import { unlockSound, playCheer, playStep } from '../sound.js'
import { stopSpeech } from './speech.js'
import { ROUND_LENGTH } from './kit-constants.js'

export { ROUND_LENGTH }

export function mk(tag, cls, text) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text !== undefined && text !== null && text !== '') e.textContent = text
  return e
}

export function mkButton(cls, text, label) {
  const b = mk('button', cls, text)
  b.type = 'button'
  if (label) b.setAttribute('aria-label', label)
  return b
}

// Runs fn after `ms`, on animation frames. Returns a cancel function.
export function after(ms, fn) {
  const start = performance.now()
  let id = 0
  let live = true
  const step = () => {
    if (!live) return
    if (performance.now() - start >= ms) {
      live = false
      fn()
      return
    }
    id = requestAnimationFrame(step)
  }
  id = requestAnimationFrame(step)
  return () => {
    live = false
    cancelAnimationFrame(id)
  }
}

// The frame of every game: stars for the round on top, the play area, and a Next button.
// `onNext` runs when Next is tapped. Returns the parts plus helpers.
export function createGameFrame(host, { name, onNext, onAgain }) {
  const root = mk('div', 'game')
  root.dataset.game = name
  const stars = mk('div', 'game-stars')
  stars.setAttribute('aria-hidden', 'true')
  const starEls = []
  for (let i = 0; i < ROUND_LENGTH; i++) {
    const s = mk('span', 'game-star', '★')
    starEls.push(s)
    stars.append(s)
  }
  const stage = mk('div', 'game-stage')
  const next = mkButton('game-next', '➜', 'Next')
  next.hidden = true
  const finish = mk('div', 'game-finish')
  finish.hidden = true
  const bigStar = mk('div', 'game-finish-star', '★')
  const again = mkButton('game-again', '↻', 'Play again')
  finish.append(bigStar, again)
  root.append(stars, stage, next, finish)
  host.replaceChildren(root)

  // The first tap anywhere lets the browser play sound.
  root.addEventListener('pointerdown', () => unlockSound())
  next.addEventListener('click', () => {
    next.hidden = true
    onNext()
  })
  again.addEventListener('click', () => {
    finish.hidden = true
    stage.hidden = false
    onAgain()
  })

  return {
    root,
    stage,
    setStars(done) {
      starEls.forEach((s, i) => s.classList.toggle('is-lit', i < done))
    },
    showNext() {
      next.hidden = false
      playStep()
    },
    hideNext() {
      next.hidden = true
    },
    showFinish() {
      stage.hidden = true
      next.hidden = true
      finish.hidden = false
      playCheer()
    },
    resetFinish() {
      finish.hidden = true
      stage.hidden = false
    },
  }
}

// Shakes an element once to say "not that one", without any sound of failure.
export function wiggle(el) {
  el.classList.remove('is-wiggle')
  // Reading layout restarts the animation when the same element is wiggled twice in a row.
  void el.offsetWidth
  el.classList.add('is-wiggle')
}

export function stopGameAudio() {
  stopSpeech()
}
