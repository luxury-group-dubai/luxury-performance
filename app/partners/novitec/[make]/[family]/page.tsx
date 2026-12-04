import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { PartnerBreadcrumbs } from '@/components/partner-breadcrumbs';
import { addedFerrariFamilies } from '@/lib/shop/novitec-ferrari-range';
import { novitecModelCover, novitecModelName, novitecModelPath, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { shopBrandHref } from '@/lib/shop/routes';
import { getCatalog } from '@/lib/shop/storefront';
import { tagsFor } from '@/lib/shop/taxonomy';
import styles from '../models.module.css';

type Props = { params: Promise<{ make: string; family: string }> };
const variantsByModel: Record<string, readonly { key: string; name: string; model: string; tag: string }[]> = addedFerrariFamilies;
const ferrariVariants = (make: string, family: string) =>
  make === 'ferrari' && Object.hasOwn(variantsByModel, family) ? variantsByModel[family] : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { make, family } = await params;
  if (!ferrariVariants(make, family)) return {};
  const name = novitecModelName(family);
  return {
    title: `NOVITEC Ferrari ${name} Versions`,
    description: `Choose your Ferrari ${name} version and explore the NOVITEC parts for your car.`,
    alternates: { canonical: novitecModelPath(make, family) },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
  };
}

export default async function FerrariVersions({ params }: Props) {
  const { make, family } = await params;
  const versions = ferrariVariants(make, family);
  if (!versions) notFound();
  const products = novitecProductsForMake(await getCatalog(), make);
  const models = new Set(products.flatMap(product => tagsFor(product, 'model')));
  const available = versions.filter(version => models.has(version.tag));
  if (!available.length) notFound();
  const name = novitecModelName(family);

  return <div className={styles.page}><div className={styles.inner}>
    <PartnerBreadcrumbs partner={{ slug: 'novitec', name: 'NOVITEC' }} marque="Ferrari" model={name} />
    <header className={styles.heading}>
      <div><h1>Choose your {name}.</h1><p>Select your version to explore NOVITEC parts for your car.</p></div>
    </header>
    <ul className={styles.grid} aria-label={`Ferrari ${name} versions`}>{available.map(version => {
      const cover = novitecModelCover(version.model);
      return <li key={version.key}>
        <Link className={styles.card} href={shopBrandHref('novitec', { make, model: family, body: version.key })}>
          <span className={styles.picture}>{cover && <Image src={cover} alt="" fill sizes="(max-width: 700px) 45vw, (max-width: 1100px) 45vw, 30vw" quality={90} className={styles.image} />}</span>
          <span className={styles.cardLabel}><span><small>Ferrari</small><strong>{version.name}</strong></span><ArrowUpRight size={20} aria-hidden="true" /></span>
        </Link>
      </li>;
    })}</ul>
  </div></div>;
}
