"use client";

import { IntentLink } from '@/components/intent-link';
import type { ComponentProps } from 'react';

type HomeLinkProps = Omit<ComponentProps<typeof IntentLink>, 'href'>;

export function HomeLink({ onClick, ...props }: HomeLinkProps) {
  return <IntentLink {...props} href="/" onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.location.pathname !== '/') return;

    // Reset Lenis as well as native scrolling when already on the homepage.
    const scroll = new CustomEvent('lxp:scroll-to', { detail: 0, cancelable: true });
    if (window.dispatchEvent(scroll)) window.scrollTo({ top: 0, behavior: 'instant' });
  }} />;
}
