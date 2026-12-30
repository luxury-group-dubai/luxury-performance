import type { CatalogProduct } from './shop/types';
import { partners } from '@/lib/partners';
import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { vehicleChoiceHref } from '@/app/preview/shop/vehicle-navigation';
import { suppliers, filterProducts } from '@/lib/shop/taxonomy';
import { hasNovitecProgramme } from '@/lib/shop/novitec-variants';
import { lamborghiniVariantFamilies } from '@/lib/shop/novitec-lamborghini-range';
import { huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import { brandDirectoryPath, carBrandPath, shopPathFilters, supplierVehicleHref } from '@/lib/shop/routes';
import { novitecModelKeys, novitecModelPath, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { zacoeBrandPath, zacoeMakes, zacoeModels } from '@/lib/shop/zacoe-range';

// Preserve the same canonical fitment destinations used by the vehicle picker.
export function cataloguePaths(products: CatalogProduct[]) {
  const routes = ['/vehicles'];
  const choices = buildVehicleChoices(products);
  const shopRoutes = new Set<string>(suppliers.filter(item => item.slug !== 'techart' && item.slug !== 'collectibles').map(item => `/shop/${item.slug}`));
  for (const [make, models] of Object.entries(choices)) {
    if (models.length) routes.push(carBrandPath(make));
    // Versions filter the model catalogue. Supplier galleries below still have their own URLs.
    for (const model of models) shopRoutes.add(vehicleChoiceHref(make, model));
    for (const model of models) for (const choice of model.variants ?? [model]) for (const brand of choice.brands) {
      const path = brand.href.split('?')[0];
      const segments = path.split('/');
      for (let length = 3; length <= segments.length; length++) {
        // TECHART indexes its brand and model destinations, not duplicate make/body selectors.
        if (segments[2] === 'techart') {
          if (length === 5 && ['911', 'cayenne'].includes(segments[4])) shopRoutes.add('/brands/techart/' + segments[4]);
          continue;
        }
        const route = segments.slice(0, length).join('/');
        if (route.startsWith('/shop/novitec/')) {
          const { make, model, body } = shopPathFilters(route);
          if (make && model && hasNovitecProgramme(make, model, body)) {
            shopRoutes.add(supplierVehicleHref('novitec', make, model, body));
            continue;
          }
          if ((make === 'mclaren' || make === 'rolls_royce') && !model) {
            shopRoutes.add('/brands/novitec/' + make.replaceAll('_', '-'));
            continue;
          }
        }
        shopRoutes.add(route);
      }
    }
  }
  for (const version of lamborghiniVariantFamilies.huracan) {
    const scope = { brand: 'novitec', make: 'lamborghini', model: 'huracan', body: version.key };
    for (const submodel of huracanVersions(scope)) {
      const exact = { ...scope, submodel: submodel.key };
      if (filterProducts(products, exact).length) shopRoutes.add(supplierVehicleHref('novitec', 'lamborghini', 'huracan', version.key, undefined, submodel.key));
    }
  }
  for (const route of shopRoutes) routes.push(brandDirectoryPath(route) ?? route);
  const lamborghiniModels = novitecModelKeys(novitecProductsForMake(products, 'lamborghini'), 'lamborghini');
  routes.push(...lamborghiniModels.filter(model => Object.hasOwn(lamborghiniVariantFamilies, model)).map(model => novitecModelPath('lamborghini', model)));
  routes.push(...zacoeMakes.map(make => zacoeBrandPath(make.slug)), ...zacoeModels.map(model => zacoeBrandPath(model.make, model.model)));
  routes.push('/brands', ...partners.map(p => `/brands/${p.slug}`), ...['ferrari', 'lamborghini', 'mclaren', 'rolls-royce'].map(make => `/brands/novitec/${make}`));
  return new Set(routes);
}
