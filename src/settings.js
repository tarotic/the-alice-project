// Which tabs are shown. Pure functions only, so the rules are tested without a browser.
// A choice the parent made is kept as { [toolId]: true | false }. A tool with no choice yet
// follows its default: shown, unless the tool says it starts hidden (new games ship hidden).

export function isShown(choices, tool) {
  const pick = choices[tool.id]
  if (typeof pick === 'boolean') return pick
  return tool.startsHidden !== true
}

export function setShown(choices, id, shown) {
  return { ...choices, [id]: Boolean(shown) }
}

// The tabs to show, in registry order. Never empty: with every tab turned off the first tool stays,
// so the child is never left with a blank screen.
export function shownTools(tools, choices) {
  const shown = tools.filter((t) => isShown(choices, t))
  if (shown.length === 0 && tools.length > 0) return [tools[0]]
  return shown
}

// The tab to show after a settings change: keep the current one if it is still shown,
// otherwise the first shown tab.
export function nextActive(tools, choices, activeId) {
  const shown = shownTools(tools, choices)
  if (shown.some((t) => t.id === activeId)) return activeId
  return shown[0]?.id ?? null
}

// Reads saved text back into choices. Anything that is not a plain map of booleans is ignored,
// so a damaged save can only fall back to the defaults.
export function parseChoices(text) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch (e) {
    return {}
  }
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out = {}
  for (const [k, v] of Object.entries(raw)) if (typeof v === 'boolean') out[k] = v
  return out
}

export function serializeChoices(choices) {
  return JSON.stringify(choices)
}
