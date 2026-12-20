// Finish chime, made with Web Audio (no audio files, nothing fetched).
// Mobile browsers only allow sound after a tap, so unlockSound() must run inside a click handler.

let ctx = null;

export function unlockSound() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) {
    ctx = null;
  }
}

// One soft bell note: a sine with a quick rise and a gentle fade.
function note(at, freq, length = 0.45, peak = 0.35) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

// The rumble of the rocket leaving: a short burst of filtered noise that sweeps up and fades.
function whoosh(at) {
  const length = 1.6;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(180, at);
  filter.frequency.exponentialRampToValueAtTime(1800, at + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.25, at + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(at);
  src.stop(at + length);
}

// Finish: a rising three-note chime (C, E, G) with the rocket's whoosh underneath.
export function playRing() {
  if (!ctx || ctx.state !== 'running') return;
  try {
    const t0 = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => note(t0 + i * 0.18, freq, 0.6));
  } catch (e) {
    // Sound is a bonus; never let it break the timer.
  }
  try {
    whoosh(ctx.currentTime);
  } catch (e) {
    // Older browsers without noise buffers just get the chime.
  }
}

// A happy sparkle for a finished tracing: four quick notes going up.
export function playCheer() {
  try {
    if (!ctx || ctx.state !== 'running') return;
    const t0 = ctx.currentTime;
    [659.25, 783.99, 987.77, 1318.51].forEach((freq, i) => note(t0 + i * 0.09, freq, 0.35, 0.25));
  } catch (e) {
    // Sound is a bonus.
  }
}

// A single bright note when one step of a step-by-step drawing is finished.
export function playStep() {
  try {
    if (!ctx || ctx.state !== 'running') return;
    note(ctx.currentTime, 880, 0.25, 0.2);
  } catch (e) {
    // Sound is a bonus.
  }
}
