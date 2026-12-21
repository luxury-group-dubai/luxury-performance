import Image from 'next/image';
import Link from 'next/link';
import { ActionArrow } from '@/components/action-arrow';
import { MenuLogo } from '@/components/shop-menu-cards';
import { partnerCardImages } from '@/lib/brand-hero-images';
import { partnerForSupplier, type Partner } from '@/lib/partners';
import { supplierVehicleHref } from '@/lib/shop/routes';
import { suppliers, supplierOf } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import upgradeDirectory from '@/app/brands/directory.module.css';
import landing from './brand.module.css';
import { upgradeBrandDescription } from './upgrade-brand-copy';

export function upgradeBrandCard(partner: Partner, href: string, description: string) {
  const image = partnerCardImages[partner.slug]?.image ?? partner.image;
  return { name: partner.name, artwork: partner.slug, image, href, description };
}

export function UpgradeBrandCards({ partners }: { partners: ReturnType<typeof upgradeBrandCard>[] }) {
  if (!partners.length) return null;
  function photoSizes(index: number) {
    if (partners.length === 1) return '(max-width: 760px) 46vw, 38vw';
    if (partners.length === 2) return '50vw';
    if (partners.length === 5) return index < 3 ? '(min-width: 1000px) 33vw, 50vw' : '50vw';
    return '(max-width: 999px) 50vw, 25vw';
  }
  return <section className={landing.section} aria-labelledby="upgrade-brands">
    <h2 id="upgrade-brands">Shop by brand</h2>
    <nav className={landing.upgradeBrandGrid} data-count={partners.length} aria-labelledby="upgrade-brands">
      {partners.map((partner, index) => <Link key={partner.href} href={partner.href} className={landing.upgradeBrandCard} aria-label={[partner.name, partner.description].filter(Boolean).join('. ')} prefetch={false}>
        <span className={`${upgradeDirectory.card} ${landing.upgradeBrandPhoto}`} data-brand={partner.artwork}>
          <Image className={upgradeDirectory.photo} src={partner.image} alt="" fill sizes={photoSizes(index)} loading="lazy" />
          <span className={landing.upgradeBrandMark}>
            <MenuLogo item={partner} reveal />
            <ActionArrow size={14} strokeWidth={2.75} />
          </span>
        </span>
        <span className={landing.upgradeBrandDescription}>{partner.description}</span>
      </Link>)}
    </nav>
  </section>;
}

type VehicleProps = {
  make: string;
  model: string;
  body?: string;
  name: string;
  products: readonly CatalogProduct[];
};

export function VehicleUpgradeBrands({ make, model, body, name, products }: VehicleProps) {
  // A single listing can fit several versions. Count it once on the model page.
  const groups = new Map<string, Map<string, CatalogProduct>>();
  for (const product of products) {
    const supplier = supplierOf(product);
    if (!groups.has(supplier)) groups.set(supplier, new Map());
    groups.get(supplier)!.set(product.id, product);
  }
  const partners = suppliers.flatMap(({ slug }) => {
    const parts = groups.get(slug);
    const partner = partnerForSupplier(slug);
    if (!partner || !parts) return [];
    const href = supplierVehicleHref(slug, make, model, body);
    const destination = href.startsWith('/vehicles/') ? href + '#parts' : href;
    return [upgradeBrandCard(partner, destination, upgradeBrandDescription([...parts.values()], name))];
  });
  if (!partners.length) return null;
  return <div data-vehicle-brands className={landing.page + ' ' + landing.vehicleBrands}>
    <UpgradeBrandCards partners={partners} />
  </div>;
}
