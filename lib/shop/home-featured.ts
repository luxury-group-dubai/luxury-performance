import { lxpCategories, lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { supersededProductHandles } from '@/lib/shop/related-products';
import { eligiblePart, shopFeaturedOrder } from '@/lib/shop/vehicle-parts';
import type { CatalogProduct } from '@/lib/shop/types';
import { variedProducts } from './varied-products';
import { categoryPhotoOrder, fiRevuelto, highlights, withFeaturedPhoto } from './featured-photos';

export function featuredProductTabs(catalogue: CatalogProduct[]) {
  const products = catalogue.filter(product => !('draftReference' in product));
  const superseded = supersededProductHandles(products);
  const available = shopFeaturedOrder(products.filter(product =>
    product.availableForSale && product.featuredImage && Number(product.priceRange.minVariantPrice.amount) > 0 &&
    product.handle !== 'techart-gtstreet-r-aerokit-for-porsche-911-992-1-turbo-turbo-s' &&
    eligiblePart(product) && !superseded.has(product.handle)
  )).map(withFeaturedPhoto);
  const category = new Map(products.map(item => [item.id, lxpCategoryOf(item).slug]));
  const picks = (items: CatalogProduct[]) => variedProducts(items, '', undefined, 5).map(pick => pick.product);
  // Only this FI draft can join the local homepage. Keep shop counts and category results live-only.
  const preview = process.env.NODE_ENV === 'development' && catalogue.find(item =>
    item.handle === fiRevuelto && item.vendor === 'FI Exhaust' && item.tags.includes('fi-2026') &&
    'draftReference' in item && item.featuredImage && Number(item.priceRange.minVariantPrice.amount) > 0 && eligiblePart(item)
  );
  const featured = Array.from(highlights.keys()).flatMap(handle => {
    const live = available.find(item => item.handle === handle);
    if (live) return [live];
    return handle === fiRevuelto && preview ? [withFeaturedPhoto(preview)] : [];
  });
  // Keep five live slots and add the sixth when FI is available.
  const limit = highlights.size - Number(!featured.some(item => item.handle === fiRevuelto));
  const all = featured.length === limit ? featured : [...featured, ...picks(available.filter(item => !featured.includes(item)))].slice(0, limit);
  if (!all.length) return [];
  const byHandle = new Map(available.map(item => [item.handle, item]));
  return [
    { slug: 'all', name: 'All Categories', count: products.length, href: '/shop', picks: all },
    ...lxpCategories.flatMap(({ slug, name }) => {
      const selected = categoryPhotoOrder.flatMap(handle => {
        const item = byHandle.get(handle);
        return item && category.get(item.id) === slug ? [item] : [];
      }).slice(0, 5);
      if (selected.length < 5) {
        const rest = available.filter(item => category.get(item.id) === slug && !selected.includes(item));
        selected.push(...picks(rest).slice(0, 5 - selected.length));
      }
      if (!selected.length) return [];
      const count = products.filter(item => category.get(item.id) === slug).length;
      const label = slug === 'body-kits-and-aero' ? 'Body Kits & Aerodynamics' : name;
      return [{ slug, name: label, count, href: '/shop?upgrade=' + slug + '#parts', picks: selected }];
    }),
  ];
}
