'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';

/** Measure the actual launcher and placed panel, including mobile/collision offsets. */
export function useLuperLauncherTransition(contentRef: RefObject<HTMLDivElement | null>) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);

  const measure = useCallback(() => {
    const panel = contentRef.current;
    const button = triggerRef.current;
    if (!panel || !button) return;
    const target = button.getBoundingClientRect();
    const rect = panel.getBoundingClientRect();
    const style = getComputedStyle(panel);
    // If closed during the entrance, continue from its current transform.
    const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    if (!width || !height || !target.width || !target.height) return;
    panel.style.setProperty('--luper-origin-x', `${target.left - (rect.left - matrix.e)}px`);
    panel.style.setProperty('--luper-origin-y', `${target.top - (rect.top - matrix.f)}px`);
    panel.style.setProperty('--luper-scale-x', String(target.width / width));
    panel.style.setProperty('--luper-scale-y', String(target.height / height));
    panel.style.setProperty('--luper-inverse-x', String(width / target.width));
    panel.style.setProperty('--luper-inverse-y', String(height / target.height));
    panel.style.setProperty('--luper-close-transform', style.transform === 'none' ? 'translate(0,0) scale(1,1)' : style.transform);
    panel.style.setProperty('--luper-close-radius', style.borderRadius);
  }, [contentRef]);

  const attach = useCallback((panel: HTMLDivElement | null) => {
    contentRef.current = panel;
    cancelAnimationFrame(frame.current);
    if (!panel) return;
    let attempts = 0;
    const prepare = () => {
      if (contentRef.current !== panel) return;
      // Radix positions its portal after mounting; don't animate from its offscreen staging position.
      const wrapper = panel.closest<HTMLElement>('[data-radix-popper-content-wrapper]');
      if (wrapper?.style.transform.includes('-200%') && attempts++ < 20) {
        frame.current = requestAnimationFrame(prepare);
        return;
      }
      measure();
      panel.dataset.morphReady = 'true';
    };
    frame.current = requestAnimationFrame(prepare);
  }, [contentRef, measure]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return { triggerRef, attachPanel: attach, measurePanel: measure };
}
