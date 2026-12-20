import { createTimer, setDuration, start, pause, resume, reset, tick, parseCustomDuration,
         justFinished, DEFAULT_DURATION_SECONDS } from '../../timer.js';
import { getScreen } from '../../screen.js';
import { getRingArc, getRingHead } from '../../views/ring.js';
import { RING_COLOURS, DEFAULT_RING_COLOUR } from '../../colours.js';
import { unlockSound, playRing } from '../../sound.js';
import { WHEEL_MINUTES_MAX, WHEEL_SECONDS_MAX, indexFromOffset, offsetFromIndex, clampIndex,
         stepIndex, keyDelta, wheelValues, positionsFromSeconds, scrollBehaviour } from '../../wheel.js';

// The timer as a tool. Its markup is static in index.html (#timer-tool). The first mount adopts
// that markup; later mounts move the same node back in. The timer state lives at module level,
// so it survives switches. A running timer is paused when the tool is unmounted, so it never
// runs while another tool is shown.
export const TIMER_ROOT_ID = 'timer-tool';

const $ = (id) => document.getElementById(id);

// A wheel counts as settled once its scroll position has not moved for this many frames (about 100 ms).
const WHEEL_STILL_FRAMES = 6;
const motion = (query) => window.matchMedia(query);

// State that persists across mounts.
let timer = createTimer(DEFAULT_DURATION_SECONDS);
let frameId = null;
let ringColour = DEFAULT_RING_COLOUR;
// The minute and second wheels open only after a tap on Custom; the four presets cover most uses.
let customOpen = false;

// Adopted markup (set once, on the first mount).
let root = null;
let timeEl = null;
let doneEl = null;
let ringEl = null;
let arcEl = null;
let presetsEl = null;
let customEl = null;
let startEl = null;
let pauseEl = null;
let resumeEl = null;
let resetEl = null;
let rocketEl = null;
let cometEl = null;
let coloursEl = null;
let presetButtons = [];
let customBtn = null;
let wheels = null;

// Per-mount values.
let mountedHost = null;
let controller = null;

function buildSwatches() {
  for (const c of RING_COLOURS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.dataset.colour = c.hex;
    b.setAttribute('aria-label', c.name);
    b.style.background = c.hex;
    coloursEl.append(b);
  }
}

function renderColours() {
  document.documentElement.style.setProperty('--ring-running', ringColour);
  for (const b of coloursEl.children) {
    b.setAttribute('aria-pressed', String(b.dataset.colour === ringColour));
  }
}

// Each wheel: a scroll list of values, snapping one value to the centre. Built once.
function makeWheel(elId, listId, max) {
  const w = { el: $(elId), list: $(listId), max, value: 0, frame: null, lastTop: 0, still: 0 };
  for (const v of wheelValues(max)) {
    const li = document.createElement('li');
    li.dataset.index = String(v);
    li.textContent = String(v).padStart(2, '0');
    w.list.append(li);
  }
  return w;
}

function adopt() {
  const found = $(TIMER_ROOT_ID);
  if (found === null) throw new Error('timer markup #timer-tool not found');
  root = found;
  timeEl = $('time-text');
  doneEl = $('done-text');
  ringEl = $('ring');
  arcEl = $('ring-arc');
  presetsEl = $('presets');
  customEl = $('custom');
  startEl = $('start-btn');
  pauseEl = $('pause-btn');
  resumeEl = $('resume-btn');
  resetEl = $('reset-btn');
  rocketEl = $('rocket');
  cometEl = $('ring-comet');
  coloursEl = $('colours');
  presetButtons = Array.from(presetsEl.querySelectorAll('button'));
  customBtn = document.createElement('button');
  customBtn.type = 'button';
  customBtn.className = 'preset preset-custom';
  customBtn.textContent = 'Custom';
  customBtn.setAttribute('aria-expanded', 'false');
  presetsEl.append(customBtn);
  buildSwatches();
  wheels = {
    min: makeWheel('wheel-min', 'list-min', WHEEL_MINUTES_MAX),
    sec: makeWheel('wheel-sec', 'list-sec', WHEEL_SECONDS_MAX),
  };
}

