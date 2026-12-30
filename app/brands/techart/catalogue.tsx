import { cache, Suspense } from 'react';
import { FinderSkeleton, PartsSkeleton } from '../catalogue-skeletons';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { BrandArtwork } from '@/components/brand-artwork';
import { ArrowUpRight, ChevronRight } from '@/components/icons';
import { TechartRangePicker } from '@/components/partners/techart-range-picker';
import { TechartPageMotion } from '@/components/partners/techart-page-motion';
import { techartRange } from '@/lib/techart-range';
import { UpgradeNews } from '@/components/partners/upgrade-news';
import { TechartFaq } from './faq';
import { ProductListing } from '@/app/shop/product-listing';
import { catalogueCards, cataloguePhoto } from '@/app/shop/catalogue-cards';
import picker from '@/app/shop/vehicle-filter-select.module.css';
import multi from '../multi-make/catalogue.module.css';
import { modelCatalogue } from '@/lib/shop/model-catalogue';
import { porscheFitments } from '@/lib/shop/porsche-fitments';
import { combinePorscheFitments } from '@/lib/shop/matches-porsche';
import { getCatalog } from '@/lib/shop/storefront';
import { filterProducts, supplierOf } from '@/lib/shop/taxonomy';
import { vehicleParts } from '@/lib/shop/vehicle-parts';
import { VersionGallery } from '../novitec/version-gallery';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import s from './techart.module.css';

export const cars = {
  '911': {
    name: '911', image: '/images/partners/techart-guide-911.webp',
    title: 'TECHART Porsche 911 Parts UAE & GCC | 991 & 992',
    metaDescription: 'Find TECHART 911 upgrades for the 991 and 992, from Carrera spoilers to GTstreet R kits for Turbo models. See AED prices, Dubai fitting and GCC delivery options.',
    alt: 'TECHART GTstreet R Touring on a mountain road',
    description: 'Choose your 991 or 992 to compare TECHART spoilers, wheels and exhausts. Ask about fitting in Dubai or delivery across the UAE and GCC.',
  },
  cayenne: {
    name: 'Cayenne', image: '/images/partners/techart-guide-cayenne.webp',
    title: 'TECHART Porsche Cayenne UAE & GCC | MAGNUM & Parts',
    metaDescription: 'Compare TECHART MAGNUM kits, wheels and carbon fibre parts for the Porsche Cayenne SUV and Coupé. Check E3.1 and E3.2 fitment, UAE prices and GCC delivery.',
    alt: 'Porsche Cayenne with the TECHART MAGNUM package',
    description: 'Find TECHART parts for your Cayenne SUV or Coupé, including E3.2 MAGNUM kits. Check AED prices and delivery across the UAE and GCC.',
  },
};
export type TechartModel = keyof typeof cars;
const models: TechartModel[] = ['911', 'cayenne'];
const feature = {
  image: '/images/home/techart-gtstreet-r.webp',
  alt: 'White TECHART GTstreet R with red wheels driving through the city',
  description: 'Shop TECHART body kits, wheels and exhausts for the Porsche 911 and Cayenne, with fitting in Dubai and delivery across the UAE and GCC.',
};

const catalogue = cache(async () => {
  const products = (await getCatalog()).filter(item => supplierOf(item) === 'techart');
  return models.map(key => {
    const parts = vehicleParts(products, 'porsche', key);
    return { key, parts, fits: porscheFitments(parts, key) };
  });
});

