'use client';
import { ActionLabel } from '@/components/action-label';

import { contact } from '@/lib/content';
import { enquiryInterests, resolveEnquiryInterests } from '@/lib/enquiry-interests';
import { trackEnquiryEvent } from '@/lib/enquiry-analytics';
import { WhatsAppIcon } from './whatsapp-icon';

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

  return <form className="enquiry-form" onSubmit={handleSubmit}>
    {programme && <p className="form-subheading">Enquiring about {programme}.</p>}
    <div className="field-grid">
      <label className="field full"><span>Your name *</span><input name="name" placeholder="Your name" required pattern=".*\S.*" autoComplete="name" maxLength={100} /></label>
      <label className="field"><span>Your vehicle *</span><input name="vehicle" placeholder="e.g. Porsche 911 GT3 (992)" required pattern=".*\S.*" defaultValue={initialVehicle} maxLength={150} /></label>
      <label className="field"><span>Model year</span><input name="year" placeholder="e.g. 2024" type="text" inputMode="numeric" pattern="[0-9]{4}" title="Enter a four-digit model year" maxLength={4} /></label>
    </div>
    <fieldset className="interest-group">
      <legend className="form-label">What are you looking for?</legend>
      <p className="form-disclaimer">Select all that apply.</p>
      <div className="interest-options">{enquiryInterests.map(interest => <label key={interest}><input type="checkbox" name="interest" value={interest} defaultChecked={initialInterests.includes(interest)} /><span>{interest}</span></label>)}</div>
    </fieldset>
    <label className="field"><span>Tell us more</span><textarea defaultValue={initialDetails} name="details" rows={3} maxLength={initialDetails ? 12000 : 1500} placeholder="Tell us which parts or upgrades you’re interested in." /></label>
    <button className="form-submit" type="submit"><ActionLabel>Continue on WhatsApp</ActionLabel><WhatsAppIcon size={21} /></button>
    <p className="form-disclaimer">Opens WhatsApp with your enquiry filled in. Tap Send there to reach our team. Your details are not stored by this website.</p>
  </form>;
}
