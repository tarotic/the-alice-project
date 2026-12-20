import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRingArc, RING_CIRCUMFERENCE } from '../../src/views/ring.js';
import { createTimer, start, tick } from '../../src/timer.js';
import { getScreen } from '../../src/screen.js';

test('AC16 arc length follows progress', () => {
  assert.equal(getRingArc(1).drawnLength, RING_CIRCUMFERENCE);
  assert.equal(getRingArc(0.5).drawnLength, RING_CIRCUMFERENCE / 2);
  assert.equal(getRingArc(0).drawnLength, 0);
  assert.equal(getRingArc(-1).drawnLength, 0);
  assert.equal(getRingArc(2).drawnLength, RING_CIRCUMFERENCE);
  assert.equal(getRingArc(NaN).drawnLength, 0);
  const a = getRingArc(0.25);
  assert.ok(a.dashArray.startsWith(String(a.drawnLength)));
  assert.equal(a.circumference, RING_CIRCUMFERENCE);
});

test('AC21 finished arc is empty', () => {
  const finished = tick(start(createTimer(10), 0), 10000);
  assert.equal(getRingArc(getScreen(finished).fraction).drawnLength, 0);
});

test('the comet sits on the tip of the arc: top at full, right at three quarters, hidden at zero', async () => {
  const { getRingHead } = await import('../../src/views/ring.js');
  const close = (a, b) => Math.abs(a - b) < 0.01;
  const full = getRingHead(1);
  assert.ok(close(full.x, 60) && close(full.y, 6) && full.visible);
  const quarter = getRingHead(0.25);
  assert.ok(close(quarter.x, 114) && close(quarter.y, 60));
  const half = getRingHead(0.5);
  assert.ok(close(half.x, 60) && close(half.y, 114));
  assert.equal(getRingHead(0).visible, false);
  for (const bad of [NaN, -1, 2, Infinity]) {
    const h = getRingHead(bad);
    assert.ok(Number.isFinite(h.x) && Number.isFinite(h.y));
  }
});
