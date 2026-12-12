'use client';
import { ActionLabel } from '@/components/action-label';

import { useRef, useState, type FormEvent } from 'react';
import { ActionArrow } from '@/components/action-arrow';
import { contact } from '@/lib/content';
import { allocationEnquiryText, validateAllocationEnquiry, interestOptions } from '@/lib/allocation-enquiry';
import { trackEnquiryEvent } from '@/lib/enquiry-analytics';
import styles from './nlargo.module.css';

export function AllocationForm({ available }: { available: boolean }) {
  const [state, setState] = useState<'idle' | 'ready' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const result = useRef<HTMLDivElement>(null);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = { ...Object.fromEntries(form), consent: form.get('consent') === 'on' };
    const data = validateAllocationEnquiry(body);
    if (!data) { setState('error'); setMessage('Please check your contact details, including your international phone number.'); return; }
    setMessage(allocationEnquiryText(data, available));
    setState('ready');
    requestAnimationFrame(() => { result.current?.focus({ preventScroll: true }); result.current?.scrollIntoView({ behavior: 'instant', block: 'center' }); });
  }
  function continueOnWhatsApp() {
    if (state !== 'ready' || !message) return;
    // Keep the private draft out of link attributes read by automatic outbound tracking.
    trackEnquiryEvent('whatsapp_click', { source: 'allocation_form' });
    window.open(`${contact.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }
  // Chrome on iOS adds __gCrUniqueID autofill attributes before hydration.
  // Tolerate those browser-owned attributes only on the form and its controls.
  return <form suppressHydrationWarning className={styles.form} onSubmit={submit} onChange={() => { setState('idle'); setMessage(''); }}>
    <fieldset className={styles.fields}>
      <legend className="sr-only">Private N-LARGO enquiry</legend>
      <label>Full name <span>*</span><input suppressHydrationWarning name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*" /></label>
      <label>WhatsApp / phone <span>*</span><input suppressHydrationWarning name="phone" type="tel" autoComplete="tel" placeholder="Include country code" required maxLength={35} /></label>
      <label>Email address <span>*</span><input suppressHydrationWarning name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Country <span>*</span><input suppressHydrationWarning name="country" autoComplete="country-name" required maxLength={80} pattern=".*\S.*" /></label>
      <label className={styles.full}>What are you interested in? <span>*</span><select suppressHydrationWarning name="interest" required defaultValue=""><option value="" disabled>Select your interest</option>{interestOptions.map(value => <option key={value}>{value}</option>)}</select></label>
      <label className={styles.full}>Additional message<textarea suppressHydrationWarning name="message" rows={4} maxLength={3000} placeholder="Tell us about your vehicle or your preferred N-LARGO specification." /></label>
      <label className={styles.consent}><input suppressHydrationWarning type="checkbox" name="consent" required /><span>I agree to Luxury Performance contacting me by phone, WhatsApp or email about this enquiry.</span></label>
      <button className={`${styles.button} button-primary`} type="submit"><ActionLabel>Prepare private enquiry</ActionLabel><ActionArrow size={18} /></button>
    </fieldset>
    <p className={styles.formNote}>We prepare a message for our sales team. You review and send it in WhatsApp. This website does not submit or store your details. An enquiry does not reserve an allocation.</p>
    <div ref={result} tabIndex={-1} role={state === 'error' ? 'alert' : 'status'} className={message ? styles.feedback : undefined}>
      {state === 'ready' ? <><h3>Your private enquiry is ready.</h3><p>Your details have not been sent yet. Review your message below, then send it to our sales team in WhatsApp.</p><pre className={styles.messagePreview}>{message}</pre><button className={`${styles.button} button-primary`} type="button" onClick={continueOnWhatsApp}><ActionLabel>Continue on WhatsApp</ActionLabel> <ActionArrow size={16} /></button></> : message}
    </div>
  </form>;
}
