import { getCatalog } from '@/lib/shop/storefront';
import { ShopEntryPreview } from '../preview/shop/shop-entry';
import { stockCards } from '@/lib/shop/stock-catalogue';
import { featuredMakes } from '@/lib/shop/multi-make-catalogue';
import { StockPanel } from '../preview/shop/stock-panel';
import { getStockGroups } from './stock-groups';
import { buildVehicleChoices } from '../preview/shop/vehicle-data';
import { prepareBrandCatalogue } from '../preview/shop/brand-catalogue';
import type { VehicleChoices } from '../preview/shop/vehicle-navigation';

export async function ShopEntryPage({ inStock = false, vehicleChoices }: { inStock?: boolean; vehicleChoices?: VehicleChoices }) {
  if (vehicleChoices) return <ShopEntryPreview models={vehicleChoices} />;
  const products = await getCatalog();
  const models = buildVehicleChoices(prepareBrandCatalogue(products));
  if (!inStock) return <ShopEntryPreview models={models} />;
  const { stockProducts, usedStockProducts, stockFailed } = await getStockGroups(products);
  return <StockPanel stockProducts={stockCards(stockProducts, models)} usedStockProducts={stockCards(usedStockProducts, models)}
    stockFailed={stockFailed} featuredMakes={featuredMakes} />;
}
