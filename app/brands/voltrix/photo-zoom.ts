type View = { scale: number; x: number; y: number };
const initial: View = { scale: 1, x: 0, y: 0 };

// Points are relative to the centre of the untransformed photo.
export function zoomView(view: View, start: View, next: View, width: number, height: number, frameWidth: number): View {
  const scale = Math.max(1, Math.min(4, view.scale * next.scale / start.scale));
  const offset = (before: number, after: number, pan: number, limit: number) =>
    Math.min(limit, Math.max(-limit, after - (before - pan) * scale / view.scale));
  return {
    scale,
    x: offset(start.x, next.x, view.x, Math.max(0, (width * scale - frameWidth) / 2)),
    y: offset(start.y, next.y, view.y, height * (scale - 1) / 2),
  };
}

export function bindPhotoZoom(photo: HTMLElement) {
  const frame = photo.parentElement!;
  const phone = window.matchMedia('(max-width: 800px), (min-width: 540px) and (max-width: 1000px) and (max-height: 520px)');
  const controller = new AbortController();
  const { signal } = controller;
  let view = initial;
  let gesture: { start: View; view: View; cx: number; cy: number; width: number; height: number; frameWidth: number } | null = null;
  let lastTap: { x: number; y: number; time: number } | null = null;
  let tap = false;

  function render(next: View) {
    view = next;
    photo.toggleAttribute('data-zoomed', view.scale > 1);
    photo.style.transform = view.scale > 1 ? `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})` : '';
  }

  function reset() {
    gesture = lastTap = null;
    render(initial);
  }

  function point(touches: TouchList, cx: number, cy: number) {
    const a = touches[0], b = touches[1] ?? a;
    return {
      x: (a.clientX + b.clientX) / 2 - cx,
      y: (a.clientY + b.clientY) / 2 - cy,
      scale: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
    };
  }

  function begin(touches: TouchList) {
    gesture = null;
    if (!phone.matches || !touches.length || touches.length > 2) return;
    const rect = photo.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 - view.x;
    const cy = rect.top + rect.height / 2 - view.y;
    gesture = { start: point(touches, cx, cy), view, cx, cy,
      width: rect.width / view.scale, height: rect.height / view.scale, frameWidth: frame.clientWidth };
  }

  photo.addEventListener('touchstart', event => {
    begin(event.touches);
    tap = event.touches.length === 1;
    if (!tap) lastTap = null;
    if (gesture && !tap && event.cancelable) event.preventDefault();
  }, { signal, passive: false });

  photo.addEventListener('touchmove', event => {
    if (!gesture) return;
    const { start, view: base, cx, cy, width, height, frameWidth } = gesture;
    const next = point(event.touches, cx, cy);
    if (Math.hypot(next.x - start.x, next.y - start.y) > 6) tap = false;
    // A single finger still scrolls or refreshes the page at normal size.
    if (event.touches.length === 1 && base.scale === 1) return;
    if (event.cancelable) event.preventDefault();
    render(zoomView(base, start, next, width, height, frameWidth));
  }, { signal, passive: false });

  photo.addEventListener('touchend', event => {
    if (gesture && tap && !event.touches.length) {
      const { clientX: x, clientY: y } = event.changedTouches[0];
      if (lastTap && event.timeStamp - lastTap.time < 320 && Math.hypot(x - lastTap.x, y - lastTap.y) < 30) {
        if (event.cancelable) event.preventDefault();
        const { start, width, height, frameWidth } = gesture;
        render(view.scale > 1 ? initial : zoomView(view, start, { ...start, scale: 2 }, width, height, frameWidth));
        lastTap = null;
      } else lastTap = { x, y, time: event.timeStamp };
    }
    tap = false;
    begin(event.touches);
  }, { signal, passive: false });
  photo.addEventListener('touchcancel', () => { gesture = lastTap = null; }, { signal });
  phone.addEventListener('change', reset, { signal });
  const resize = new ResizeObserver(reset);
  resize.observe(photo);
  return () => {
    resize.disconnect();
    controller.abort();
    reset();
  };
}
