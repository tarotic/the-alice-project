export const RING_RADIUS = 54;
export const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function getRingArc(progress) {
  const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const drawnLength = RING_CIRCUMFERENCE * p;
  return {
    circumference: RING_CIRCUMFERENCE,
    drawnLength,
    dashArray: `${drawnLength} ${RING_CIRCUMFERENCE}`,
  };
}

// The comet that rides on the tip of the arc. The arc starts at the top and runs clockwise,
// so the tip sits at angle -90deg + 360deg * progress, on the ring's centre line (60, 60, r 54).
// `visible` is false at 0, where there is no arc for the comet to lead.
export function getRingHead(progress) {
  const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const angle = -Math.PI / 2 + 2 * Math.PI * p;
  const x = 60 + RING_RADIUS * Math.cos(angle);
  const y = 60 + RING_RADIUS * Math.sin(angle);
  return { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, visible: p > 0 };
}
