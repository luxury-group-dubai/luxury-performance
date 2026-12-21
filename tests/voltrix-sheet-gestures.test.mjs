import assert from 'node:assert/strict';
import test from 'node:test';
import { bindSheetGestures } from '../app/brands/voltrix/sheet-gestures.ts';

function gesture(t, scrollTop = null) {
  const sheet = new EventTarget();
  const states = [];
  const styles = new Map();
  const panel = {
    setAttribute() {}, removeAttribute() {},
    style: { setProperty: (k, v) => styles.set(k, v), removeProperty: k => styles.delete(k) },
  };
  sheet.closest = selector => {
    if (selector === '[data-film-scroll]') return scrollTop === null ? null : { scrollTop };
    return scrollTop === null ? sheet : null;
  };
  const previous = globalThis.window;
  globalThis.window = { matchMedia: () => ({ matches: true }) };
  const cleanup = bindSheetGestures(sheet, panel, open => states.push(open));
  t.after(() => {
    cleanup();
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  });
  function touch(type, y, x = 100) {
    const points = [{ clientX: x, clientY: y }];
    const event = Object.assign(new Event(type, { cancelable: true }), {
      touches: type === 'touchend' ? [] : points, changedTouches: points,
    });
    sheet.dispatchEvent(event);
    return event.defaultPrevented;
  }
  touch('touchstart', 200);
  return { touch, states, styles };
}

test('a downward touch blocks refresh before the sheet drag threshold', t => {
  const { touch, states, styles } = gesture(t);
  assert.equal(touch('touchmove', 202), true);
  assert.equal(touch('touchmove', 245), true);
  assert.equal(styles.get('--pull'), '-45px');
  touch('touchend', 245);
  assert.deepEqual(states, [false]);
  assert.equal(styles.size, 0);
});

test('swipe up expands, cancellation resets, and horizontal tab swipes stay native', t => {
  const { touch, states, styles } = gesture(t);
  assert.equal(touch('touchmove', 175), true);
  touch('touchcancel', 175);
  assert.equal(styles.size, 0);
  touch('touchstart', 200);
  assert.equal(touch('touchmove', 201, 130), false);
  touch('touchend', 201, 130);
  touch('touchstart', 200);
  assert.equal(touch('touchmove', 165), true);
  touch('touchend', 165);
  assert.deepEqual(states, [true]);
});

test('pull down at the first colour collapses the sheet, swiping up scrolls colours', t => {
  const { touch, states } = gesture(t, 0);
  assert.equal(touch('touchmove', 155), false);
  touch('touchend', 155);
  touch('touchstart', 200);
  assert.equal(touch('touchmove', 232), true);
  touch('touchend', 232);
  assert.deepEqual(states, [false]);
});

test('a downward swipe inside the colour list stays native', t => {
  const { touch, states } = gesture(t, 80);
  assert.equal(touch('touchmove', 245), false);
  touch('touchend', 245);
  assert.deepEqual(states, []);
});
