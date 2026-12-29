import { withSharing } from '@/lib/share-metadata';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { vehicleModelKey } from '@/app/preview/shop/vehicle-navigation';
import { VehicleHero } from '@/app/shop/ferrari-hero';
import { huracanApplications } from '@/app/shop/huracan-applications';
import { ProductListing } from '@/app/shop/product-listing';
import { needs992Confirmation, needsCayenneConfirmation, porscheFitments } from '@/lib/shop/porsche-fitments';
import { modelCatalogue } from '@/lib/shop/model-catalogue';
import landing from '../brand.module.css';
import { versionListings } from '../model-finder';
import { VehicleUpgradeBrands } from '../upgrade-brand-cards';
import { ModelSupport } from './model-support';
import { TwelveCilindriSupport } from './twelve-cilindri';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import styles from '@/app/shop/vehicle-results.module.css';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { VehicleResults } from '@/app/shop/vehicle-results';
import { CatalogueSupport } from './catalogue-support';
import { lxpCategories, lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { label, suppliers, supplierOf } from '@/lib/shop/taxonomy';
import { performanteRestriction } from './performante';
import { shopPathFilters, vehicleBrowseHref } from '@/lib/shop/routes';
import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { matchesVehicleModel, modelOnlyExhausts, vehicleCardCopy, vehicleParts } from '@/lib/shop/vehicle-parts';

type Props = {
  params: Promise<{ make: string; vehicle: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const getVehicle = cache(async (make: string, model: string) => {
  const products = prepareBrandCatalogue(await getVehicleCatalog());
  const choices = buildVehicleChoices(products);
  if (!Object.hasOwn(choices, make)) notFound();
  const makeName = label(make);
  const family = choices[make]?.find(item => item.slug === model);
  if (!family) notFound();
  const parts = family.variants ? [] : vehicleParts(products, make, model);
  if (!family.variants && !parts.length) notFound();
  const list = new Intl.ListFormat('en', { type: 'conjunction' });
  const brands = list.format(suppliers.filter(s => parts.some(p => supplierOf(p) === s.slug)).map(s => s.name));
  function describeRange(items: typeof parts) {
    const ranges = lxpCategories.filter(category => items.some(p => lxpCategoryOf(p) === category));
    return list.format(ranges.map(category => category.slug === 'performance-and-exhausts'
      ? items.some(part => part.tags.includes('category_performance')) ? 'performance parts and exhausts' : 'exhausts'
      : category.name.toLowerCase().replace(' & ', ' and ')));
  }
  const car = makeName + ' ' + family.name;
  const overview = make === 'ferrari' && model === '12cilindri';
  const exhaustBrands = overview && products.some(p => supplierOf(p) === 'fi-exhaust' && matchesVehicleModel(p, make, model))
    ? 'NOVITEC, CAPRISTO and FI Exhaust' : 'NOVITEC and CAPRISTO';
  const intro = overview ? 'Explore exhausts from ' + exhaustBrands + ', plus carbon fibre parts, wheels and suspension for the 12Cilindri in Dubai.'
    : make === 'lamborghini' && model === 'huracan' ? 'Shop Huracán parts and upgrades in Dubai. Filter by version and body style to find parts for your car.'
    : family.variants ? 'Browse all ' + car + ' parts and upgrades in Dubai or filter by version to see parts for your car.'
    : parts.length === 1 ? 'Explore ' + brands + ' parts for your ' + car + ' with fitment and ordering support in Dubai.'
    : 'Shop ' + describeRange(parts) + ' from ' + brands + ' for your ' + car + ' in Dubai.';
  return { products, choices, family, parts, overview, intro, makeName };
});

async function vehicleRoute({ params, searchParams }: Props) {
  const { make: slug, vehicle } = await params;
  const make = slug.replaceAll('-', '_');
  // The proxy redirects known version paths. Unknown versions must stay 404s.
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || vehicle.length !== 1 || vehicle.some(segment => !/^[a-z0-9_-]+$/.test(segment))) notFound();
  const pathname = '/vehicles/' + slug + '/' + vehicle.join('/');
  const scope = shopPathFilters(pathname);
  if (!scope.model) notFound();
  const model = vehicleModelKey(make, scope.model);
  const canonical = vehicleBrowseHref(make, model);
  const query = await searchParams;
  if (canonical !== pathname) {
    const filters = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) for (const item of [value].flat()) filters.append(key, item);
    }
    permanentRedirect(canonical + (filters.size ? '?' + filters : ''));
  }
  return { make, model, canonical, query };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { make, model, canonical, query } = await vehicleRoute(props);
  const { family: { name }, intro, makeName } = await getVehicle(make, model);
  const { filtered, suffix, titleSuffix } = catalogueMetadata(query);
  return withSharing({
    title: `${makeName} ${name} Parts & Upgrades in Dubai` + titleSuffix,
    description: intro,
    alternates: { canonical: canonical + suffix },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true },
  });
}

