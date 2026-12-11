import { UpgradeQuoteActions, type UpgradeQuoteActionsProps } from './upgrade-quote-actions';
import styles from './upgrade-quote-card.module.css';

type UpgradeQuoteCardProps = UpgradeQuoteActionsProps & {
  heading: string;
  description?: string;
  id?: string;
  titleId?: string;
};

export function UpgradeQuoteCard({
  heading,
  description = 'Tell us what you drive and what you’d like to change. Our Dubai team will confirm which parts fit, what they cost and when they’re available.',
  brandName,
  whatsappMessage,
  shopHref,
  id = 'upgrade-cta',
  titleId = `${id}-title`,
}: UpgradeQuoteCardProps) {
  return (
    <section id={id} className={styles.support} aria-labelledby={titleId}>
      <h2 id={titleId}>{heading}</h2>
      <div>
        <p>{description}</p>
        <UpgradeQuoteActions brandName={brandName} shopHref={shopHref} whatsappMessage={whatsappMessage} />
      </div>
    </section>
  );
}

export function HomeQuoteCard() {
  return <UpgradeQuoteCard id="home-quote" heading="Plan your next upgrade" shopHref="/shop" />;
}

export function CarBrandQuoteCard({ makeName, shopHref }: { makeName: string; shopHref: string }) {
  return (
    <UpgradeQuoteCard
      id="car-brand-quote"
      titleId="fitment-title"
      heading={`Plan your ${makeName} upgrade`}
      description={`Tell us your ${makeName} model, year and the parts you’re considering. Our Dubai team will confirm fitment, pricing and availability.`}
      brandName={makeName}
      shopHref={shopHref}
      whatsappMessage={`Hi LXP, I’d like a quote for parts for my ${makeName}.`}
    />
  );
}
