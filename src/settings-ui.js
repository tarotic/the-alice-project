// The parent's settings: a gear at the end of the tab bar. Holding it for a second opens a panel
// with an on/off switch per tab. A quick tap only shows a hint to hold, so a child can't wander in.
import { SETTINGS_ICON, toolIcon } from './icons.js'
import { PARENT_HOLD_MS } from './tools/letters/parent-hold.js'
import { isShown, setShown } from './settings.js'
import { englishVoices, currentVoiceName, onVoicesChanged, say } from './games/speech.js'

const mk = (tag, cls, text) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text) e.textContent = text
  return e
}

export function mountSettings({ bar, tools, getChoices, onChange, getVoiceName, onVoiceChange }) {
  const gear = mk('button', 'tab settings-tab')
  gear.type = 'button'
  gear.innerHTML = SETTINGS_ICON
  const name = mk('span', 'sr-only', 'Settings (hold to open)')
  gear.append(name)
  gear.title = 'Settings: hold to open'
  bar.appendChild(gear)

  const hint = mk('div', 'settings-hint', 'Hold to open settings')
  hint.hidden = true
  document.body.appendChild(hint)

  const modal = mk('div', 'settings-modal')
  modal.hidden = true
  const panel = mk('div', 'settings-panel')
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-modal', 'true')
  panel.setAttribute('aria-label', 'Settings')
  const title = mk('h2', 'settings-title', 'Tabs')
  const help = mk('p', 'settings-help', 'Choose which tabs show in the bar.')
  const list = mk('div', 'settings-list')
  const done = mk('button', 'settings-done', 'Done')
  done.type = 'button'
  // Voice for the games: automatic (a soft female English voice when the device has one) or a pick.
  const voiceTitle = mk('h2', 'settings-title settings-subtitle', 'Voice')
  const voiceRow = mk('div', 'settings-voice-row')
  const voiceSel = mk('select', 'settings-voice')
  voiceSel.setAttribute('aria-label', 'Voice')
  const tryIt = mk('button', 'settings-try', '▶')
  tryIt.type = 'button'
  tryIt.setAttribute('aria-label', 'Try the voice')
  voiceRow.append(voiceSel, tryIt)
  const voiceNote = mk('p', 'settings-help settings-voice-note')
  panel.append(title, help, list, voiceTitle, voiceRow, voiceNote, done)

  function fillVoices() {
    const voices = englishVoices()
    const picked = getVoiceName()
    const auto = mk('option', '', 'Automatic' + (currentVoiceName() && !picked ? ': ' + currentVoiceName() : ''))
    auto.value = ''
    const options = [auto]
    for (const v of voices) {
      const o = mk('option', '', v.name)
      o.value = v.name
      options.push(o)
    }
    voiceSel.replaceChildren(...options)
    voiceSel.value = picked && voices.some((v) => v.name === picked) ? picked : ''
    voiceNote.textContent = voices.length <= 1
      ? 'This device offers one voice to web pages. On Android, change it in the phone settings: Text-to-speech output, then Speech Services by Google, then Install voice data.'
      : 'Automatic picks a soft female voice when there is one.'
  }
  voiceSel.addEventListener('change', () => {
    onVoiceChange(voiceSel.value || null)
    fillVoices()
    say('Hi! Let\'s play.', 'buh, aah, tuh. bat!')
  })
  tryIt.addEventListener('click', () => say('Hi! Let\'s play.', 'buh, aah, tuh. bat!'))
  onVoicesChanged(() => {
    if (!modal.hidden) fillVoices()
  })
  modal.append(panel)
  document.body.appendChild(modal)

  const switches = new Map()
  for (const tool of tools) {
    const row = mk('div', 'settings-row')
    const icon = mk('span', 'settings-icon')
    icon.innerHTML = toolIcon(tool.id)
    const label = mk('span', 'settings-label', tool.label)
    const sw = mk('button', 'settings-switch')
    sw.type = 'button'
    sw.setAttribute('role', 'switch')
    sw.setAttribute('aria-label', tool.label)
    sw.addEventListener('click', () => {
      const on = sw.getAttribute('aria-checked') !== 'true'
      onChange(setShown(getChoices(), tool.id, on))
      refresh()
    })
    row.append(icon, label, sw)
    list.append(row)
    switches.set(tool.id, sw)
  }

  function refresh() {
    const choices = getChoices()
    for (const tool of tools) {
      const on = isShown(choices, tool)
      const sw = switches.get(tool.id)
      sw.setAttribute('aria-checked', String(on))
      sw.textContent = on ? 'On' : 'Off'
    }
  }

  function open() {
    refresh()
    fillVoices()
    hint.hidden = true
    modal.hidden = false
    done.focus()
  }
  function close() {
    modal.hidden = true
    gear.focus()
  }
  done.addEventListener('click', close)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) close()
  })

  // Press and hold: the gear glows and turns for one second, then the panel opens.
  // Timing runs on animation frames (the app uses no timers), with the same hold time as the
  // tracing tools' Parent button.
  let holdStart = null
  let holdFrame = 0
  let hintUntil = 0
  let hintFrame = 0
  const stopHold = () => {
    cancelAnimationFrame(holdFrame)
    holdFrame = 0
    holdStart = null
    gear.classList.remove('is-holding')
  }
  const watchHold = () => {
    if (holdStart === null) return
    if (performance.now() - holdStart >= PARENT_HOLD_MS) {
      stopHold()
      open()
      return
    }
    holdFrame = requestAnimationFrame(watchHold)
  }
  const watchHint = () => {
    if (performance.now() >= hintUntil) {
      hint.hidden = true
      return
    }
    hintFrame = requestAnimationFrame(watchHint)
  }
  const showHint = () => {
    hint.hidden = false
    hintUntil = performance.now() + 1600
    cancelAnimationFrame(hintFrame)
    hintFrame = requestAnimationFrame(watchHint)
  }
  gear.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    stopHold()
    holdStart = performance.now()
    gear.classList.add('is-holding')
    holdFrame = requestAnimationFrame(watchHold)
  })
  gear.addEventListener('pointerup', () => {
    // Let go too early: nothing opens, and a hint says to hold.
    if (holdStart !== null) showHint()
    stopHold()
  })
  gear.addEventListener('pointerleave', stopHold)
  gear.addEventListener('pointercancel', stopHold)
  gear.addEventListener('contextmenu', (e) => e.preventDefault())
  // Keyboard users (a parent at a computer) open it directly.
  gear.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      open()
    }
  })

  return { open, close, refresh }
}