type Props = { model?: TechartModel };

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
  const { products: all, ranges } = await brandCatalogue();
  const products = selected?.parts ?? all;
  if (!products.length) return <p id="parts" className={shared.empty}>
    <Link href="/contact?programme=TECHART">Ask us about TECHART parts for your Porsche</Link>
  </p>;
  const { statuses, cards } = await catalogueCards(products);
  const models = data.filter(item => item.parts.length).map(({ key }) => ({ slug: key, name: cars[key].name }));
  const listings = cards.map(card => ({
    ...cataloguePhoto(card),
    rangeIds: ranges.filter(range => range.ids.has(card.id)).map(range => range.option.id),
  }));
  return <ProductListing catalogue stickyFinder techart={{ model, models }} brand={model ? 'version' : 'models'}
    products={listings} availability={statuses}
    ranges={ranges.map(({ option }) => ({ slug: option.id, name: option.label + ' collection' }))}
    fitments={selected?.fits ?? combinePorscheFitments(data)} programme={model ? 'TECHART Porsche ' + cars[model].name : 'TECHART'} />;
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
      <h2 id="techart-intro-title">TECHART{model && ' ' + cars[model].name} in the UAE &amp; GCC</h2>
      {!model && <>
        <p>TECHART has specialised in Porsche since 1987. Two of its best-known conversions are the GTstreet R for the <Link href="/brands/techart/911">Porsche 911 Turbo</Link> and the MAGNUM for the <Link href="/brands/techart/cayenne">Porsche Cayenne</Link>.</p>
        <p>You can also start with one change. Explore <a href="#departments">the product range</a> for forged wheels, carbon fibre trim or a valved exhaust. Choose your Porsche above to narrow the parts list to your generation and body style.</p>
        <p>Luxury Performance can check your factory options, arrange fitting in Dubai and quote for delivery across the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain and Oman.</p>
      </>}
      {model === '911' && <>
        <p>A 911 Carrera with the SportDesign package can need a different diffuser from a Carrera with the standard rear bumper. For the <Link href="/brands/techart/911?generation=992-1#parts">992.1</Link> and <Link href="/brands/techart/911?generation=992-2#parts">992.2</Link>, check the bumper and exhaust outlets together before choosing rear bodywork.</p>
        <p>For a 991, select the original or facelift generation and your Coupé, Cabriolet or Targa body. For a 992.1 Turbo or Turbo S, you can also explore the GTstreet R conversion.</p>
        <p>Send our Dubai team your model year and a photo of the area you want to change. We’ll check the part number and quote for local fitting or delivery to your city in the GCC.</p>
      </>}
      {cayenne && <>
        <p>The Cayenne SUV and Coupé have different rooflines. Start with the body style for a rear spoiler, then match the generation and factory bumper for the front apron or diffuser.</p>
        <p>Compare the individual parts for the <Link href="/brands/techart/cayenne?generation=e3-1#parts">E3.1 Cayenne</Link> with the wide arches and matching bodywork of the MAGNUM range for the <Link href="/brands/techart/cayenne?generation=e3-2#parts">E3.2 facelift</Link>.</p>
        <p>Planning a wider stance? Send your wheel and tyre sizes with photos of both bumpers. Our Dubai team can check the combination and quote for paint, fitting or freight across the GCC.</p>
      </>}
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
      <header className={landing.hero} data-catalogue-hero="techart">
        <div className={landing.heroVisual + ' ' + multi.finderHero}>
          <div className={landing.heroCar + ' ' + multi.heroPhoto}>
            <Image src={hero.image} alt={hero.alt} fill loading="eager" fetchPriority="high" sizes="(max-width:700px) 100vw, 62vw" />
          </div>
          <nav aria-label="Breadcrumb" className={landing.trail}>
            <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
            <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
            {model && <><IntentLink href="/brands/techart">TECHART</IntentLink><ChevronRight size={12} aria-hidden /></>}
            <span aria-current="page">{model ? cars[model].name : 'TECHART'}</span>
          </nav>
          <div className={landing.heroCopy + ' ' + multi.heroCopy}>
            <h1 className={s.heading}>
              <span className="sr-only">TECHART {model ? '' : 'Porsche parts in the UAE and GCC'}</span>
              <BrandArtwork brand="techart" labelled={false} className={s.mark} variant="hero" />
              {model && <span>Porsche {cars[model].name}<span className="sr-only"> parts in the UAE and GCC</span></span>}
            </h1>
            <p>{hero.description}</p>
          </div>
        </div>
      </header>
      <div id="vehicles" className={shop.page + ' ' + shared.catalogue + ' ' + multi.catalogue}
        data-catalogue-brand="techart" data-vehicle-finder data-all-products data-model-page>
        <Suspense fallback={<>
          <div className={picker.placeholder}><FinderSkeleton showButton={false} showCategory showBrand /></div>
          <PartsSkeleton fullWidth vehicleLabels={model ? ['Porsche ' + cars[model].name] : undefined} />
        </>}>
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
      <Suspense fallback={null}><TechartFaq model={model} /></Suspense>
    </div>
  </>;
}