function highlight(w, index) {
  for (const li of w.list.children) {
    li.classList.toggle('is-centre', Number(li.dataset.index) === index);
  }
  w.el.setAttribute('aria-valuenow', String(index));
}

function setWheel(w, index, animate) {
  w.value = clampIndex(index, w.max);
  highlight(w, w.value);
  w.el.scrollTo({ top: offsetFromIndex(w.value), behavior: animate ? scrollBehaviour(motion) : 'instant' });
}

function onWheelScroll(w) {
  highlight(w, indexFromOffset(w.el.scrollTop, w.max));
  w.still = 0;
  if (w.frame === null) w.frame = requestAnimationFrame(() => checkWheel(w));
}

// Runs each frame while the wheel moves; settles once it has been still long enough.
function checkWheel(w) {
  w.frame = null;
  const top = w.el.scrollTop;
  if (top === w.lastTop) w.still += 1;
  else w.still = 0;
  w.lastTop = top;
  if (w.still >= WHEEL_STILL_FRAMES) {
    settleWheel(w);
    return;
  }
  w.frame = requestAnimationFrame(() => checkWheel(w));
}

// Once the wheel stops, snap it onto its nearest value and apply that value.
function settleWheel(w) {
  setWheel(w, indexFromOffset(w.el.scrollTop, w.max), false);
  applyCustom();
}

function onWheelKey(w, e) {
  const delta = keyDelta(e.key);
  if (delta === 0) return;
  e.preventDefault();
  setWheel(w, stepIndex(w.value, delta, w.max), true);
  applyCustom();
}

// Show the timer's current duration on the wheels (after presets, after reset, and on every mount).
function syncWheelsToTimer() {
  const p = positionsFromSeconds(Math.round(timer.durationMs / 1000));
  setWheel(wheels.min, p.minutes, false);
  setWheel(wheels.sec, p.seconds, false);
}

function render() {
  const s = getScreen(timer);
  timeEl.textContent = s.timeText;
  doneEl.hidden = !s.showDone;
  arcEl.setAttribute('stroke-dasharray', getRingArc(s.fraction).dashArray);
  ringEl.classList.toggle('is-finished', s.ringTone === 'finished');
  renderComet(s);
  renderCountdown(s);
  // One attribute drives the launch scene (smoke, pad, warp stars, sparks): see styles.css.
  root.dataset.phase = s.rocketPhase;
  rocketEl.toggleAttribute('hidden', s.rocketPhase === 'hidden');
  rocketEl.classList.toggle('is-prep', s.rocketPhase === 'prep');
  rocketEl.classList.toggle('is-launch', s.rocketPhase === 'launch');
  presetsEl.hidden = !s.controls.presets;
  customEl.hidden = !s.controls.custom || !customOpen;
  for (const b of presetButtons) {
    b.disabled = s.durationLocked;
    b.setAttribute('aria-pressed', String(!customOpen && Number(b.dataset.presetSeconds) * 1000 === timer.durationMs));
  }
  customBtn.disabled = s.durationLocked;
  customBtn.setAttribute('aria-pressed', String(customOpen));
  customBtn.setAttribute('aria-expanded', String(customOpen));
  startEl.hidden = !s.controls.start;
  pauseEl.hidden = !s.controls.pause;
  resumeEl.hidden = !s.controls.resume;
  resetEl.hidden = !s.controls.reset;
}

// The comet rides on the tip of the arc. It hides once the arc is gone.
function renderComet(s) {
  if (cometEl === null) return;
  const head = getRingHead(s.fraction);
  cometEl.setAttribute('transform', `translate(${head.x} ${head.y})`);
  cometEl.toggleAttribute('hidden', !head.visible || s.status === 'finished');
}

// In the final 10 seconds the numbers pop once a second. Two identical animations take turns
// (odd and even seconds), so each new second starts the pop again without touching layout.
function renderCountdown(s) {
  const counting = s.rocketPhase === 'prep';
  const odd = counting && Number(s.timeText.slice(-1)) % 2 === 1;
  timeEl.classList.toggle('is-final', s.rocketPhase === 'prep' || s.rocketPhase === 'ready');
  timeEl.classList.toggle('tick-odd', odd);
  timeEl.classList.toggle('tick-even', counting && !odd);
}

