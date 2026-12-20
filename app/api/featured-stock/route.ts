import { getStockGroups } from '@/app/shop/stock-groups';
import { stockCollections } from '@/lib/shop/stock-collections';
import { featuredStock } from '@/lib/shop/featured-stock';
import { getCatalog } from '@/lib/shop/storefront';

export async function GET(request: Request) {
  try {
    const { stockProducts, usedStockProducts, stockFailed } = await getStockGroups(await getCatalog());
    if (stockFailed) throw new Error('Stock unavailable');
    const items = featuredStock(stockProducts, usedStockProducts);
    const data = new URL(request.url).searchParams.has('menu')
      ? { items, counts: stockCollections(stockProducts, usedStockProducts).counts }
      : items;
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, max-age=15' },
    });
  } catch {
    return Response.json([], { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
