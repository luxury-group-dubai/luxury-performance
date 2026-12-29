'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { X } from '@/components/icons';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { EnquiryAnalytics } from '@/components/enquiry-analytics';
import { analyticsUrl } from '@/lib/enquiry-analytics';
import { clearAnalyticsCookies, consentStorageKey, isLiveAnalyticsHost, readAnalyticsConsent, saveAnalyticsConsent, type AnalyticsConsent } from '@/lib/analytics-consent';
import styles from './cookie-preferences.module.css';

const settingsEvent = 'lxp:open-cookie-settings';
// The published container configures GA4. A second gtag config would duplicate page views.
const googleContainer = 'GTM-PX273G5V';
const googleMeasurementSwitch = 'ga-disable-G-W3LLB6ZWKS';

type TagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [googleMeasurementSwitch]?: boolean;
};

function startGoogleAnalytics() {
  if (document.getElementById('lxp-tag-manager')) return;
  const target = window as TagWindow;
  target[googleMeasurementSwitch] = false;
  const queue = target.dataLayer ??= [];
  // eslint-disable-next-line prefer-rest-params -- Google's tag command queue expects the arguments object.
  target.gtag = function () { queue.push(arguments); };
  target.gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });
  target.gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
  target.gtag('js', new Date());
  queue.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.id = 'lxp-tag-manager';
  script.async = true;
  script.fetchPriority = 'low';
  script.src = `https://www.googletagmanager.com/gtm.js?id=${googleContainer}`;
  document.head.append(script);
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return <button type="button" className={className} onClick={event =>
    window.dispatchEvent(new CustomEvent(settingsEvent, { detail: event.currentTarget }))}>
    Cookie settings
  </button>;
}

export function CookiePreferences() {
  const [choice, setChoice] = useState<AnalyticsConsent | null | 'loading'>('loading');
  const [managing, setManaging] = useState(false);
  const started = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  function syncChoice() {
    const next = readAnalyticsConsent();
    if (next !== 'accepted') {
      (window as TagWindow)[googleMeasurementSwitch] = true;
      clearAnalyticsCookies();
      if (started.current) {
        // Reload only on withdrawal to unload third-party listeners already attached to this document.
        started.current = false;
        window.location.reload();
        return;
      }
    }
    setChoice(next);
  }

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key === consentStorageKey) syncChoice();
    }
    function onSettings(event: Event) {
      trigger.current = (event as CustomEvent<HTMLElement>).detail;
      setManaging(true);
      heading.current?.focus({ preventScroll: true });
    }

    syncChoice();
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', syncChoice);
    window.addEventListener(settingsEvent, onSettings);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', syncChoice);
      window.removeEventListener(settingsEvent, onSettings);
    };
  }, []);

  useEffect(() => {
    if (choice !== 'accepted' || !isLiveAnalyticsHost(window.location.hostname) || readAnalyticsConsent() !== 'accepted') return;
    started.current = true;
    startGoogleAnalytics();
  }, [choice]);

  useEffect(() => {
    if (managing) heading.current?.focus({ preventScroll: true });
  }, [managing]);

  function closeSettings() {
    setManaging(false);
    trigger.current?.focus({ preventScroll: true });
    trigger.current = null;
  }

  function choose(next: AnalyticsConsent) {
    saveAnalyticsConsent(next);
    closeSettings();
    syncChoice();
  }

  function dismiss() {
    if (managing) closeSettings();
    else choose('rejected');
  }

  return <>
    {choice === 'accepted' && <>
      <EnquiryAnalytics />
      <SpeedInsights beforeSend={event => readAnalyticsConsent() === 'accepted' ? { ...event, url: analyticsUrl(event.url) } : null} />
    </>}
    {(choice === null || managing) && (
      <section className={managing ? `${styles.panel} ${styles.settings}` : styles.panel}
        aria-label="Cookie settings" data-cookie-banner={!managing || undefined} data-lenis-prevent
        onKeyDown={event => { if (event.key === 'Escape') dismiss(); }}>
        {managing && <h2 ref={heading} tabIndex={-1}>Cookie settings</h2>}
        <p>{managing
          ? 'Essential cookies keep your cart working. Analytics cookies are optional.'
          : 'Allow analytics cookies?'}{' '}
          <Link href="/policies/privacy" onClick={closeSettings}>Privacy policy</Link>
        </p>
        {managing && choice && choice !== 'loading' && <p className={styles.status}>
          {choice === 'accepted' ? 'Analytics are on. Turning them off refreshes this page.' : 'Analytics are off.'}
        </p>}
        <div className={styles.choices}>
          <button type="button" onClick={() => choose('rejected')}>Reject</button>
          <button type="button" className={styles.accept} onClick={() => choose('accepted')}>Accept</button>
        </div>
        {managing && <button className={styles.close} type="button" onClick={closeSettings} aria-label="Close cookie settings">
          <X size={18} aria-hidden="true" />
        </button>}
      </section>
    )}
  </>;
}
