import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { label, tagsFor } from '@/lib/shop/taxonomy';
import { vehicleMenu } from '@/lib/shop-navigation';
import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';

export async function GET(request: Request) {
  try {
    const products = await getVehicleCatalog();
    const models = new URL(request.url).searchParams.has('finder')
      ? buildVehicleChoices(prepareBrandCatalogue(products))
      : Object.fromEntries(vehicleMenu.map(item => {
      const make = item.make;
      const scope = products.filter(product => tagsFor(product, 'make').includes(make));
      return [make, [...new Set(scope.flatMap(product => tagsFor(product, 'model')))].sort().map(slug => ({ slug, name: label(slug).replace(/\bGt(\d+)rs\b/gi, 'GT$1 RS').replace(/\bGt(\d+)\b/gi, 'GT$1').replace(/\bGts\b/gi, 'GTS') }))];
    }));
    return Response.json(models, { headers: { 'Cache-Control': process.env.NODE_ENV === 'development' ? 'no-store' : 'public, max-age=300, stale-while-revalidate=600' } });
  } catch {
    return Response.json({ error: 'Could not load vehicle models' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
