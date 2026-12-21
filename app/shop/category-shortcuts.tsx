import { usePathname, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { CategoryPreview } from './category-preview';
import { tagsFor } from '@/lib/shop/taxonomy';
import { lxpCategories } from '@/lib/shop/lxp-categories';
import type { ListingProduct } from './product-listing';
import s from './category-shortcuts.module.css';

type Props = {
  programme: string;
  products: ListingProduct[];
  categoryOf: (item: ListingProduct) => string;
  renderCard: (item: ListingProduct) => ReactNode;
};

function examples(group: ListingProduct[], leading: Set<ListingProduct>) {
  // Prefer different makes, then different models. Fall back to the rest of
  // the filtered category if there are fewer than five photographed parts.
  const picks = new Set<ListingProduct>();
  const makes = new Set<string>();
  const models = new Set<string>();
  function take(items: ListingProduct[], matches: (item: ListingProduct) => boolean) {
    for (const item of items) {
      if (picks.size === 5) break;
      if (picks.has(item) || !matches(item)) continue;
      picks.add(item);
      tagsFor(item, 'make').forEach(make => makes.add(make));
      tagsFor(item, 'model').forEach(model => models.add(model));
    }
  }
  const available = group.filter(item => item.availableForSale && item.featuredImage &&
    Number(item.priceRange.minVariantPrice.amount) > 0);
  const preferred = available.filter(item => item.reference && !leading.has(item) && !/\bbadge\b/i.test(item.cardTitle));
  take(preferred, item => tagsFor(item, 'make').some(make => !makes.has(make)));
  take(preferred, item => tagsFor(item, 'model').some(model => !models.has(model)));
  take(preferred, () => true);
  take(available, () => true);
  take(group, () => true);
  return [...picks];
}

export function CategoryShortcuts({ programme, products, categoryOf, renderCard }: Props) {
  const params = useSearchParams();
  const path = usePathname();
  const heading = <h2 className={s.products}>{programme} products</h2>;
  if (path === '/brands/capristo') return heading;

  const groups = new Map<string, ListingProduct[]>();
  for (const product of products) {
    const key = categoryOf(product);
    const group = groups.get(key);
    if (group) group.push(product);
    else groups.set(key, [product]);
  }
  const categories = lxpCategories.filter(({ slug }) => groups.has(slug));
  if (categories.length < 2) return heading;

  const leading = new Set(products.slice(0, 4));
  const previews = categories.map(({ slug, name }) => {
    const group = groups.get(slug)!;
    const query = new URLSearchParams(params);
    query.set('upgrade', slug);
    query.delete('page');
    return { slug, name, href: path + '?' + query + '#parts', count: group.length,
      cards: examples(group, leading).map(renderCard) };
  });
  return <>
    <CategoryPreview categories={previews} initial={params.get('upgrade') ?? undefined} />
    {heading}
  </>;
}
