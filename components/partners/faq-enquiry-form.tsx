'use client';

import type { FormEvent } from 'react';
import { ActionLabel } from '@/components/action-label';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import { trackEnquiryEvent } from '@/lib/enquiry-analytics';
import card from '../enquiry-card.module.css';
import styles from './partner-faq.module.css';

export function FaqEnquiryForm({ subject }: { subject?: string }) {
  function openWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const question = form.elements.namedItem('text') as HTMLTextAreaElement;
    const message = question.value.trim();
    if (!message) {
      question.setCustomValidity('Please enter your question.');
      question.reportValidity();
      return;
    }
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const vehicle = String(data.get('vehicle') ?? '').trim();
    const greeting = subject ? `Hi Luxury Performance, I have a question about ${subject}.` : 'Hi Luxury Performance, I have a question.';
    const draft = [greeting, name && `Name: ${name}`, vehicle && `Vehicle: ${vehicle}`, message];
    const url = new URL(contact.whatsapp);
    url.searchParams.set('text', draft.filter(Boolean).join('\n\n'));
    trackEnquiryEvent('whatsapp_click', { source: 'site' });
    window.open(url.href, '_blank', 'noopener,noreferrer');
  }

  return <form className={styles.contactCard} aria-labelledby="faq-enquiry-title"
    action={contact.whatsapp} method="get" target="_blank" rel="noopener noreferrer" onSubmit={openWhatsApp}>
    <h3 className={card.title} id="faq-enquiry-title">Have a question for us?</h3>
    <div className={card.fieldPair}>
      <label className={card.field}><span>Your name (optional)</span>
        <input name="name" autoComplete="name" maxLength={100} />
      </label>
      <label className={card.field}><span>Your vehicle (optional)</span>
        <input name="vehicle" maxLength={150} placeholder="Model and year" />
      </label>
    </div>
    <label className={card.field}><span>Your question</span>
      <textarea name="text" required maxLength={1500} rows={3}
        onInput={event => event.currentTarget.setCustomValidity('')} />
    </label>
    <div className={card.actions}>
      <button type="submit" className="button-primary"><ActionLabel>Continue on WhatsApp</ActionLabel><WhatsAppIcon size={16} /></button>
    </div>
  </form>;
}
