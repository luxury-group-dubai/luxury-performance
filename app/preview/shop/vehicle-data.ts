import { shopBrandHref } from '@/lib/shop/routes';
import { brandMenu } from '@/lib/shop-navigation';
import { filterProducts, supplierOf, suppliers, tagsFor } from '@/lib/shop/taxonomy';
import { novitecModelFamily, novitecModelName } from '@/lib/shop/novitec-models';
import { novitecListedVariants } from '@/lib/shop/novitec-variants';
import type { CatalogProduct } from '@/lib/shop/types';
import { vehicleModelKey, type VehicleBrand, type VehicleChoice, type VehicleChoices } from './vehicle-navigation';
import { brandMakes, brandVehicleName } from './brand-catalogue';
import { vehicleModelProfile } from './model-profile';

export function buildVehicleChoices(products: CatalogProduct[]): VehicleChoices {
  // Collectibles describe the model they depict, not a compatible vehicle.
  const parts = products.filter(product => supplierOf(product) !== 'collectibles');
  return Object.fromEntries(brandMakes(parts).map(({ key: make }) => {
    const inventory = parts.filter(product => tagsFor(product, 'make').includes(make));
    const modelTags = new Map<string, Set<string>>();
    for (const tag of new Set(inventory.flatMap(product => tagsFor(product, 'model')))) {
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
        const originalLamborghini = make === 'lamborghini' && (model === 'aventador' && body === 'coupe' || model === 'huracan' && body === 'base');
        if (supplier.slug !== 'novitec' && originalLamborghini && !filterProducts(inventory, filters).length) {
          filters = { brand: supplier.slug, make, model };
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
      const profile = vehicleModelProfile(make, slug);
      const variants = family.map(variant => ({ slug, body: variant.key, name: variant.name, profile: vehicleModelProfile(make, slug, variant.key), brands: brandsFor(slug, variant.key, variant.tag) })).filter(variant => variant.brands.length);
      return { slug, profile, name: family.length ? novitecModelName(slug) : brandVehicleName(slug).replace(/\bGt(\d+)rs\b/gi, 'GT$1 RS').replace(/\bGt(\d+)\b/gi, 'GT$1').replace(/\bGts\b/gi, 'GTS'), brands: variants.length ? [] : brandsFor(slug), ...(variants.length ? { variants } : {}) };
    }).filter(model => model.variants?.length || model.brands.length).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
    return [make, models];
  }));
}
