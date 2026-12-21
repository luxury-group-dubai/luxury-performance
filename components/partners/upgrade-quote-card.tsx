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
