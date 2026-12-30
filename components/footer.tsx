import { carMakes } from '@/lib/shop/car-makes';
import { Phone } from '@/components/icons';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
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
                <Phone size={18} aria-hidden="true" />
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
              <IntentLink href="/shop">All Products <ActionArrow size={15} /></IntentLink>
              <IntentLink href="/categories">Categories</IntentLink>
              <Link href="/in-stock" prefetch={false}>In stock</Link>
              <IntentLink href="/tuning">Tuning</IntentLink>
              <IntentLink href="/about">About</IntentLink>
              <IntentLink href="/news">News</IntentLink>
              <IntentLink href="/contact">Contact</IntentLink>
            </FooterGroup>
            <FooterGroup title="Brands">
              {partners.filter(partner => !partner.stockOnly).map(({ slug, name }) => (
                <Link key={slug} href={`/brands/${slug}`} prefetch={false}>{name}</Link>
              ))}
              <IntentLink href="/brands" className={styles.all}>All brands <ActionArrow size={14} /></IntentLink>
            </FooterGroup>
            <FooterGroup title="Vehicles" className={styles.brands}>
              {carMakes.map(make => (
                <Link key={make} href={carBrandPath(make)} prefetch={false}>{label(make)}</Link>
              ))}
              <IntentLink href="/vehicles" className={styles.all}>All vehicles <ActionArrow size={14} /></IntentLink>
            </FooterGroup>
            <FooterGroup title="Store policies">
              {policyDefinitions.map(({ slug, label }) => (
                <Link key={slug} href={`/policies/${slug}`} prefetch={false}>{label}</Link>
              ))}
              <CookieSettingsButton />
            </FooterGroup>
          </div>
        </div>

        <HomeLink className={styles.wordmark} aria-label="Luxury Performance home">
          <Image src="/brand/lxp-white.svg" alt="Luxury Performance" width={1088} height={280} />
        </HomeLink>
        <div className={`footer-bottom ${styles.bottom}`} data-widget-obstacle>
          <span>The Performance Division of The Luxury Group Dubai</span>
          <div className={styles.payments} role="group" aria-label="Accepted payment methods">
            {paymentMethods.map(([icon, name]) => (
              <Image key={icon} src={`/brand/payments/${icon}.svg`} alt={name} title={name} width={38} height={24} />
            ))}
          </div>
          <span>© {new Date().getFullYear()} {businessName}</span>
        </div>
      </div>
    </footer>
  );
}
