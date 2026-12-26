import { cache, Suspense } from 'react';
import { FinderSkeleton, PartsSkeleton } from '../catalogue-skeletons';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { BrandArtwork } from '@/components/brand-artwork';
import { ArrowDown, ArrowUpRight, ChevronRight } from '@/components/icons';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { TechartRangePicker } from '@/components/partners/techart-range-picker';
import { TechartPageMotion } from '@/components/partners/techart-page-motion';
import { techartRange } from '@/lib/techart-range';
import { UpgradeNews } from '@/components/partners/upgrade-news';
import { PartnerFaq } from '@/components/partners/partner-faq';
import { vehicleModelProfile } from '@/app/preview/shop/model-profile';
import { ProductListing } from '@/app/shop/product-listing';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { modelCatalogue } from '@/lib/shop/model-catalogue';
import { porscheFitments } from '@/lib/shop/porsche-fitments';
import { combinePorscheFitments, porscheVersionGroups } from '@/lib/shop/matches-porsche';
import { getCatalog } from '@/lib/shop/storefront';
import { filterProducts, supplierOf } from '@/lib/shop/taxonomy';
import { searchCardCopy, vehicleParts } from '@/lib/shop/vehicle-parts';
import { TechartFinder } from './finder';
import { VersionGallery } from '../novitec/version-gallery';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import s from './techart.module.css';

export const cars = {
  '911': {
    name: '911', image: '/images/partners/techart-guide-911.webp',
    alt: 'TECHART GTstreet R Touring on a mountain road',
    description: 'Shop TECHART wheels, exhausts, suspension and carbon fibre parts for the Porsche 911. Filter by generation, version and body style.',
  },
  cayenne: {
    name: 'Cayenne', image: '/images/partners/techart-guide-cayenne.webp',
    alt: 'Porsche Cayenne with the TECHART MAGNUM package',
    description: 'Find TECHART upgrades for the Porsche Cayenne SUV and Coupé, from MAGNUM bodywork to wheels and interior trim.',
  },
};
export type TechartModel = keyof typeof cars;
const models: TechartModel[] = ['911', 'cayenne'];
const feature = {
  image: '/images/home/techart-gtstreet-r.webp',
  alt: 'White TECHART GTstreet R with red wheels driving through the city',
  description: 'Shop TECHART body kits, carbon fibre parts, wheels, exhausts and suspension for the Porsche 911 and Cayenne.',
};

const catalogue = cache(async () => {
  const products = (await getCatalog()).filter(item => supplierOf(item) === 'techart');
  return models.map(key => {
    const parts = vehicleParts(products, 'porsche', key);
    const fits = porscheFitments(parts, key);
    const groups = porscheVersionGroups(fits);
    const generations = fits.options.generation.map(({ slug, name }) => ({
      key: slug, name, versions: (groups.get(slug) ?? fits.options.version).map(option => ({
        key: option.slug, name: option.name,
      })),
    }));
    return { key, parts, fits, option: { key, name: cars[key].name, generations } };
  });
});

type Props = { model?: TechartModel };

async function Finder({ model }: Props) {
  const data = await catalogue();
  return <TechartFinder models={data.filter(item => item.parts.length).map(item => item.option)} current={model} />;
}

const brandCatalogue = cache(async () => {
  const data = await catalogue();
  const products = modelCatalogue(data.map(({ key, parts }) => ({ slug: key, parts })), [])
    .map(entry => ({ ...entry.product, fittedModels: entry.versions }));
  // A carbon component can also belong to the interior or aerodynamics range.
  const ranges = techartRange.map(option => {
    const ids = new Set(filterProducts(products, option.filters).map(product => product.id));
    return { option, ids };
  }).filter(range => range.ids.size);
  return { products, ranges };
});

async function ProductRange() {
  const { ranges } = await brandCatalogue();
  return <TechartRangePicker options={ranges.map(({ option, ids }) => ({
    ...option, count: ids.size, href: '/brands/techart?range=' + option.id + '#parts',
  }))} />;
}

async function Parts({ model }: Props) {
  const data = await catalogue();
  const selected = data.find(item => item.key === model);
  const { products, ranges } = selected ? { products: selected.parts, ranges: [] } : await brandCatalogue();
  if (!products.length) return <p id="parts" className={shared.empty}>
    <Link href="/contact?programme=TECHART">Ask us about TECHART parts for your Porsche</Link>
  </p>;
  const { statuses, references } = await vehicleCardDetails(products, true);
  const cards = products.map(product => {
    const { title, reference } = searchCardCopy(product, references[product.id]);
    const rangeIds = ranges.filter(range => range.ids.has(product.id)).map(range => range.option.id);
    return { ...product, cardTitle: title, reference, rangeIds };
  });
  return <ProductListing brand={model ? 'version' : 'models'} products={cards} availability={statuses}
    ranges={ranges.map(({ option }) => ({ slug: option.id, name: option.label + ' collection' }))}
    fitments={selected?.fits ?? combinePorscheFitments(data)} programme={model ? 'TECHART Porsche ' + cars[model].name : 'TECHART'} />;
}

