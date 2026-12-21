'use client';

import type { FormEvent } from 'react';
import { ArrowUp, ArrowUpRight } from '@/components/icons';
import { ActionLabel } from '@/components/action-label';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import { trackEnquiryEvent } from '@/lib/enquiry-analytics';
import card from '../enquiry-card.module.css';
import styles from './partner-faq.module.css';

export function FaqEnquiryForm({ subject, quoteHref }: {
  subject?: string; quoteHref?: string;
}) {
  const BrowseIcon = quoteHref?.startsWith('#') ? ArrowUp : ArrowUpRight;

  function openWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const question = form.elements.namedItem('text') as HTMLTextAreaElement;
    const message = question.value.trim();
    if (!message && !quoteHref) {
      question.setCustomValidity('Please enter your question.');
      question.reportValidity();
      return;
    }
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const vehicle = String(data.get('vehicle') ?? '').trim();
    const greeting = quoteHref
      ? subject ? `Hi LXP, I’d like help with ${subject} parts.` : 'Hi LXP, I’d like help choosing parts for my car.'
      : subject ? `Hi Luxury Performance, I have a question about ${subject}.` : 'Hi Luxury Performance, I have a question.';
    const draft = [greeting, name && `Name: ${name}`, vehicle && `Vehicle: ${vehicle}`, message];
    const url = new URL(contact.whatsapp);
    url.searchParams.set('text', draft.filter(Boolean).join('\n\n'));
    trackEnquiryEvent('whatsapp_click', { source: 'site' });
    window.open(url.href, '_blank', 'noopener,noreferrer');
  }

  return <form id={quoteHref ? 'upgrade-cta' : undefined} className={quoteHref ? styles.contactCard + " " + styles.quoteCard : styles.contactCard} aria-labelledby="faq-enquiry-title"
    action={contact.whatsapp} method="get" target="_blank" rel="noopener noreferrer" onSubmit={openWhatsApp}>
    <div className={styles.quoteHeading}>
      <h3 className={card.title} id="faq-enquiry-title">Have a question for us?</h3>
      {quoteHref && <p>Our Dubai team can confirm fitment, pricing and lead times. Add your details below or go straight to WhatsApp.</p>}
    </div>
    <div className={card.fieldPair}>
      <label className={card.field}><span>Your name (optional)</span>
        <input name="name" autoComplete="name" maxLength={100} />
      </label>
      <label className={card.field}><span>Your vehicle (optional)</span>
        <input name="vehicle" maxLength={150} placeholder="Model and year" />
      </label>
    </div>
    <label className={card.field}><span>{quoteHref ? 'Message (optional)' : 'Your question'}</span>
      <textarea name="text" required={!quoteHref} maxLength={1500} rows={3}
        placeholder={quoteHref ? 'What do you have in mind?' : undefined}
        onInput={event => event.currentTarget.setCustomValidity('')} />
    </label>
    <div className={quoteHref ? styles.quoteActions : card.actions}>
      <button type="submit" className="button-primary"><ActionLabel>{quoteHref ? 'Chat on WhatsApp' : 'Continue on WhatsApp'}</ActionLabel><WhatsAppIcon size={16} /></button>
      {quoteHref && <a className={styles.browse} href={quoteHref}><ActionLabel>Browse parts</ActionLabel><BrowseIcon size={16} aria-hidden /></a>}
    </div>
  </form>;
}
