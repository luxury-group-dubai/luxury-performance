'use client';

import { useEffect } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { readAnalyticsConsent } from '@/lib/analytics-consent';
import { analyticsUrl, contactChannel, enquirySource, trackEnquiryEvent } from '@/lib/enquiry-analytics';

export function EnquiryAnalytics() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const channel = contactChannel(link.href);
      if (!channel) return;
      const source = enquirySource(link.dataset.enquirySource) ||
        (link.closest('footer') ? 'footer' : window.location.pathname === '/contact' ? 'contact_page' : 'site');
      trackEnquiryEvent(channel === 'whatsapp' ? 'whatsapp_click' : 'phone_click', { source });
    }
    function onSubmit(event: SubmitEvent) {
      const form = event.target;
      // The contact form tracks its own JS navigation. Only native WhatsApp forms reach here.
      if (event.defaultPrevented || !(form instanceof HTMLFormElement) || contactChannel(form.action) !== 'whatsapp') return;
      trackEnquiryEvent('whatsapp_click', { source: enquirySource(form.dataset.enquirySource) || 'site' });
    }
    document.addEventListener('click', onClick);
    document.addEventListener('auxclick', onClick);
    document.addEventListener('submit', onSubmit);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('auxclick', onClick);
      document.removeEventListener('submit', onSubmit);
    };
  }, []);
  return <Analytics beforeSend={event => readAnalyticsConsent() === 'accepted' ? { ...event, url: analyticsUrl(event.url) } : null} />;
}
