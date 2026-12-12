'use client';
import { ActionLabel } from '@/components/action-label';

import { contact } from '@/lib/content';
import { enquiryInterests, resolveEnquiryInterests } from '@/lib/enquiry-interests';
import { trackEnquiryEvent } from '@/lib/enquiry-analytics';
import { WhatsAppIcon } from './whatsapp-icon';
import card from './enquiry-card.module.css';
import styles from './enquiry-form.module.css';

export function EnquiryForm({ initialInterest = '', initialVehicle = '', programme = '', initialDetails = '' }: { initialInterest?: string; initialVehicle?: string; programme?: string; initialDetails?: string }) {
  const initialInterests = resolveEnquiryInterests(initialInterest);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const vehicle = String(data.get('vehicle') ?? '').trim();
    if (!name || !vehicle) return;
    const interests = data.getAll('interest').map(String);
    const text = [`Hello Luxury Performance, my name is ${name}.`, `Vehicle: ${vehicle}${data.get('year') ? ` (${data.get('year')})` : ''}.`, programme ? `Programme: ${programme}.` : '', `Interested in: ${interests.join(', ') || 'Advice on my vehicle'}.`, String(data.get('details') ?? '').trim()].filter(Boolean).join('\n\n');
    trackEnquiryEvent('whatsapp_click', { source: 'contact_form' });
    window.open(`${contact.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-labelledby="contact-enquiry-title">
      <div>
        <h2 className={card.title} id="contact-enquiry-title">Your enquiry</h2>
        {programme && <p className={styles.programme}>Enquiring about {programme}.</p>}
      </div>

      <label className={card.field}>
        <span>Your name *</span>
        <input name="name" placeholder="Your name" required pattern=".*\S.*" autoComplete="name" maxLength={100} />
      </label>
      <div className={card.fieldPair}>
        <label className={card.field}>
          <span>Your vehicle *</span>
          <input name="vehicle" placeholder="e.g. Porsche 911 GT3 (992)" required pattern=".*\S.*" defaultValue={initialVehicle} maxLength={150} />
        </label>
        <label className={card.field}>
          <span>Model year</span>
          <input name="year" placeholder="e.g. 2024" type="text" inputMode="numeric" pattern="[0-9]{4}" title="Enter a four-digit model year" maxLength={4} />
        </label>
      </div>

      <fieldset className={styles.interests} aria-describedby="contact-interest-hint">
        <legend className={card.label}>What are you looking for?</legend>
        <p className={styles.hint} id="contact-interest-hint">Select all that apply.</p>
        <div className={styles.options}>
          {enquiryInterests.map(interest => (
            <label key={interest}>
              <input type="checkbox" name="interest" value={interest} defaultChecked={initialInterests.includes(interest)} />
              <span>{interest}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className={card.field}>
        <span>Tell us more</span>
        <textarea defaultValue={initialDetails} name="details" rows={3} maxLength={initialDetails ? 12000 : 1500}
          placeholder="Tell us which parts or upgrades you’re interested in." />
      </label>
      <div>
        <div className={card.actions}>
          <button className="button-primary" type="submit">
            <ActionLabel>Continue on WhatsApp</ActionLabel><WhatsAppIcon size={16} />
          </button>
        </div>
        <p className={styles.disclaimer}>Opens WhatsApp with your enquiry filled in. Tap Send there to reach our team. Your details are not stored by this website.</p>
      </div>
    </form>
  );
}
