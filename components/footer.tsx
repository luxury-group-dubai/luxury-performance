import { Phone } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { contact } from '@/lib/content';
import { partners } from '@/lib/partners';
import { carBrandPath } from '@/lib/shop/routes';
import { label } from '@/lib/shop/taxonomy';
import { policyDefinitions } from '@/lib/shop/policies';
import { ActionArrow } from './action-arrow';
import { CookieSettingsButton } from './cookie-preferences';
import { FooterGroup } from './footer-group';
import { HomeLink } from './home-link';
import { SocialLinks } from './social-links';
import { WhatsAppIcon } from './whatsapp-icon';
import styles from './footer.module.css';

const businessName = 'Luxury Performance Auto Spare Parts Trading LLC';

// Match /brands without loading the entire Shopify catalogue in the root layout.
const carMakes = [
  'alfa_romeo', 'alpina', 'aston_martin', 'audi', 'bentley', 'bmw', 'chevrolet',
  'dodge', 'ferrari', 'ford', 'honda', 'jaguar', 'lamborghini', 'lexus', 'lotus',
  'maserati', 'mclaren', 'mercedes', 'nissan', 'porsche', 'range_rover', 'rolls_royce',
  'subaru', 'toyota', 'volkswagen',
];

// Mirrors the payment icons in LXP Forged’s Shopify footer.
const paymentMethods = [
  ['mastercard', 'Mastercard'], ['visa', 'Visa'], ['amex', 'American Express'],
  ['apple-pay', 'Apple Pay'], ['google-pay', 'Google Pay'], ['unionpay', 'UnionPay'],
  ['cash', 'Cash'], ['bank-transfer', 'Online bank transfer'],
];

export function Footer() {
  return (
    <footer className={`site-footer ${styles.footer}`} id="footer">
      <div className={styles.panel}>
        <p className={styles.motto}>Beyond Ordinary<span>.</span></p>

        <div className={styles.directory}>
          <div className={styles.contact}>
            <span className={styles.label}>Get in touch</span>
            <a
              className={styles.whatsapp}
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              title="Chat on WhatsApp"
              aria-label={`Message ${contact.phone} on WhatsApp (opens in a new tab)`}
            >
              <WhatsAppIcon /> {contact.phone}
            </a>
            <a className={styles.email} href={`mailto:${contact.email}`}>{contact.email}</a>
            <div className={styles.socials}>
              <a href={`tel:${contact.telephone}`} aria-label={`Call ${contact.phone}`} title="Call us">
                <Phone size={18} strokeWidth={1.7} aria-hidden="true" />
              </a>
              <SocialLinks includeWhatsApp={false} />
            </div>
          </div>

          <div className={styles.location}>
            <span className={styles.label}>Find us</span>
            <a href={contact.maps} target="_blank" rel="noopener noreferrer">
              <strong>{businessName}</strong>
              4th Street, Al Quoz Industrial 3<br />
              Dubai, United Arab Emirates <ActionArrow size={14} />
            </a>
            <p>Monday–Saturday · 10am–8pm</p>
          </div>

          <div className={styles.sitemap}>
            <FooterGroup title="Discover" className={styles.navigation}>
              <Link href="/shop">Shop <ActionArrow size={15} /></Link>
              <Link href="/shop/in-stock" prefetch={false}>In stock</Link>
              <Link href="/tuning">Tuning</Link>
              <Link href="/about">About</Link>
              <Link href="/news">News</Link>
              <Link href="/contact">Contact</Link>
            </FooterGroup>
            <FooterGroup title="Upgrades">
              {partners.filter(partner => !partner.stockOnly).map(({ slug, name }) => (
                <Link key={slug} href={`/upgrades/${slug}`} prefetch={false}>{name}</Link>
              ))}
              <Link href="/upgrades" className={styles.all}>All upgrades <ActionArrow size={14} /></Link>
            </FooterGroup>
            <FooterGroup title="Brands" className={styles.brands}>
              {carMakes.map(make => (
                <Link key={make} href={carBrandPath(make)} prefetch={false}>{label(make)}</Link>
              ))}
              <Link href="/brands" className={styles.all}>All brands <ActionArrow size={14} /></Link>
            </FooterGroup>
            <FooterGroup title="Store policies">
              {policyDefinitions.map(({ slug, label }) => (
                <Link key={slug} href={`/policies/${slug}`} prefetch={false}>{label}</Link>
              ))}
              <CookieSettingsButton />
            </FooterGroup>
          </div>
        </div>

        <div className={`footer-bottom ${styles.bottom}`}>
          <HomeLink className={styles.wordmark} aria-label="Luxury Performance home">
            <Image src="/brand/lxp-white.svg" alt="Luxury Performance" width={1088} height={280} />
          </HomeLink>
          <div className={styles.credits} data-widget-obstacle>
            <div className={styles.payments} role="group" aria-label="Accepted payment methods">
              {paymentMethods.map(([icon, name]) => (
                <Image key={icon} src={`/brand/payments/${icon}.svg`} alt={name} title={name} width={38} height={24} />
              ))}
            </div>
            <span>The Performance Division of The Luxury Group Dubai</span>
            <span>© {new Date().getFullYear()} {businessName}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
