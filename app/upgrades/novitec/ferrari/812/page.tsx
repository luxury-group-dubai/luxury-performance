import type { Metadata } from 'next';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { PartnerBreadcrumbs } from '@/components/partner-breadcrumbs';
import { shopBrandHref } from '@/lib/shop/routes';
import { novitecShopProfile } from '@/lib/shop/novitec-models';
import styles from '../../[make]/models.module.css';

export const metadata: Metadata = {
  title: 'NOVITEC Ferrari 812 Superfast and GTS',
  description: 'Choose your Ferrari 812 Superfast or GTS and explore NOVITEC parts for your car.',
  alternates: { canonical: '/upgrades/novitec/ferrari/812' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
};

const versions = [
  { key: 'gts', name: '812 GTS' },
  { key: 'superfast', name: '812 Superfast' },
].map(version => ({ ...version, image: novitecShopProfile('812', version.key)?.src }));

export default function Novitec812() {
  return <div className={styles.page}><div className={styles.inner}>
    <PartnerBreadcrumbs partner={{ slug: 'novitec', name: 'NOVITEC' }} marque="Ferrari" model="812" />
    <header className={styles.heading}><div><h1>Choose your 812.</h1><p>Select your version to explore NOVITEC parts listed for your car.</p></div></header>
    <ul className={styles.grid} aria-label="Ferrari 812 versions">{versions.map(version => <li key={version.key}>
      <Link className={styles.card} href={shopBrandHref('novitec', { make: 'ferrari', model: '812', body: version.key })}>
        <span className={styles.picture}>{version.image && <SelectorCarCutout src={version.image} sizes="(max-width: 1100px) 45vw, 30vw" />}</span>
        <span className={styles.cardLabel}><span><small>Ferrari</small><strong>{version.name}</strong></span><ArrowUpRight size={20} aria-hidden="true" /></span>
      </Link>
    </li>)}</ul>
    <MoreFromBrands supplier="novitec" makes={[{ key: 'ferrari', name: 'Ferrari' }]} className={styles.moreFrom} />
  </div></div>;
}
