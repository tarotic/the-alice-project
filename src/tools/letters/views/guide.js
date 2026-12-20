export const GUIDE_COLOUR = 'rgba(255,255,255,0.28)'
// Lines already traced in a step-by-step drawing: fainter and thinner, so the current one stands out.
export const DONE_GUIDE_COLOUR = 'rgba(255,255,255,0.12)'
// Where to start: a green dot on each stroke, numbered when there is more than one stroke,
// with a small arrow showing which way the stroke goes.
export const START_COLOUR = '#3DDC84'
export const ARROW_COLOUR = 'rgba(255,255,255,0.75)'
// Two start dots closer than this (in 0..100 units) would sit on top of each other.
export const MARKER_GAP = 11

// The point about `dist` units along a stroke from its start, and the direction there.
export function pointAlong(stroke, dist) {
  let left = dist
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1]
    const b = stroke[i]
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    if (len === 0) continue
    if (len >= left || i === stroke.length - 1) {
      const t = Math.min(1, left / len)
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: (b.x - a.x) / len, dy: (b.y - a.y) / len }
    }
    left -= len
  }
  return null
}

function strokeLength(stroke) {
  let total = 0
  for (let i = 1; i < stroke.length; i++) total += Math.hypot(stroke[i].x - stroke[i - 1].x, stroke[i].y - stroke[i - 1].y)
  return total
}

// One start dot per stroke. A dot that would land on an earlier one moves a little way along its
// own stroke (so it still says "start here, go this way"). `at` is how far along it sits.
export function startMarkers(strokes) {
  const placed = []
  for (const s of strokes) {
    let spot = { x: s[0].x, y: s[0].y, at: 0 }
    const clash = (p) => placed.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < MARKER_GAP)
    if (clash(spot)) {
      const length = strokeLength(s)
      for (let d = 4; d <= length; d += 2) {
        const p = pointAlong(s, d)
        if (p !== null && !clash(p)) { spot = { x: p.x, y: p.y, at: d }; break }
      }
    }
    placed.push(spot)
  }
  return placed
}

function drawArrow(ctx, stroke, from, k) {
  // Short strokes (the dot on an i) get no arrow: there is no direction to show.
  if (strokeLength(stroke) < from + 14) return
  const p = pointAlong(stroke, from + 11)
  if (p === null) return
  const size = 3.2 * k
  const x = p.x * k
  const y = p.y * k
  ctx.beginPath()
  ctx.moveTo(x + p.dx * size, y + p.dy * size)
  ctx.lineTo(x - p.dx * size - p.dy * size, y - p.dy * size + p.dx * size)
  ctx.lineTo(x - p.dx * size + p.dy * size, y - p.dy * size - p.dx * size)
  ctx.closePath()
  ctx.fill()
}

function drawLine(ctx, s, k) {
  ctx.beginPath()
  s.forEach((p, i) => (i ? ctx.lineTo(p.x * k, p.y * k) : ctx.moveTo(p.x * k, p.y * k)))
  ctx.stroke()
}

// `step` is for step-by-step drawings: strokes before it are drawn as done, the stroke at it is
// the one to trace now (the only one with a start dot), and later strokes are not shown yet.
// Without a step, every stroke is shown, each with its start dot.
export function drawGuide(ctx, glyph, sizePx, step = null) {
  const k = sizePx / 100
  const stepped = Number.isInteger(step)
  const current = stepped ? glyph.strokes.slice(step, step + 1) : glyph.strokes
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (stepped) {
    ctx.strokeStyle = DONE_GUIDE_COLOUR
    ctx.lineWidth = 6 * k
    for (const s of glyph.strokes.slice(0, step)) drawLine(ctx, s, k)
  }
  ctx.strokeStyle = GUIDE_COLOUR
  ctx.lineWidth = 12 * k
  for (const s of current) drawLine(ctx, s, k)
  const markers = startMarkers(current)
  ctx.fillStyle = ARROW_COLOUR
  current.forEach((s, i) => drawArrow(ctx, s, markers[i].at, k))
  const numbered = current.length > 1
  markers.forEach((m, i) => {
    const x = m.x * k
    const y = m.y * k
    ctx.fillStyle = START_COLOUR
    ctx.shadowColor = START_COLOUR
    ctx.shadowBlur = 4 * k
    ctx.beginPath()
    ctx.arc(x, y, 4 * k, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
    if (numbered) {
      ctx.fillStyle = '#06210F'
      ctx.font = `bold ${Math.round(5 * k)}px system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(i + 1), x, y + 0.3 * k)
    }
  })
  ctx.restore()
}
