import type { CatalogProduct, Money, Product } from './types';

const skus = {
  rear: '02FE14903010',
  cross: '02FE14903004',
  straight: '02FE14903005',
  cat100: '02FE14903007',
  cat250: '02FE14903001',
} as const;

export type Midpipe = 'stock' | 'cross' | 'straight';
export type Downpipe = 'stock' | 'cat100' | 'cat250';
export type Part = { handle: string; href: string; sku: string; price: Money; image?: string };
export type SystemParts = {
  rear: Part; cross: Part; straight: Part;
  downpipes?: { cat100: Part; cat250: Part };
};

// Resolve by SKU, since Shopify can reorder options and the two prices need not stay equal.
export function capristoSystemParts(products: CatalogProduct[], groups: Product[] = []): SystemParts | null {
  function part(key: keyof typeof skus): Part | undefined {
    const sku = skus[key];
    const group = groups.find(p => p.variants.nodes.some(v => v.sku === sku));
    const variant = group?.variants.nodes.find(v => v.sku === sku);
    const item = group ?? products.find(p => p.handle === 'capristo-' + sku.toLowerCase());
    const price = variant ? variant.price : item?.priceRange.minVariantPrice;
    if (!item || !price || price.currencyCode !== 'AED' ||
        !Number.isFinite(Number(price.amount)) || Number(price.amount) <= 0) return;
    const id = variant?.id.split('/').pop();
    if (variant && (!id || !/^\d+$/.test(id))) return;
    const href = '/products/' + item.handle + (id ? '?variant=' + id : '');
    return { handle: item.handle, href, sku, price, image: variant ? variant.image?.url : item.featuredImage?.url };
  }
  const rear = part('rear');
  const cross = part('cross');
  const straight = part('straight');
  const cat100 = part('cat100');
  const cat250 = part('cat250');
  const downpipes = cat100?.image && cat250?.image ? { cat100, cat250 } : undefined;
  return rear && cross?.image && straight ? { rear, cross, straight, downpipes } : null;
}

export function systemSelection(parts: SystemParts, valved: boolean, centre: Midpipe, catalyst: Downpipe = 'stock') {
  const selected = [
    ...(valved ? [{ ...parts.rear, title: 'Valved rear exhaust' }] : []),
    ...(centre === 'stock' ? [] : [{
      ...parts[centre], title: centre === 'cross' ? 'Heat-shielded X-pipe' : 'Heat-shielded straight pipes',
    }]),
    ...(catalyst === 'stock' || !parts.downpipes ? [] : [{
      ...parts.downpipes[catalyst], title: catalyst === 'cat100' ? '100-cell sport cat downpipes' : '250-cell sport cat downpipes',
    }]),
  ];
  return { selected, total: partsTotal(selected) };
}

export function partsTotal(selected: Part[]) {
  const fils = selected.reduce((sum, part) => sum + Math.round(Number(part.price.amount) * 100), 0);
  return { amount: String(fils / 100), currencyCode: 'AED' };
}
