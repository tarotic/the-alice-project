// Tab icons: simple line drawings in a 24 by 24 box, coloured by the button's text colour.
// Each is plain inline SVG markup, with no external references.
const svg = (body) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

export const TOOL_ICONS = Object.freeze({
  timer: svg('<circle cx="12" cy="13" r="8"/><path d="M12 13V9M9 2h6"/>'),
  letters: svg('<path d="M4 20L12 4L20 20M7.5 14h9"/>'),
  shapes: svg('<path d="M12 4L21 20H3Z"/>'),
  complex: svg('<path d="M3 11L12 4L21 11"/><path d="M5 10v10h14V10M10 20v-5h4v5"/>'),
  // "What comes next?": circle, square, circle, then a dashed empty box for the missing piece.
  'pattern-pals': svg('<circle cx="7" cy="7" r="4"/><rect x="13" y="3" width="8" height="8" rx="1"/><circle cx="7" cy="17" r="4"/>  <rect x="13" y="13" width="8" height="8" rx="1" stroke-dasharray="2.5 2.5"/>'),
  // Fractal: a zigzag that repeats at a smaller scale.
  fractal: svg('<path d="M3 18L7 12L9 15L12 8L15 15L17 12L21 18"/>'),
  // Quick Look: an eye over three dots.
  'quick-look': svg('<path d="M2 9C5 4 19 4 22 9C19 14 5 14 2 9Z"/><circle cx="12" cy="9" r="2.5"/><circle cx="6" cy="19" r="1.5"/><circle cx="12" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/>'),
  // Add-It Basket: a basket with a plus above it.
  'add-it': svg('<path d="M3 12h18l-2 8H5Z"/><path d="M8 12l3-4M16 12l-3-4"/><path d="M12 2v5M9.5 4.5h5"/>'),
  // Sound Safari: an ear.
  'sound-safari': svg('<path d="M6 9a6 6 0 0 1 12 0c0 4-4 5-4 8a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0c0 1.5-2 2-2 3.5"/>'),
  // Switch Sort: two boxes with arrows swapping between them.
  'switch-sort': svg('<rect x="2" y="14" width="8" height="7" rx="1"/><rect x="14" y="14" width="8" height="7" rx="1"/><path d="M6 10C6 5 18 5 18 10M15.5 8l2.5 2.5L20.5 8"/>'),
  // Sound Train: an engine and one car, on wheels.
  'sound-train': svg('<rect x="2" y="8" width="9" height="8" rx="1"/><path d="M4 8V5h4v3"/><rect x="13" y="10" width="9" height="6" rx="1"/><path d="M11 14h2"/><circle cx="5" cy="19" r="2"/><circle cx="9" cy="19" r="2"/><circle cx="16" cy="19" r="2"/><circle cx="20" cy="19" r="2"/>'),
})

export function toolIcon(id) {
  return TOOL_ICONS[id] ?? ''
}

// The parent's settings button: a gear. Opened by press-and-hold, so a quick tap does nothing.
export const SETTINGS_ICON = svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7"/>')
