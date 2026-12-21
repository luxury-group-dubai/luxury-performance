import test from 'node:test';
import assert from 'node:assert/strict';
import { bindPhotoZoom, zoomView } from '../app/brands/voltrix/photo-zoom.ts';

const normal = { scale: 1, x: 0, y: 0 };
test('pinch keeps the same body detail under the moving midpoint', () => {
  const start = { scale: 100, x: 40, y: -30 };
  const end = { scale: 200, x: 50, y: -10 };
  assert.deepEqual(zoomView(normal, start, end, 390, 300, 390), { scale: 2, x: -30, y: 50 });
});
test('pinching inward cannot shrink below the original view', () => {
  assert.deepEqual(zoomView({ scale: 2, x: 40, y: 10 }, { ...normal, scale: 120 }, { ...normal, scale: 20 }, 390, 300, 390), normal);
});
test('panning is bounded and a narrow upload can fill the photo area', () => {
  assert.deepEqual(zoomView(normal, normal, { scale: 6, x: 500, y: -600 }, 150, 300, 390), { scale: 4, x: 105, y: -450 });
  const zoomed = { scale: 2, x: 0, y: 10 };
  assert.deepEqual(zoomView(zoomed, normal, { ...normal, x: 500, y: -30 }, 150, 300, 390), { scale: 2, x: 0, y: -20 });
});

test('the mobile gesture keeps native scrolling at 1x, pans after a pinch and resets on double tap', t => {
  const previous = { window: globalThis.window, ResizeObserver: globalThis.ResizeObserver };
  const media = Object.assign(new EventTarget(), { matches: true });
  globalThis.window = { matchMedia: () => media };
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  const photo = Object.assign(new EventTarget(), {
    parentElement: { clientWidth: 390 },
    style: {},
    toggleAttribute() {},
    getBoundingClientRect() {
      // Browser rectangles include the current CSS transform.
      const [x, y, scale] = this.style.transform?.match(/translate3d\(([-\d.]+)px, ([-\d.]+)px, 0\) scale\(([\d.]+)\)/)?.slice(1).map(Number) ?? [0, 0, 1];
      return { width: 390 * scale, height: 300 * scale, left: 195 * (1 - scale) + x, top: 270 - 150 * scale + y };
    },
  });
  const unbind = bindPhotoZoom(photo);
  t.after(() => {
    unbind();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  function touch(type, ...xs) {
    const points = xs.map(clientX => ({ clientX, clientY: 270 }));
    const event = Object.assign(new Event(type, { cancelable: true }), {
      touches: type === 'touchend' ? [] : points, changedTouches: points,
    });
    photo.dispatchEvent(event);
    return event.defaultPrevented;
  }
  touch('touchstart', 145);
  assert.equal(touch('touchmove', 160), false);
  touch('touchend', 160);
  touch('touchstart', 145);
  assert.equal(touch('touchstart', 145, 245), true);
  assert.equal(touch('touchmove', 95, 295), true);
  touch('touchend', 95, 295);
  assert.equal(photo.style.transform, 'translate3d(0px, 0px, 0) scale(2)');
  touch('touchstart', 195);
  assert.equal(touch('touchmove', 220), true);
  touch('touchend', 220);
  assert.equal(photo.style.transform, 'translate3d(25px, 0px, 0) scale(2)');
  for (let i = 0; i < 2; i++) {
    touch('touchstart', 195);
    touch('touchend', 195);
  }
  assert.equal(photo.style.transform, '');
});
