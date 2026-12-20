import type { StockCounts } from '@/lib/shop/stock-collections';
import { brandMenu, usedParts, limitedStock, vehicleMenu, type ShopMenuItem } from '@/lib/shop-navigation';
import { previewBrandPath, previewBrands } from './brand-catalogue';

export type PreviewShopTab = 'brands' | 'vehicles' | 'stock';
export const previewShopTabs: { key: PreviewShopTab; label: string; href: string }[] = [
  { key: 'brands', label: 'BY BRAND', href: '/brands' },
  { key: 'vehicles', label: 'BY VEHICLE', href: '/vehicles' },
  { key: 'stock', label: 'IN STOCK', href: '/in-stock' },
];
export const previewShopBrands: ShopMenuItem[] = brandMenu.map(item => {
  const brand = item.artwork!;
  if (brand === 'lxp-used' || brand === 'lxp-tuning' || brand === 'voltrix' || brand === 'collectibles') return item;
  if (brand === 'novitec' || previewBrands.some(value => value === brand)) return { ...item, href: previewBrandPath(brand) };
  return { ...item, href: `/contact?programme=${encodeURIComponent(item.name)}`, note: 'Private enquiry' };
});
export const previewPopularVehicles = vehicleMenu;
export const previewStockLinks = [
  { key: 'all', name: 'All', href: '/in-stock', description: 'Browse all available parts' },
  { key: 'new', name: 'New', href: '/in-stock?stock_group=new', description: 'New parts in stock' },
  { key: 'used', name: 'Used OEM', href: usedParts.href, description: 'Original parts, individually listed' },
  { key: 'urban', name: 'URBAN Kits', href: limitedStock.href, description: 'Available URBAN kits' },
] as const;

export function stockLinks(counts?: StockCounts, vehicle?: Pick<URLSearchParams, 'getAll'>) {
  return previewStockLinks.filter(item => item.key !== 'urban' || counts?.urban).map(item => {
    const [path, query] = item.href.split('?');
    const params = new URLSearchParams(query);
    for (const key of ['make', 'model']) {
      for (const value of vehicle?.getAll(key) ?? []) params.append(key, value);
    }
    return { ...item, href: params.size ? path + '?' + params : path,
      label: counts ? item.name + ' (' + counts[item.key] + ')' : item.name };
  });
}
