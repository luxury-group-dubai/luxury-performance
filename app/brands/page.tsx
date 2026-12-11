import type { Metadata } from 'next';
import Link from 'next/link';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { FaqSection } from '@/components/partners/partner-faq';
import { UpgradeQuoteCard } from '@/components/partners/upgrade-quote-card';
import upgradeTheme from '@/app/upgrades/theme.module.css';
import logoSelection from '@/components/shop/logo-selection.module.css';
import { carBrandPath, getCarBrands } from './catalogue';
import styles from '../preview/shop/shop-entry.module.css';

export const metadata: Metadata = {
  title: 'Car Brands | Performance Parts in Dubai',
  description: 'Browse performance parts and upgrades by car brand. Choose your make and model to find compatible parts from Luxury Performance in Dubai.',
  alternates: { canonical: '/brands' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
};

const questions = [
  {
    question: 'How do I find parts for my model?',
    answer: 'Choose your car brand above, then select your model. If the shop offers several generations or versions, match yours before choosing a part.',
  },
  {
    question: 'Can I compare upgrade brands for the same car?',
    answer: <>Yes. Each car-brand page lists the upgrade brands available for that make. You can also <Link href="/upgrades">browse by upgrade brand</Link> if you already have a manufacturer in mind.</>,
  },
  {
    question: 'What if my car or version isn’t listed?',
    answer: 'Send our Dubai team the make, model, year and exact version, along with the part you’re looking for. We’ll check what’s available for your car.',
  },
];

export default async function Brands() {
  const manufacturers = await getCarBrands();

  return <div className={styles.page}>
    <header className={styles.intro}>
      <div className={styles.headline}>
        <h1 className={styles.overviewTitle}>Brands</h1>
        <p>Choose your car brand to find upgrades for your model.</p>
      </div>
    </header>
    <nav className={styles.browse} aria-label="Car brands">
      <div className={`${styles.vehicleGrid} ${logoSelection.grid}`}>
        {manufacturers.map(({ key, name }) => <Link key={key} href={carBrandPath(key)} className={`${styles.brandCard} ${logoSelection.item}`} aria-label={`Explore ${name} parts`} prefetch={false}>
          <ManufacturerLogo make={key} name={name} />
          <span className="sr-only">{name}</span>
        </Link>)}
      </div>
    </nav>
    <div className={upgradeTheme.panels}>
      <FaqSection entries={questions} group="directory-faq" headingId="brands-faq-title" />
      <UpgradeQuoteCard heading="Plan your next upgrade" shopHref="/shop" />
    </div>
  </div>;
}
