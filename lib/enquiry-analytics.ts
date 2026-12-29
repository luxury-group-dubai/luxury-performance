import { track } from '@vercel/analytics';
import { isLiveAnalyticsHost, readAnalyticsConsent } from './analytics-consent';

type ContactChannel = 'whatsapp' | 'phone' | 'email';
type EnquiryEvent = `${ContactChannel}_click` | 'luper_open' | 'luper_message_sent' | 'luper_reply_received' | 'luper_error';
export const enquirySources = ['floating_whatsapp', 'luper_reply', 'luper_footer', 'contact_form', 'product_offer', 'allocation_form', 'contact_page', 'footer', 'site'] as const;
export type EnquirySource = typeof enquirySources[number];

/** Never pass a WhatsApp URL, form values, or chat text to analytics. */
export function trackEnquiryEvent(event: EnquiryEvent, details: { source?: EnquirySource } = {}) {
  if (typeof window === 'undefined' || readAnalyticsConsent() !== 'accepted') return;
  const properties = { source: details.source || 'luper', page_path: window.location.pathname };
  // Analytics must never prevent opening WhatsApp or sending a chat message.
  try { track(event, properties); } catch { /* Analytics can be blocked. */ }
  // Keep local/preview checks out of the live Google property.
  if (!isLiveAnalyticsHost(window.location.hostname)) return;
  try {
    const analytics = window as Window & { gtag?: (...args: unknown[]) => void };
    analytics.gtag?.('event', event, {
      ...properties, page_location: window.location.origin + window.location.pathname,
      transport_type: 'beacon',
    });
  } catch { /* Contact actions work even when Google tracking is unavailable. */ }
}

export function contactChannel(href: string): ContactChannel | undefined {
  try {
    const url = new URL(href);
    if (url.protocol === 'tel:') return 'phone';
    if (url.protocol === 'mailto:') return 'email';
    if (url.protocol === 'https:' && (url.hostname === 'wa.me' ||
      (url.hostname === 'api.whatsapp.com' && url.pathname === '/send'))) return 'whatsapp';
  } catch { /* Ignore unrelated and malformed links. */ }
}

export function enquirySource(value?: string): EnquirySource | undefined {
  return enquirySources.find(source => source === value);
}

/** Contact pages can arrive with a drafted enquiry in their query string. */
export function analyticsUrl(raw: string): string {
  const url = new URL(raw);
  url.search = '';
  url.hash = '';
  return url.toString();
}
