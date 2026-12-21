'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import s from './studio.module.css';

type Turnstile = {
  render: (target: HTMLElement, options: {
    sitekey: string; action: string; theme: 'dark'; size: 'flexible'; retry: 'never';
    callback: (token: string) => void;
    'error-callback': () => void;
    'expired-callback': () => void;
    'timeout-callback': () => void;
  }) => string;
  remove: (widget: string) => void;
};

export type Verification = { accept: (token: string) => void; cancel: (error?: Error) => void };

// Mount a fresh, single-use challenge only once a local car check succeeds.
export function VerifyPhoto({ siteKey, challenge }: { siteKey: string; challenge: Verification }) {
  const modal = useRef<HTMLDialogElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    const timer = setTimeout(() => challenge.cancel(new Error('Verification timed out. Please retry.')), 120000);
    return () => { clearTimeout(timer); dialog.close(); };
  }, [challenge]);

  useEffect(() => {
    if (!loaded) return;
    const api = (window as Window & { turnstile?: Turnstile }).turnstile;
    const failure = () => challenge.cancel(new Error('Couldn’t verify this browser. Please retry.'));
    if (!api || !target.current) return failure();
    try {
      const widget = api.render(target.current, {
        sitekey: siteKey, action: 'voltrix_upload', theme: 'dark', size: 'flexible', retry: 'never',
        callback: challenge.accept, 'error-callback': failure, 'expired-callback': failure, 'timeout-callback': failure,
      });
      return () => api.remove(widget);
    } catch { failure(); }
  }, [challenge, loaded, siteKey]);

  return <dialog className={s.verification} ref={modal} aria-label="Verify your preview"
    onCancel={event => { event.preventDefault(); challenge.cancel(); }}>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      onReady={() => setLoaded(true)} onError={() => challenge.cancel(new Error('Verification couldn’t load. Please retry.'))} />
    <strong>Verify your preview</strong>
    <p>Up to three previews per day. OpenAI processes your photo once. Change colours as often as you like.</p>
    <div ref={target} />
    <button type="button" onClick={() => challenge.cancel()}>Cancel</button>
  </dialog>;
}
