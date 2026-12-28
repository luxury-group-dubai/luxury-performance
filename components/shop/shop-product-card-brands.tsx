import Image from 'next/image';
import { ProductBadgeRibbon } from './product-badge-ribbon';
import { CategoryIcon } from './category-icon';
import { lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { ManufacturerLogo } from './manufacturer-logo';
import { brandMenu, vehicleMenu } from '@/lib/shop-navigation';
import { valvetronicVehicles as vehicleBrands } from '@/lib/valvetronic-vehicles';
import { valvetronicVehicles as verifiedValvetronicVehicles } from '@/lib/shop/valvetronic-fitment';
import { categoryOf, label, supplierOf, suppliers, tagsFor } from '@/lib/shop/taxonomy';
import { gintaniRangeMake } from '@/lib/shop/gintani-range';
import { stockMakes } from '@/lib/shop/stock-makes';
import type { CatalogProduct } from '@/lib/shop/types';
import styles from './shop-product-card-brands.module.css';

const compactKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const menuVendors = new Map(brandMenu.map(brand => [compactKey(brand.name), brand]));
const supplierNames = new Map(suppliers.map(brand => [brand.slug, brand.name]));
const knownMakes = new Set([
  ...vehicleBrands.map(brand => brand.make ?? brand.mark.replaceAll('-', '_')),
  ...vehicleMenu.map(brand => brand.make),
  'alfa_romeo', 'alpina', 'bentley', 'jaguar',
]);
const excludedFitment = new Set(['fitment_pending', 'fit_universal', 'universal']);

type Mark = { src: string; label?: string; wordmark?: boolean; ink?: boolean };
const upgradeMarks: Record<string, Mark> = {
  novitec: { src: '/brand/novitec-n.svg', label: 'Novitec' },
  techart: { src: '/brand/crests/techart-black-lion-small.webp', label: 'Techart' },
  valvetronic: { src: '/brand/valvetronic.png', label: 'Valvetronic' },
  capristo: { src: '/brand/capristo-c.svg', label: 'Capristo' },
  gintani: { src: '/brand/gintani-g.webp' },
  zacoe: { src: '/brand/crests/zacoe-emblem.webp', ink: true },
  urban: { src: '/brand/urban.svg', label: 'Urban Automotive', wordmark: true, ink: true },
  'fi-exhaust': { src: '/brand/fi-exhaust.svg' },
  'liberty-walk': { src: '/brand/selectors/liberty-walk-symbol.webp', ink: true },
  voltrix: { src: '/brand/selectors/voltrix.webp', wordmark: true, ink: true },
  'lxp-tuning': { src: '/brand/lxp-winged-black.svg' },
  collectibles: { src: '/brand/lxp-winged-black.svg' },
};

function makeKeys(product: CatalogProduct, supplier: string) {
  if (supplier === 'collectibles' || product.tags.some(tag => excludedFitment.has(tag)) || /\buniversal\b/i.test(product.title)) return [];
  if (product.tags.includes('review_fitment')) {
    // The parts tag and the Gintani range confirm the make independently of trim fitment.
    const make = supplier === 'gintani' && gintaniRangeMake(product.handle);
    return make && tagsFor(product, 'make').includes(make) ? [make] : [];
  }
  const verified = supplier === 'valvetronic' ? verifiedValvetronicVehicles(product)?.map(vehicle => vehicle.make) : undefined;
  const makes = (verified ?? stockMakes(product)).map(make => {
    if (make === 'mercedes_benz' || make === 'mercedes_amg') return 'mercedes';
    return make === 'corvette' ? 'chevrolet' : make;
  });
  return [...new Set(makes.filter(make => knownMakes.has(make)))];
}

export function ShopProductCardBrands({ product, glass = false }: { product: CatalogProduct; glass?: boolean }) {
  const supplier = supplierOf(product);
  const vendor = product.vendor.trim();
  const menuVendor = supplier === 'oem' ? menuVendors.get(compactKey(vendor)) : undefined;
  const key = menuVendor?.artwork ?? supplier;
  const mark = upgradeMarks[key];
  const vendorName = supplier === 'oem' && !/^(genuine\s+)?oem$/i.test(vendor) ? menuVendor?.name ?? vendor : supplierNames.get(supplier);
  const name = mark?.label ?? vendorName;
  const makes = makeKeys(product, supplier);
  const showVendor = name && !makes.some(make => compactKey(label(make)) === compactKey(name));
  const category = categoryOf(product);
  const { slug } = lxpCategoryOf(product);

  return <ProductBadgeRibbon glass={glass}>
    {showVendor && <span className={styles.pill} data-vendor={mark ? true : undefined}>
      {mark && <Image src={mark.src} alt="" width={64} height={24} sizes={mark.wordmark ? '56px' : key === 'valvetronic' ? '72px' : '24px'} data-supplier={key} data-ink={mark.ink || undefined} className={mark.wordmark ? styles.wordmark : styles.symbol} />}
      <span className={mark?.wordmark ? styles.screenReaderName : styles.name}>{name}</span>
    </span>}
    {makes.map(make => <span className={styles.pill} key={make}>
      <span className={styles.carLogo} aria-hidden="true"><ManufacturerLogo make={make} name={label(make)} preferEmblem paper={!glass} emblemSizes="24px" /></span>
      <span className={styles.name}>{label(make)}</span>
    </span>)}
    <span className={styles.pill} data-category={slug}>
      <CategoryIcon slug={slug} />
      <span className={styles.name}>{category}</span>
    </span>
  </ProductBadgeRibbon>;
}
