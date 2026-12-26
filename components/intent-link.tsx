'use client';

import Link from 'next/link';
import { useState, type ComponentProps } from 'react';

// Navigation appears on every page. Only warm a destination when the visitor
// points at the link or tabs to it, never just because it came into view.
export function IntentLink({ href, onPointerEnter, onFocus, prefetch, ...props }: ComponentProps<typeof Link>) {
  const [target, setTarget] = useState<typeof href>();
  return <Link {...props} href={href} prefetch={target === href ? prefetch ?? null : false}
    onPointerEnter={event => {
      onPointerEnter?.(event);
      if (event.pointerType === 'mouse' && !event.defaultPrevented) setTarget(href);
    }}
    onFocus={event => {
      onFocus?.(event);
      if (!event.defaultPrevented && event.currentTarget.matches(':focus-visible')) setTarget(href);
    }}
  />;
}
