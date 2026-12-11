import Link from 'next/link';
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import styles from './upgrade-quote-card.module.css';

export type UpgradeQuoteActionsProps = {
  brandName?: string;
  shopHref?: string;
  whatsappMessage?: string;
};

export function UpgradeQuoteActions({ brandName, shopHref, whatsappMessage }: UpgradeQuoteActionsProps) {
  const chat = new URL(contact.whatsapp);
  const defaultMessage = brandName
    ? `Hi LXP, I’d like a quote for ${brandName} parts.`
    : 'Hi LXP, I’d like a quote for parts for my car.';
  chat.searchParams.set('text', whatsappMessage ?? defaultMessage);
  const shopName = brandName === 'Valvetronic Designs' ? 'Valvetronic' : brandName;

  return (
    <div className={styles.quoteActions}>
      <a className={`button-squircle ${styles.enquiryCta}`} href={chat.href} target="_blank" rel="noopener noreferrer"
        aria-label={`Get a quote on WhatsApp${brandName ? ` for ${brandName}` : ''} (opens in a new tab)`}>
        <ActionLabel>Get a quote on WhatsApp</ActionLabel>
        <WhatsAppIcon size={16} />
      </a>
      {shopHref && (
        <Link className={styles.shopCta} href={shopHref}>
          <ActionLabel>{shopName ? `Shop ${shopName}` : 'Shop all parts'}</ActionLabel>
          <ActionArrow size={18} />
        </Link>
      )}
    </div>
  );
}
