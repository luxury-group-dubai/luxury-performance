import { useEffect, type RefObject } from 'react';

// Native popovers paint above every z-index, including the sticky navigation.
export function useCatalogueDropdown(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const menu = ref.current;
    const header = document.querySelector('.site-header');
    if (!menu || !header) return;

    const finder = menu.closest('#parts')?.parentElement?.querySelector('[data-sticky-finder]');
    const checkPosition = () => {
      const bottom = Math.max(header.getBoundingClientRect().bottom, finder?.getBoundingClientRect().bottom ?? 0);
      if (header.classList.contains('menu-is-open') ||
          menu.getBoundingClientRect().top < bottom) {
        menu.hidePopover();
      }
    };
    const observer = new MutationObserver(checkPosition);
    function stop() {
      observer.disconnect();
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
    }
    const toggle = () => {
      if (!menu.matches(':popover-open')) return stop();
      observer.observe(header, { attributes: true, attributeFilter: ['class'] });
      window.addEventListener('scroll', checkPosition, { passive: true });
      window.addEventListener('resize', checkPosition);
      checkPosition();
    };
    menu.addEventListener('toggle', toggle);
    return () => {
      menu.removeEventListener('toggle', toggle);
      stop();
    };
  }, [ref]);
}
