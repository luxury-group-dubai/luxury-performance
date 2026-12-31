'use client';

import { useState, type ReactNode } from 'react';
import s from './menu-artwork.module.css';

// Some brand marks use separate images for the emblem and the lettering.
// Keep them together, and leave the surrounding link usable while they load.
export function MenuArtwork({ className, children, fallback }: {
  className: string;
  children: ReactNode;
  fallback?: string;
}) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  return <span className={`${s.art} ${className}`} data-art={state}
    onLoadCapture={event => {
      const images = event.currentTarget.querySelectorAll('img');
      if (Array.from(images).every(image => image.complete && image.naturalWidth > 0)) setState('ready');
    }}
    onErrorCapture={() => setState('failed')}>
    {state === 'failed' ? fallback : children}
  </span>;
}
