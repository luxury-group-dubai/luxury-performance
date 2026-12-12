import type { MetadataRoute } from 'next';
import { inStockShopPath } from '@/lib/shop/taxonomy';
import { partners } from '@/lib/partners';
import { getCatalog } from '@/lib/shop/storefront';
import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import { suppliers } from '@/lib/shop/taxonomy';
import { addedFerrariFamilies } from '@/lib/shop/novitec-ferrari-range';
import { lamborghiniVariantFamilies } from '@/lib/shop/novitec-lamborghini-range';
import { huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import { shopBrandHref } from '@/lib/shop/routes';
import { filterProducts } from '@/lib/shop/taxonomy';
import { novitecModelKeys, novitecModelPath, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { newsArticles } from '@/lib/news';
import { carBrandPath } from './brands/catalogue';
import { policyDefinitions } from '@/lib/shop/policies';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3002';
  const routes = ['/', '/about', '/contact', '/news', '/tuning', '/tuning/obd-killer', '/novitec-12cilindri-n-largo'];
  routes.push(...policyDefinitions.map(({ slug }) => `/policies/${slug}`));

  if (process.env.SHOP_SEO_LIVE === 'true') {
    const products = await getCatalog();
    const choices = buildVehicleChoices(prepareBrandCatalogue(products));
    const shopRoutes = new Set<string>(['/brands', inStockShopPath, ...suppliers.map(item => `/shop/${item.slug}`)]);
    for (const [make, models] of Object.entries(choices)) {
      if (models.length) routes.push(carBrandPath(make));
      for (const model of models) for (const choice of model.variants ?? [model]) for (const brand of choice.brands) {
        const path = brand.href.split('?')[0];
        const segments = path.split('/');
        for (let length = 3; length <= segments.length; length++) {
          // TECHART indexes its brand and model destinations, not duplicate make/body selectors.
          if (segments[2] === 'techart' && length !== 3 && length !== 5) continue;
          shopRoutes.add(segments.slice(0, length).join('/'));
        }
      }
    }
    for (const version of lamborghiniVariantFamilies.huracan) {
      const scope = { brand: 'novitec', make: 'lamborghini', model: 'huracan', body: version.key };
      for (const submodel of huracanVersions(scope)) {
        const exact = { ...scope, submodel: submodel.key };
        if (filterProducts(products, exact).length) shopRoutes.add(shopBrandHref('novitec', exact));
      }
    }
    routes.push(...shopRoutes);
    const ferrariModels = novitecModelKeys(novitecProductsForMake(products, 'ferrari'), 'ferrari');
    routes.push(...ferrariModels.filter(model => Object.hasOwn(addedFerrariFamilies, model)).map(model => novitecModelPath('ferrari', model)));
    const lamborghiniModels = novitecModelKeys(novitecProductsForMake(products, 'lamborghini'), 'lamborghini');
    routes.push(...lamborghiniModels.filter(model => Object.hasOwn(lamborghiniVariantFamilies, model)).map(model => novitecModelPath('lamborghini', model)));
    routes.push('/news/archive', '/upgrades', ...partners.map(p => `/upgrades/${p.slug}`), ...['ferrari', 'lamborghini', 'mclaren', 'rolls-royce'].map(make => `/upgrades/novitec/${make}`), ...['f8', '812', 'sf90', '12cilindri'].map(model => `/upgrades/novitec/ferrari/${model}`), ...newsArticles.map(story => `/news/${story.slug}`), '/shop', ...products.map(p => `/products/${p.handle}`));
  }

  return [...new Set(routes)].map(path => ({ url: new URL(path, origin).toString() }));
}
