export const GUIDE_COLOUR = 'rgba(255,255,255,0.28)'
// Where to start: a green dot on the first point of every stroke, numbered when there is more
// than one stroke, with a small arrow showing which way the stroke goes.
export const START_COLOUR = '#3DDC84'
export const ARROW_COLOUR = 'rgba(255,255,255,0.75)'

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

function drawArrow(ctx, stroke, k) {
  // Short strokes (the dot on an i) get no arrow: there is no direction to show.
  if (strokeLength(stroke) < 14) return
  const p = pointAlong(stroke, 11)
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

export function drawGuide(ctx, glyph, sizePx) {
  const k = sizePx / 100
  ctx.save()
  ctx.strokeStyle = GUIDE_COLOUR
  ctx.lineWidth = 12 * k
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const s of glyph.strokes) {
    ctx.beginPath()
    s.forEach((p, i) => (i ? ctx.lineTo(p.x * k, p.y * k) : ctx.moveTo(p.x * k, p.y * k)))
    ctx.stroke()
  }
  ctx.fillStyle = ARROW_COLOUR
  for (const s of glyph.strokes) drawArrow(ctx, s, k)
  const numbered = glyph.strokes.length > 1
  glyph.strokes.forEach((s, i) => {
    if (s.length === 0) return
    const x = s[0].x * k
    const y = s[0].y * k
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
