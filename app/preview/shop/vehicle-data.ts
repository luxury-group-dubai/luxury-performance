import { verifiedProductApplications } from '@/lib/shop/product-applications';
import { shopBrandHref, shopPathFilters, supplierVehicleHref } from '@/lib/shop/routes';
import { brandMenu } from '@/lib/shop-navigation';
import { filterProducts, supplierOf, suppliers, tagsFor } from '@/lib/shop/taxonomy';
import { novitecModelFamily, novitecModelName, novitecModelPickerCover, novitecShopProfile } from '@/lib/shop/novitec-models';
import { hasNovitecProgramme, novitecListedVariants } from '@/lib/shop/novitec-variants';
import type { CatalogProduct } from '@/lib/shop/types';
import { vehicleModelKey, type VehicleBrand, type VehicleChoice, type VehicleChoices } from './vehicle-navigation';
import { brandMakes, brandVehicleName, prepareBrandCatalogue } from './brand-catalogue';
import { valvetronicVehicles } from '@/lib/shop/valvetronic-fitment';
import { vehicleModelProfile } from './model-profile';
import { matchesVehicleModel, matchesVehicleVersion, modelOnlyExhausts, vehicleParts } from '@/lib/shop/vehicle-parts';

// Keep the full catalogue's model families when only one version matches a category.
export function compatibleVehicles(make: string, models: VehicleChoice[], products: CatalogProduct[]) {
  return models.flatMap(model => {
    const matches = (choice: VehicleChoice) => vehicleParts(products, make, choice.slug, choice.body).length > 0;
    if (!model.variants) return matches(model) ? [model] : [];
    const variants = model.variants.filter(matches);
    return variants.length || modelOnlyExhausts(products, make, model.slug).length ? [{ ...model, variants }] : [];
  });
}

export function productFitmentNavigation(product: CatalogProduct, fitmentHtml = '') {
  if (product.tags.some(tag => ['review_fitment', 'fitment_pending', 'universal', 'fit_universal'].includes(tag)) ||
      /\buniversal\b/i.test(product.title)) return { makes: [], models: [] };

  const [prepared] = prepareBrandCatalogue([product]);
  const choices = buildVehicleChoices([prepared]);
  // A shared part can establish both makes without establishing every make/model pair.
  const directoryMakes = brandMakes([prepared]).filter(make => Object.hasOwn(choices, make.key));
  const isValvetronic = supplierOf(product) === 'valvetronic';
  const sourceVehicles = isValvetronic ? valvetronicVehicles(product) : undefined;
  const explicitMakes = tagsFor(product, 'make');
  const hasModel = tagsFor(product, 'model').length > 0;
  const writtenApplications = Array.from(fitmentHtml.matchAll(/<(?:p|li)>([\s\S]*?)<\/(?:p|li)>/g), ([, html]) =>
    html.replace(/<[^>]+>/g, '').trim().toLowerCase().replace(/^(?:fits\s+|vehicle:\s*)/, ''));
  const makes = directoryMakes.filter(({ key, name }) => {
    if (sourceVehicles) return sourceVehicles.some(vehicle => vehicle.make === key);
    if (hasModel && explicitMakes.includes(key)) return true;
    // Some older imports have incomplete tags. Require the written application
    // to corroborate a make or model supplied by the directory's title repairs.
    return isValvetronic && writtenApplications.some(application => application.startsWith(name.toLowerCase() + ' '));
  });

  const supplier = supplierOf(product);
  const applications = verifiedProductApplications(product, new Set(makes.map(make => make.key)));
  const models = makes.flatMap(make => {
    const confirmed = new Set(applications.filter(app => app.make === make.key).map(app =>
      supplier === 'novitec' ? novitecModelFamily(make.key, app.model) ?? app.model : app.model));
    return choices[make.key].filter(model => confirmed.has(model.slug)).flatMap(model => {
      if (supplier === 'techart' && (make.key !== 'porsche' || !['911', 'cayenne'].includes(model.slug))) return [];
      const choice = (model.variants ?? [model]).flatMap(option => option.brands).find(brand => brand.slug === supplier);
      if (!choice) return [];
      const scope = shopPathFilters(choice.href);
      if (!scope.make || !scope.model) return [];
      const href = supplier === 'novitec' && hasNovitecProgramme(scope.make, scope.model)
        ? supplierVehicleHref(supplier, scope.make, scope.model)
        : shopBrandHref(supplier, { make: scope.make, model: scope.model });
      return [{ href, name: `${make.name} ${(make.key === 'bmw' ? model.name.replace(/(\d)I$/, '$1i') : model.name)}` }];
    });
  });
  return { makes, models };
}

