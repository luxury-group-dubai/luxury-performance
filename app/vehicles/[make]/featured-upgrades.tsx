import { makeCategoryParts } from '@/app/categories/[category]/catalogue';
import { compatibleVehicles } from '@/app/preview/shop/vehicle-data';
import type { VehicleChoice } from '@/app/preview/shop/vehicle-navigation';
import { AvailabilityBadge, FeaturedProducts } from '@/app/shop/featured-products';
import { variedProducts } from '@/lib/shop/varied-products';
import { inShopCategory } from '@/lib/shop/category-pages';
import { eligiblePart } from '@/lib/shop/vehicle-parts';
import { supersededProductHandles } from '@/lib/shop/related-products';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from '@/components/icons';
import { ShopProductCard } from '@/components/shop/shop-product-card';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import type { CatalogProduct } from '@/lib/shop/types';
import { FeaturedRow } from '@/app/shop/category-preview';
import { withFeaturedPhoto } from '@/lib/shop/featured-photos';
import s from './featured-upgrades.module.css';

// Editorial picks, in display order. Never substitute a part from a different model.
const featured = [
  ['ferrari-f8-valved-sport-exhaust-system', 'Valved Sport Exhaust System for Ferrari F8'],
  ['capristo-03fe13810006', 'Carbon Rear Diffuser for Ferrari 296'],
  ['novitec-nf10-wheel-set-purosangue', 'NF10 Centre Lock Forged Wheels for Ferrari Purosangue'],
  ['novitec-ferrari-12cilindri-f5-012-31', 'Sport Spring Set for Ferrari 12Cilindri'],
  ['novitec-ferrari-daytona-sp3-f1-999-10', 'Valved Exhaust System for Ferrari Daytona SP3'],
] as const;

function selectProducts(products: CatalogProduct[], make: string, name: string, model: string | undefined, limit: number) {
  const superseded = supersededProductHandles(products);
  const eligible = products.filter(product => !superseded.has(product.handle) && (product.availableForSale || 'draftReference' in product) && product.featuredImage
    && Number(product.priceRange.minVariantPrice.amount) > 0
    && eligiblePart(product));
  if (make === 'ferrari' && !model) return featured.flatMap(([handle, title]) => {
    const product = eligible.find(item => item.handle === handle);
    return product ? [{ product, title }] : [];
  }).slice(0, limit);

  return variedProducts(eligible, name, model, limit);
}

export function FeaturedUpgrades({ products, make, name, modelHref, model }: { products: CatalogProduct[]; make: string; name: string; modelHref?: string; model?: string }) {
  const picks = selectProducts(products, make, name, model, 5);
  if (!picks.length) return null;
  const stock = vehicleCardDetails(picks.map(item => item.product), false);

  return <section className={s.featured} aria-labelledby="featured-title">
    <div className={s.heading}>
      <h2 id="featured-title">Featured Products</h2>
      {modelHref ? <Link href={modelHref} prefetch={false}>All parts <ArrowUpRight size={16} aria-hidden /></Link>
        : model ? null : <a href="#models"><span>Browse models</span><span>Models</span> <ArrowDown size={16} aria-hidden /></a>}
    </div>
    <FeaturedRow>
      {picks.map(({ product, title }) => <ShopProductCard key={product.id} product={withFeaturedPhoto(product)} title={title}
        featured sizes="(max-width: 760px) 74vw, (max-width: 1050px) 40vw, (min-width: 1800px) 480px, 27vw"
        badge={<Suspense fallback={null}><AvailabilityBadge stock={stock} id={product.id} /></Suspense>} />)}
    </FeaturedRow>
  </section>;
}

type VehicleCategoryProps = {
  make: string;
  name: string;
  categories: { slug: string; name: string; href: string }[];
  models: VehicleChoice[];
  inventory: CatalogProduct[];
  initial?: string;
};

export function VehicleCategories({ make, name, categories, models, inventory, initial }: VehicleCategoryProps) {
  const previews = categories.flatMap(category => {
    const items = inventory.filter(product => inShopCategory(product, category.slug));
    const matches = compatibleVehicles(make, models, items);
    if (!matches.length) return [];
    const parts = makeCategoryParts(make, matches, items);
    const superseded = supersededProductHandles(parts);
    const eligible = parts.filter(part => eligiblePart(part) && !superseded.has(part.handle));
    const photographed = eligible.filter(part => part.featuredImage && (part.availableForSale || 'draftReference' in part)
      && Number(part.priceRange.minVariantPrice.amount) > 0);
    const picks = variedProducts(photographed, name, undefined, 5).map(pick => pick.product);
    // Keep small categories accessible even when only some parts have photos.
    for (const part of eligible) {
      if (picks.length === 5) break;
      if (!picks.includes(part)) picks.push(part);
    }
    return picks.length ? [{ ...category, count: parts.length, picks }] : [];
  });
  return <FeaturedProducts id="upgrades" initial={initial} previews={previews} />;
}