// Every timer change goes through here so the finish chime plays exactly once.
function setTimer(next) {
  const prev = timer;
  timer = next;
  if (justFinished(prev, next)) playRing();
}

function onFrame() {
  frameId = null;
  setTimer(tick(timer, Date.now()));
  render();
  if (timer.status === 'running') frameId = requestAnimationFrame(onFrame);
}

function ensureFrameLoop() {
  if (frameId === null && timer.status === 'running') frameId = requestAnimationFrame(onFrame);
}

function apply(next) {
  setTimer(next);
  render();
  ensureFrameLoop();
}

// The wheels' values become the custom duration. 0:00 is rejected, so nothing changes.
function applyCustom() {
  const s = parseCustomDuration(String(wheels.min.value), String(wheels.sec.value));
  if (s !== null) apply(setDuration(timer, s));
}

// Adds every listener of the timer. All of them end with the signal, so one abort removes them all.
function wire(signal) {
  for (const b of coloursEl.children) {
    b.addEventListener('click', () => {
      ringColour = b.dataset.colour;
      renderColours();
    }, { signal });
  }
  for (const w of [wheels.min, wheels.sec]) {
    for (const li of w.list.children) {
      li.addEventListener('click', () => {
        setWheel(w, Number(li.dataset.index), true);
        applyCustom();
      }, { signal });
    }
    w.el.addEventListener('scroll', () => onWheelScroll(w), { signal });
    w.el.addEventListener('keydown', (e) => onWheelKey(w, e), { signal });
  }
  customBtn.addEventListener('click', () => {
    customOpen = !customOpen;
    render();
    // The wheels were hidden, so put them on the current time now that they can be seen.
    if (customOpen) {
      syncWheelsToTimer();
      // On a short screen the wheels open below the fold, so bring them into view.
      if (typeof customEl.scrollIntoView === 'function') customEl.scrollIntoView({ block: 'nearest', behavior: scrollBehaviour(motion) });
    }
  }, { signal });
  for (const b of presetButtons) {
    b.addEventListener('click', () => {
      customOpen = false;
      apply(setDuration(timer, Number(b.dataset.presetSeconds)));
      syncWheelsToTimer();
    }, { signal });
  }
  // Start and Resume are taps, so they are the places to unlock sound on phones.
  startEl.addEventListener('click', () => { unlockSound(); apply(start(timer, Date.now())); }, { signal });
  pauseEl.addEventListener('click', () => apply(pause(timer, Date.now())), { signal });
  resumeEl.addEventListener('click', () => { unlockSound(); apply(resume(timer, Date.now())); }, { signal });
  resetEl.addEventListener('click', () => {
    apply(reset(timer));
    syncWheelsToTimer();
  }, { signal });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      setTimer(tick(timer, Date.now()));
      render();
      ensureFrameLoop();
    }
  }, { signal });
}

function mount(host) {
  if (mountedHost !== null) return;
  if (root === null) adopt();
  host.replaceChildren(root);
  mountedHost = host;
  controller = new AbortController();
  wire(controller.signal);
  renderColours();
  render();
  syncWheelsToTimer();
  ensureFrameLoop();
}

function unmount() {
  if (mountedHost === null) return;
  // A running timer is paused with its exact remaining time. Other states are left as they are.
  if (timer.status === 'running') setTimer(pause(timer, Date.now()));
  controller.abort();
  controller = null;
  if (frameId !== null) {
    cancelAnimationFrame(frameId);
    frameId = null;
  }
  for (const w of [wheels.min, wheels.sec]) {
    if (w.frame !== null) cancelAnimationFrame(w.frame);
    w.frame = null;
    w.still = 0;
  }
  mountedHost.replaceChildren();
  mountedHost = null;
}

function getState() {
  return timer;
}

export const timerTool = { id: 'timer', label: 'Timer', mount, unmount, getState };