function ModelCards() {
  return <section className={shared.group} aria-labelledby="models-title">
    <h2 id="models-title">Shop by vehicle</h2>
    <nav id="vehicles" className={shared.makes + ' ' + s.models} aria-label="TECHART by Porsche model">
      {models.map(key => {
        const cover = vehicleModelProfile('porsche', key);
        return <Link key={key} href={'/brands/techart/' + key} prefetch={false}>
          <span className={shared.photo}>{cover && <SelectorCarCutout src={cover} sizes="(max-width:760px) 42vw, 34vw" />}</span>
          <span className={shared.name}>Porsche {cars[key].name}<ArrowUpRight size={17} aria-hidden /></span>
        </Link>;
      })}
    </nav>
  </section>;
}

function TechartGuide({ model }: Props) {
  const cayenne = model === 'cayenne';
  const detail = cayenne ? cars.cayenne : cars['911'];
  const photos = cayenne ? [detail.image] : [
    detail.image, '/images/partners/techart-gtstreet-r-rear-detail.webp',
    '/images/home/techart-gtstreet-r-wheel.webp',
    model ? '/images/partners/techart-gt3-touring-rear.webp' : cars.cayenne.image,
  ];
  return <section className={shared.guide + ' ' + s.guide} id="discover" aria-labelledby="techart-intro-title">
    <div>
      <h2 id="techart-intro-title">TECHART {model && 'for the Porsche ' + cars[model].name + ' '}in Dubai</h2>
      {!model && <p>From the GTstreet R to the MAGNUM, TECHART takes a different approach to each Porsche. Start with the <Link href="/brands/techart/911">911</Link> for splitters, rear wings and exhausts, or explore the <Link href="/brands/techart/cayenne">Cayenne</Link> for wider arches, wheels and suspension.</p>}
      {model === '911' && <p>A rear wing for a Carrera and one for a Turbo can look similar but mount differently. Check your 911’s generation, body style and factory aero package before choosing bodywork.</p>}
      {cayenne && <p>The Cayenne SUV and Coupé have different rooflines, so rear spoilers are specific to the body style. For MAGNUM conversions, check the bumper, arches and wheel specification together.</p>}
      <p>Our Dubai team can check part numbers against your factory specification and help plan finishes and installation.</p>
      <Link href="/news/techart-at-luxury-performance" className="action-secondary">About TECHART <ArrowUpRight size={17} aria-hidden /></Link>
    </div>
    {cayenne ? <Image src={detail.image} alt={detail.alt} width={1080} height={660} sizes="(max-width:760px) 92vw, 44vw" />
      : <VersionGallery photos={photos} name="TECHART Porsche" detail={detail.image} detailAlt={detail.alt}>{null}</VersionGallery>}
  </section>;
}

export function TechartCatalogue({ model }: Props) {
  const hero = model ? cars[model] : feature;
  return <>
    <article id="top" className={landing.page}>
      <header className={landing.hero}>
        <div className={landing.heroVisual}>
          <div className={landing.heroCar + ' ' + s.heroPhoto}>
            <Image src={hero.image} alt={hero.alt} fill loading="eager" fetchPriority="high" sizes="(max-width:700px) 100vw, 62vw" />
          </div>
          <nav aria-label="Breadcrumb" className={landing.trail}>
            <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
            <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
            {model && <><IntentLink href="/brands/techart">TECHART</IntentLink><ChevronRight size={12} aria-hidden /></>}
            <span aria-current="page">{model ? cars[model].name : 'TECHART'}</span>
          </nav>
          <div className={landing.heroCopy}>
            <h1 className={s.heading}>
              <span className="sr-only">TECHART {model ? '' : 'Porsche parts in Dubai'}</span>
              <BrandArtwork brand="techart" labelled={false} className={s.mark} variant="hero" />
              {model && <span>Porsche {cars[model].name}</span>}
            </h1>
            <p>{hero.description}</p>
            <a href="#parts">Browse all parts <ArrowDown size={15} aria-hidden /></a>
          </div>
        </div>
        <div className={landing.heroPicker}>
          <Suspense fallback={<FinderSkeleton title="Find your Porsche" />}>
            <Finder model={model} />
          </Suspense>
        </div>
      </header>
      <div className={shop.page + ' ' + shared.catalogue}>
        {!model && <ModelCards />}
        <Suspense fallback={<PartsSkeleton programme={model ? undefined : "TECHART"} showCategories={!model} />}>
          <Parts model={model} />
        </Suspense>
      </div>
    </article>
    <div className={partner.page + ' ' + landing.page} data-partner="techart">
      {!model && <Suspense fallback={null}>
        <TechartPageMotion />
        <ProductRange />
      </Suspense>}
      <UpgradeNews partner={{ slug: 'techart', name: 'TECHART' }} />
      <TechartGuide model={model} />
      <PartnerFaq brand="techart" brandName="TECHART" quoteHref="#parts" />
    </div>
  </>;
}

