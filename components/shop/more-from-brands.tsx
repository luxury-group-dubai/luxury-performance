import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { BrandArtwork } from '@/components/brand-artwork';
import { LogoOnPaperFilter } from '@/components/logo-on-paper-filter';
import { partners } from '@/lib/partners';
import { carBrandPath } from '@/lib/shop/routes';
import { ManufacturerLogo } from './manufacturer-logo';
import styles from './product-related.module.css';

function BrandTile({ href, name, children }: { href: string; name: string; children: ReactNode }) {
  return <Link className={styles.brandTile} href={href} prefetch={false}>
    <span className={styles.mark} aria-hidden="true">{children}</span>
    <span className={styles.caption}>
      <span>More from</span>{' '}<span>{name} <ArrowUpRight size={15} aria-hidden="true" /></span>
    </span>
  </Link>;
}

type Props = {
  supplier?: string;
  makes: readonly { key: string; name: string }[];
  id?: string;
  className?: string;
  dark?: boolean;
};

export function MoreFromBrands({ supplier, makes, id = 'model-brand-links', className, dark = false }: Props) {
  const partner = supplier && partners.find(item => item.slug === supplier || item.supplier === supplier);
  if (!partner && !makes.length) return null;

  return <nav id={id} className={[styles.brands, className].filter(Boolean).join(' ')} data-surface={dark ? 'dark' : 'paper'} aria-label="More from these brands">
    {partner && <BrandTile href={`/upgrades/${partner.slug}`} name={partner.name}>
      {!dark && <LogoOnPaperFilter id="product-logo-on-paper" />}
      <BrandArtwork brand={partner.slug} labelled={false} sizes="(max-width: 700px) 150px, 220px" loading="lazy" />
    </BrandTile>}
    {makes.length > 0 && <div className={styles.carBrands}>
      {makes.map(({ key, name }) => <BrandTile key={key} href={carBrandPath(key)} name={name}>
        <ManufacturerLogo make={key} name={name} preferEmblem paper={!dark} />
      </BrandTile>)}
    </div>}
  </nav>;
}
