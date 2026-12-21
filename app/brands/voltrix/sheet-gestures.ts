type Point = { clientX: number; clientY: number };

export function bindSheetGestures(sheet: HTMLElement, panel: HTMLElement, setOpen: (open: boolean) => void) {
  const controller = new AbortController();
  const { signal } = controller;
  let start: Point | null = null;
  let pointer: number | null = null;
  let moved = false;
  let fromColours = false;

  function reset() {
    start = null;
    pointer = null;
    panel.removeAttribute('data-pulling');
    panel.style.removeProperty('--pull');
  }

  function begin(target: Element, point: Point) {
    moved = false;
    if (!window.matchMedia('(max-width: 539px), (max-width: 800px) and (min-height: 521px)').matches) return;
    const colours = target.closest('[data-film-scroll]');
    fromColours = !!colours;
    if (colours ? colours.scrollTop > 0 : !target.closest('[data-sheet-handle]')) return;
    start = point;
  }

  function move(point: Point, event: Event) {
    if (!start) return;
    const dy = start.clientY - point.clientY;
    const dx = start.clientX - point.clientX;
    // Leave horizontal tab scrolling and normal colour browsing to the browser.
    if (!moved && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) < 5) return;
    if (!moved && (Math.abs(dx) > Math.abs(dy) || (fromColours && dy > 0))) {
      reset();
      return;
    }
    // Block pull-to-refresh on the first vertical movement, before the drag threshold.
    if (event.cancelable) event.preventDefault();
    if (!moved && Math.abs(dy) < 5) return;
    moved = true;
    panel.setAttribute('data-pulling', '');
    panel.style.setProperty('--pull', dy + 'px');
  }

  function finish(point: Point) {
    if (!start) return;
    const dy = start.clientY - point.clientY;
    if (Math.abs(dy) >= 16 && Math.abs(dy) > Math.abs(start.clientX - point.clientX) && (!fromColours || dy < 0)) {
      moved = true;
      setOpen(dy > 0);
    }
    reset();
  }

  // A native non-passive listener can cancel the browser gesture on mobile.
  sheet.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return reset();
    begin(event.target as Element, event.touches[0]);
  }, { signal, passive: true });
  sheet.addEventListener('touchmove', event => {
    if (event.touches.length === 1) move(event.touches[0], event);
  }, { signal, passive: false });
  sheet.addEventListener('touchend', event => finish(event.changedTouches[0]), { signal });
  sheet.addEventListener('touchcancel', reset, { signal });

  // Mouse and pen use pointer capture. Touch already has its own sequence above.
  sheet.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    const target = event.target as Element;
    begin(target, event);
    if (!start) return;
    pointer = event.pointerId;
    (target.closest('button') ?? target).setPointerCapture(pointer);
  }, { signal });
  sheet.addEventListener('pointermove', event => {
    if (pointer === event.pointerId) move(event, event);
  }, { signal });
  sheet.addEventListener('pointerup', event => {
    if (pointer === event.pointerId) finish(event);
  }, { signal });
  for (const type of ['pointercancel', 'lostpointercapture'] as const) {
    sheet.addEventListener(type, event => { if (pointer === event.pointerId) reset(); }, { signal });
  }
  sheet.addEventListener('click', event => {
    if (moved && event.detail) {
      moved = false;
      event.preventDefault();
      event.stopPropagation();
    }
  }, { signal, capture: true });

  return () => {
    controller.abort();
    reset();
  };
}
