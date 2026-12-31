export type Money = { amount: string; currencyCode: string };
export type VehicleFitment = { key: string; generation?: string; generationLabel?: string; version: string };
export type Photo = { url: string; altText: string | null };
export type CardPhotoSource = Pick<CatalogProduct, 'handle' | 'featuredImage'>;
export type CatalogProduct = { id: string; title: string; handle: string; vendor: string; productType: string; tags: string[]; featuredImage: Photo | null; priceRange: { minVariantPrice: Money }; availableForSale: boolean; createdAt?: string; updatedAt?: string; seo?: { title: string | null; description: string | null }; programmeCategory?: string };
export type Variant = { id: string; title: string; sku: string | null; availableForSale: boolean; currentlyNotInStock: boolean; requiresShipping: boolean; price: Money; image: Photo | null; selectedOptions: { name: string; value: string }[] };
export type Product = CatalogProduct & { description: string; descriptionHtml: string; seo: { title: string | null; description: string | null }; images: { nodes: Photo[] }; variants: { nodes: Variant[]; pageInfo: { hasNextPage: boolean } } };
export type ProductDetailsPanel = { primaryHtml: string; secondaryHtml: string };
export type ProductDetailsContent = {
  description: ProductDetailsPanel;
  fitment?: ProductDetailsPanel;
  included?: ProductDetailsPanel;
  installation?: ProductDetailsPanel;
  fitmentNote?: string;
  faq: { question: string; answerHtml: string }[];
};
export type VariantConfiguration = {
  fitment: string[];
  photos: string[];
  motorsport: boolean;
  details: ProductDetailsContent;
};
export type InstallationService = { handle: string; title: string; variantId: string; price: Money };
export type CartLine = { thumbnailUrl?: string; confirmTiming?: boolean; installation?: InstallationService & { quantity: number; included: boolean }; id: string; quantity: number; attributes: { key: string; value: string }[]; cost: { totalAmount: Money }; merchandise: Variant & { product: { title: string; handle: string; featuredImage: Photo | null } } };
export type Cart = { id?: string; checkoutUrl?: string; totalQuantity: number; cost: { subtotalAmount: Money }; lines: { nodes: CartLine[]; pageInfo: { hasNextPage: boolean } } };
export type OrderPlan = { stock: number; inCart: number; stocked: number; special: number };
export type CartReply = { cart?: Cart | null; message?: string; confirmation?: OrderPlan; warnings?: { message: string }[]; addedQuantity?: number; systemConfirmation?: string[]; addedVariantIds?: string[] };
const moneyFormatter = (m: Money) => new Intl.NumberFormat('en-AE', {
  style: 'currency',
  currency: m.currencyCode,
  maximumFractionDigits: Number(m.amount) % 1 ? 2 : 0,
});
export const money = (m: Money) => moneyFormatter(m).format(Number(m.amount));
export const moneyParts = (m: Money) => moneyFormatter(m).formatToParts(Number(m.amount));

export function catalogPriceBounds(products: readonly CatalogProduct[]) {
  const prices = products.map(product => Number(product.priceRange.minVariantPrice.amount));
  return prices.length ? { floor: Math.floor(Math.min(...prices)), ceiling: Math.ceil(Math.max(...prices)) } : { floor: 0, ceiling: 0 };
}
