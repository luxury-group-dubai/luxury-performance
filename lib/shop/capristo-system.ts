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
export type Part = { handle: string; href: string; sku: string; price: Money; image?: string; previewOnly?: boolean };
export type SystemParts = {
  rear: Part; cross: Part; straight: Part;
  inserts: (Part & { selectedOptions: { name: string; value: string }[] })[];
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
  const exhaust = groups.find(p => p.handle === 'capristo-02fe14903010');
  const inserts = exhaust?.variants.nodes.flatMap(({ id, sku, price, selectedOptions, availableForSale }) => {
    const number = id.split('/').pop();
    if (!availableForSale || !sku || !number || !/^\d+$/.test(number) || !selectedOptions?.length ||
        price.currencyCode !== 'AED' || !(Number(price.amount) > 0)) return [];
    return [{ handle: exhaust.handle, href: '/products/' + exhaust.handle + '?variant=' + number, sku, price, selectedOptions }];
  }) ?? [];
  const rear = exhaust ? inserts[0] : part('rear');
  const cross = part('cross');
  const straight = part('straight');
  const cat100 = part('cat100');
  const cat250 = part('cat250');
  const downpipes = cat100?.image && cat250?.image ? { cat100, cat250 } : undefined;
  return rear && cross?.image && straight ? { rear, inserts, cross, straight, downpipes } : null;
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

export type ReviewPart = Part & {
  title: string;
  detail?: string;
  note?: string;
  selectedOptions?: { name: string; value: string }[];
};
export type SystemRequest = {
  configuration: string;
  parts: { handle: string; sku: string; variantId: string | null; fils: number }[];
};

export function systemRequest(model: string, selected: ReviewPart[], stock: string[]): SystemRequest {
  return {
    configuration: model + (stock.length ? ' · Keeping stock: ' + stock.join(', ') : ''),
    parts: selected.map(({ handle, sku, href, price }) => ({
      handle, sku, variantId: new URLSearchParams(href.split('?')[1]).get('variant'),
      fils: Math.round(Number(price.amount) * 100),
    })),
  };
}

export function validSystem(request: unknown): request is SystemRequest {
  const system = request as SystemRequest | undefined;
  return typeof system?.configuration === 'string' && system.configuration.length > 0 &&
    system.configuration.length <= 255 && !/[\r\n]/.test(system.configuration) &&
    Array.isArray(system.parts) && system.parts.length > 0 && system.parts.length <= 6 &&
    system.parts.every(p => typeof p?.handle === 'string' && /^capristo-[a-z0-9_-]+$/.test(p.handle) &&
      typeof p.sku === 'string' && !!p.sku && Number.isSafeInteger(p.fils) && p.fils > 0 &&
      (p.variantId === null || (typeof p.variantId === 'string' && /^\d+$/.test(p.variantId)))) &&
    new Set(system.parts.map(p => p.sku)).size === system.parts.length;
}

// Standalone parts only have a SKU. Grouped choices must also match the exact product link.
export function systemVariant(product: Product, part: SystemRequest['parts'][number]) {
  if (product.handle !== part.handle || product.variants.pageInfo.hasNextPage) return;
  const matches = product.variants.nodes.filter(v => v.sku === part.sku &&
    (part.variantId === null || v.id === 'gid://shopify/ProductVariant/' + part.variantId));
  const variant = matches[0];
  if (matches.length === 1 && variant.availableForSale && variant.price.currencyCode === 'AED' &&
    Math.round(Number(variant.price.amount) * 100) === part.fils) return variant;
}

export function systemEnquiry(configuration: string, selected: ReviewPart[], brand = 'CAPRISTO') {
  const amount = (price: Money) => 'AED ' + Number(price.amount).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return [
    'Hi Luxury Performance, could you confirm fitment, availability and delivery timing for this ' + brand + ' system?',
    configuration,
    ...selected.map(part => [
      part.title + ' — ' + amount(part.price),
      ...(part.selectedOptions ?? []).filter(field => field.name !== 'Title').map(field => field.name + ': ' + field.value),
      part.note,
      'SKU: ' + part.sku,
      'https://www.luxuryperformance.com' + part.href,
    ].filter(Boolean).join('\n')),
    'Parts total: ' + amount(partsTotal(selected)) + ' (excluding installation)',
  ].join('\n\n');
}
