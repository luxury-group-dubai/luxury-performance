'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Search } from '@/components/icons';
import s from './header-search.module.css';

const subscribe = () => () => {};
const mac = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function HeaderSearch({ open, onOpen, onClose }: { open: boolean; onOpen: () => void; onClose: () => void }) {
  const apple = useSyncExternalStore(subscribe, mac, () => false);
  const shortcut = apple ? '⌘ K' : 'Ctrl K';
  useEffect(() => {
    function shortcutKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey ||
          !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (!open && document.querySelector('dialog[open]:not(#mobile-navigation)')) return;
      event.preventDefault();
      if (!event.repeat) (open ? onClose : onOpen)();
    }
    document.addEventListener('keydown', shortcutKey);
    return () => document.removeEventListener('keydown', shortcutKey);
  }, [open, onOpen, onClose]);

  return <button type="button" aria-label="Search" title={'Search · ' + shortcut}
    aria-haspopup="dialog" aria-expanded={open} aria-keyshortcuts="Meta+k Control+k"
    onClick={onOpen} className={s.trigger}>
    <Search aria-hidden/>
  </button>;
}