export default async function VehiclePage(props: Props) {
  const { make, model, canonical } = await vehicleRoute(props);
  const { products, choices, family, parts, overview, intro, makeName } = await getVehicle(make, model);
  const huracan = make === 'lamborghini' && model === 'huracan';
  if (!family.variants) {
    const { statuses, references } = await vehicleCardDetails(parts, true);
    const cards = parts.map(product => {
      const { title, reference } = vehicleCardCopy(product, makeName, family.name);
      const fitment = make === 'porsche' && (needs992Confirmation(model, product.handle) || needsCayenneConfirmation(model, product.handle))
        ? 'Confirm fitment by model year' : undefined;
      return { ...product, cardTitle: title, reference: reference ?? references[product.id], fitment };
    });
    return <VehicleResults key={canonical} models={choices} porsche={make === 'porsche' ? porscheFitments(parts, model) : undefined} products={cards} availability={statuses} profile={family.profile}
      vehicle={{ make, makeName, model, family: family.name, name: family.name, intro }}>
      <CatalogueSupport make={make} makeName={makeName} model={model} name={family.name}
        products={parts} unconfirmed={modelOnlyExhausts(products, make, model)} />
    </VehicleResults>;
  }

  const listings = versionListings(products, make, family).filter(entry => entry.parts.length);
  const versions = listings.map(({ body, option, parts }) => {
    if (!body) notFound();
    const name = body !== 'base' && option.name === family.name ? 'Original ' + family.name
      : overview ? option.name.slice(family.name.length + 1) : option.label;
    return { slug: body.replaceAll('_', '-'), name, parts };
  });
  const entries = modelCatalogue(versions, modelOnlyExhausts(products, make, model));
  if (!entries.length) notFound();
  const modelParts = entries.map(entry => entry.product);
  const [{ statuses, references }, applications] = await Promise.all([
    vehicleCardDetails(modelParts, true),
    huracan ? huracanApplications(entries.map(({ product, versions }) => ({ ...product, versions }))) : undefined,
  ]);
  const cards = entries.map(({ product, versions }) => {
    const { title, reference } = vehicleCardCopy(product, makeName, family.name);
    const fitment = !versions.length ? 'Confirm version fitment'
      : make === 'lamborghini' && model === 'huracan' && versions.includes('performante')
        ? performanteRestriction(product.handle) : undefined;
    return { ...product, cardTitle: title, reference: reference ?? references[product.id], versions, fitment };
  });
  const vehicle = { make, makeName, model, family: family.name, name: family.name, intro };
  return <article className={shop.page + ' ' + landing.page}>
    <header className={styles.hero}>
      <VehicleHero vehicle={vehicle} profile={family.profile} />
    </header>
    <ProductListing huracan={applications} key={canonical} products={cards} availability={statuses} programme={makeName + ' ' + family.name}
      versions={versions.map(({ slug, name }) => ({ slug, name }))} />
    <VehicleUpgradeBrands make={make} model={model} name={family.name} products={modelParts} />
    {overview ? <TwelveCilindriSupport />
      : <ModelSupport make={make} makeName={makeName} family={family} products={modelParts} versions={listings} />}
  </article>;
}