export function buildVehicleChoices(products: CatalogProduct[], artwork: 'factory' | 'novitec' = 'factory'): VehicleChoices {
  // Collectibles describe the model they depict, not a compatible vehicle.
  const parts = products.filter(product => supplierOf(product) !== 'collectibles');
  return Object.fromEntries(brandMakes(parts).map(({ key: make }) => {
    const inventory = parts.filter(product => tagsFor(product, 'make').includes(make));
    const modelTags = new Map<string, Set<string>>();
    const tags = inventory.flatMap(product => tagsFor(product, 'model').filter(tag =>
      tagsFor(product, 'make').length === 1 || matchesVehicleModel(product, make, vehicleModelKey(make, tag))));
    for (const tag of new Set(tags)) {
      const family = novitecModelFamily(make, tag) ?? tag;
      const model = vehicleModelKey(make, family);
      const aliases = modelTags.get(model) ?? new Set<string>();
      if (model !== family) aliases.add(family);
      modelTags.set(model, aliases);
    }
    function brandsFor(model: string, body?: string, tag = model): VehicleBrand[] {
      return suppliers.filter(supplier => supplier.slug !== 'collectibles').flatMap(supplier => {
        const brandModel = supplier.slug === 'novitec' || model === '812' ? model : tag;
        let filters = { brand: supplier.slug, make, model: brandModel, ...(body ? { body } : {}) };
        if (supplier.slug === 'fi-exhaust') {
          const found = inventory.some(item => supplierOf(item) === supplier.slug && (body
            ? matchesVehicleVersion(item, make, model, body) : matchesVehicleModel(item, make, model)));
          if (!found) return [];
          return [{ slug: supplier.slug, name: supplier.name, artwork: supplier.slug,
            href: supplierVehicleHref(supplier.slug, make, model, body) }];
        }
        if (supplier.slug === 'gintani') {
          filters = { brand: supplier.slug, make, model };
          if (!filterProducts(inventory, filters).some(item => body
            ? matchesVehicleVersion(item, make, model, body) : matchesVehicleModel(item, make, model))) return [];
        } else if (body && make !== 'ferrari' && supplier.slug !== 'novitec') {
          filters = { brand: supplier.slug, make, model };
          if (!filterProducts(inventory, filters).some(item => matchesVehicleVersion(item, make, model, body))) return [];
        }
        if (!filterProducts(inventory, filters).length) {
          const alias = !body && [...(modelTags.get(model) ?? [])].find(model =>
            filterProducts(inventory, { ...filters, model }).length);
          if (!alias) return [];
          filters = { ...filters, model: alias };
        }
        const artwork = brandMenu.find(brand => brand.artwork === supplier.slug);
        return [{ ...artwork, slug: supplier.slug, name: supplier.name, href: shopBrandHref(supplier.slug, filters), ...(supplier.slug === 'urban' ? { artwork: 'urban' } : {}) }];
      });
    }
    const models: VehicleChoice[] = [...modelTags.keys()].map(slug => {
      const family = novitecListedVariants(make, slug);
      // Only NOVITEC's own catalogue should illustrate the tuner builds and body variants.
      const profile = artwork === 'novitec' ? novitecModelPickerCover(make, slug) : vehicleModelProfile(make, slug);
      const variants = family.map(variant => ({
        slug, body: variant.key, name: variant.name,
        profile: artwork === 'novitec' ? novitecShopProfile(slug, variant.key)?.src : undefined,
        brands: brandsFor(slug, variant.key, variant.tag),
      })).filter(variant => variant.brands.length);
      const displayName = family.length || (make === 'ferrari' && slug === 'daytona_sp3') || (make === 'mclaren' && slug === 'gt') ? novitecModelName(slug) : brandVehicleName(slug).replace(/\bGt(\d+)rs\b/gi, 'GT$1 RS').replace(/\bGt(\d+)\b/gi, 'GT$1').replace(/\bGts\b/gi, 'GTS');
      const name = make === 'bmw' ? displayName.replace(/(\d)I$/, '$1i').replace(/^I8$/, 'i8').replace(/^Xm$/, 'XM') : displayName;
      return { slug, profile, name, brands: variants.length ? [] : brandsFor(slug), ...(variants.length ? { variants } : {}) };
    }).filter(model => model.variants?.length || model.brands.length).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
    return [make, models];
  }));
}
