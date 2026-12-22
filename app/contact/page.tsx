import './contact.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { defaultSocialImage } from '@/lib/social-images';
import { Mail, MapPin, Phone } from '@/components/icons';
import { ActionArrow } from '@/components/action-arrow';
import { SocialIcon } from '@/components/social-links';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { EnquiryForm } from '@/components/enquiry-form';
import { contact, instagram } from '@/lib/content';
import { resolveEnquiryInterests } from '@/lib/enquiry-interests';
import { getProduct } from '@/lib/shop/storefront';
import { enquiryVehicle, partEnquiry, partMessage } from '@/lib/shop/part-enquiry';
const title = 'Contact Luxury Performance | Dubai';
const description = 'Contact Luxury Performance in Al Quoz, Dubai for auto parts, vehicle fitment, stock and installation enquiries. Call, email, WhatsApp or get directions.';
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: '/contact' },
  openGraph: { title, description, url: '/contact', type: 'website', images: [defaultSocialImage] },
  twitter: { card: 'summary_large_image', title, description, images: [defaultSocialImage.url] },
};
export default async function Contact({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const handle = typeof query.part === 'string' && /^[a-z0-9-]{1,255}$/.test(query.part) ? query.part : '';
  const product = handle ? await getProduct(handle).catch(() => null) : null;
  const part = product ? partEnquiry(product, query) : undefined;
  const vehicle = typeof query.vehicle === 'string' ? query.vehicle.replace(/[\r\n]/g, ' ').slice(0, 150) : product ? enquiryVehicle(product) : '';
  const whatsapp = part ? contact.whatsapp + '?text=' + encodeURIComponent(partMessage(part, vehicle, '')) : contact.whatsapp;
  const interest = typeof query.interest === 'string' && resolveEnquiryInterests(query.interest).length ? query.interest : '';
  return <section className="contact-layout" aria-label="Contact Luxury Performance">
    <header className="contact-intro">
      <h1>Contact</h1>
      <p>{part ? 'Check fitment and delivery timing with our Dubai team before you order.' : 'Tell our Dubai team what you drive and which parts you’re looking for. We’ll check fitment and availability.'}</p>
      <div className="contact-methods">
        <a href={`tel:${contact.telephone}`}>
          <Phone size={16} aria-hidden="true" />
          <span className="contact-number">{contact.phone}</span>
          <span className="contact-call-label">Call</span>
        </a>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={16} />WhatsApp
        </a>
        <a className="contact-directions" href={contact.maps} target="_blank" rel="noopener noreferrer">
          <MapPin size={16} aria-hidden="true" />Directions
        </a>
        <div className="contact-secondary">
          <a href={`mailto:${contact.email}`}>
            <Mail size={16} aria-hidden="true" />{contact.email}
          </a>
          <a href={instagram.href} target="_blank" rel="noopener noreferrer"
            aria-label={`${instagram.handle} on Instagram`}>
            <SocialIcon type={instagram.icon} />{instagram.handle}
          </a>
        </div>
      </div>
    </header>
    <EnquiryForm key={part?.url ?? handle} part={part} initialInterest={interest} initialVehicle={vehicle}
      initialDetails={handle && !part ? 'I’m asking about https://www.luxuryperformance.com/products/' + handle : ''}
      programme={!part && typeof query.programme==='string'?query.programme.slice(0,100):''} />
    <div className="contact-details">
      <section className="contact-address" aria-labelledby="contact-location-title">
        <h2 id="contact-location-title">Find us in Dubai</h2>
        <a href={contact.maps} target="_blank" rel="noopener noreferrer">
          <strong>Luxury Performance Auto Spare Parts Trading LLC</strong>
          4th Street, Al Quoz Industrial 3<br />
          Dubai, United Arab Emirates <ActionArrow size={12} />
        </a>
        <p>Monday–Saturday · 10am–8pm</p>
      </section>
      <nav className="contact-browse" aria-label="Browse parts and upgrades">
        <Link href="/shop">Browse the shop <ActionArrow size={13} /></Link>
        <Link href="/brands">Explore brands <ActionArrow size={13} /></Link>
      </nav>
    </div>
  </section>;
}
