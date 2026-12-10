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
  title: 'NOVITEC Ferrari F8 Tributo and Spider',
  description: 'Choose your Ferrari F8 Tributo or Spider and explore NOVITEC parts for your car.',
  alternates: { canonical: '/upgrades/novitec/ferrari/f8' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
};

const versions = [
  { key: 'spider', name: 'F8 Spider' },
  { key: 'tributo', name: 'F8 Tributo' },
].map(version => ({ ...version, image: novitecShopProfile('f8', version.key)?.src }));

export default function NovitecF8() {
  return <div className={styles.page}><div className={styles.inner}>
    <PartnerBreadcrumbs partner={{ slug: 'novitec', name: 'NOVITEC' }} marque="Ferrari" model="F8" />
    <header className={styles.heading}><div><h1>Choose your F8.</h1><p>Select your version to explore NOVITEC parts listed for your car.</p></div>
      <Link href={shopBrandHref('novitec', { make: 'ferrari', model: 'f8' })} className={styles.all}>Shop all F8 parts <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </header>
    <ul className={styles.grid} aria-label="Ferrari F8 versions">{versions.map(version => <li key={version.key}>
      <Link className={styles.card} href={shopBrandHref('novitec', { make: 'ferrari', model: 'f8', body: version.key })}>
        <span className={styles.picture}>{version.image && <SelectorCarCutout src={version.image} sizes="(max-width: 1100px) 45vw, 30vw" />}</span>
        <span className={styles.cardLabel}><span><small>Ferrari</small><strong>{version.name}</strong></span><ArrowUpRight size={20} aria-hidden="true" /></span>
      </Link>
    </li>)}</ul>
    <MoreFromBrands supplier="novitec" makes={[{ key: 'ferrari', name: 'Ferrari' }]} className={styles.moreFrom} />
  </div></div>;
}
