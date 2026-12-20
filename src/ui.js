import './tools/index.js'
import { listTools } from './registry.js'
import { createSwitchState, performSwitch } from './switcher.js'
import { toolIcon } from './icons.js'
import { shownTools, nextActive } from './settings.js'
import { loadChoices, saveChoices, loadVoiceName, saveVoiceName } from './settings-store.js'
import { setVoiceName } from './games/speech.js'
import { mountSettings } from './settings-ui.js'

const bar = document.getElementById('switcher')
const toolArea = document.getElementById('tool-area')
let state = createSwitchState()
let choices = loadChoices()
let voiceName = loadVoiceName()
setVoiceName(voiceName)
const buttons = new Map()

function trySwitch(id) {
  try {
    state = performSwitch(state, id, toolArea)
  } catch (err) {
    console.error(err)
    state = err.state ?? createSwitchState()
  }
  refresh()
}

function refresh() {
  for (const [id, b] of buttons) b.setAttribute('aria-pressed', String(id === state.activeId))
  toolArea.dataset.tool = state.activeId ?? ''
}

// Shows only the tabs the parent turned on, and moves off the current tab if it was turned off.
function applyChoices() {
  const shown = new Set(shownTools(listTools(), choices).map((t) => t.id))
  for (const [id, b] of buttons) b.hidden = !shown.has(id)
  const target = nextActive(listTools(), choices, state.activeId)
  if (target !== null && target !== state.activeId) trySwitch(target)
}

for (const tool of listTools()) {
  const b = document.createElement('button')
  b.type = 'button'
  b.classList.add('tab')
  // The visible tab is an icon. The label stays as screen-reader text and as a hover tooltip.
  const icon = toolIcon(tool.id)
  b.innerHTML = icon
  const name = document.createElement('span')
  name.textContent = tool.label
  if (icon) name.className = 'sr-only'
  b.append(name)
  b.title = tool.label
  b.addEventListener('click', () => {
    trySwitch(tool.id)
  })
  buttons.set(tool.id, b)
  bar.appendChild(b)
}

mountSettings({
  bar,
  tools: listTools(),
  getChoices: () => choices,
  onChange(next) {
    choices = next
    saveChoices(choices)
    applyChoices()
  },
  getVoiceName: () => voiceName,
  onVoiceChange(name) {
    voiceName = name
    saveVoiceName(name)
    setVoiceName(name)
  },
})

applyChoices()
// Fallback if nothing was picked above: the first tool (the timer).
if (state.activeId === null) trySwitch(listTools()[0].id)
