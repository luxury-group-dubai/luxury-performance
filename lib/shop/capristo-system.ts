import type { CatalogProduct, Money } from './types';

const handles = {
  rear: 'capristo-02fe14903010',
  cross: 'capristo-02fe14903004',
  straight: 'capristo-02fe14903005',
} as const;

export type Midpipe = 'stock' | 'cross' | 'straight';
type Part = { handle: string; price: Money; image?: string };
export type SystemParts = Record<keyof typeof handles, Part>;

// Only pass the reviewed components to the client. No separate price feed.
export function capristoSystemParts(products: CatalogProduct[]): SystemParts | null {
  function part(key: keyof typeof handles): Part | undefined {
    const item = products.find(p => p.handle === handles[key]);
    const price = item?.priceRange.minVariantPrice;
    if (!item || !price || price.currencyCode !== 'AED' ||
        !Number.isFinite(Number(price.amount)) || Number(price.amount) <= 0) return;
    return { handle: item.handle, price, image: item.featuredImage?.url };
  }
  const rear = part('rear');
  const cross = part('cross');
  const straight = part('straight');
  return rear && cross?.image && straight ? { rear, cross, straight } : null;
}

export function systemSelection(parts: SystemParts, valved: boolean, centre: Midpipe) {
  const selected = [
    ...(valved ? [{ ...parts.rear, title: 'Valved rear exhaust' }] : []),
    ...(centre === 'stock' ? [] : [{
      ...parts[centre], title: centre === 'cross' ? 'Heat-shielded X-pipe' : 'Heat-shielded straight pipes',
    }]),
  ];
  const fils = selected.reduce((sum, part) => sum + Math.round(Number(part.price.amount) * 100), 0);
  return { selected, total: { amount: String(fils / 100), currencyCode: 'AED' } };
}
