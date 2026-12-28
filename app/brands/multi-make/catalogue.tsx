import { Fragment, Suspense } from 'react';
import { CapristoFinderProvider } from '@/components/partners/capristo-finder';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { BrandArtwork } from '@/components/brand-artwork';
import { ArrowDown, ArrowUpRight, ChevronRight } from '@/components/icons';
import { VehicleModelPicture } from '@/components/shop/vehicle-model-cards';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { ModelGrid } from '@/app/vehicles/[make]/model-grid';
import { GintaniFilm } from '@/components/partners/gintani-film';
import { CapristoSystem } from '@/components/partners/capristo-system';
import { gintaniCard } from '@/lib/shop/gintani-range';
import { getCatalogueSystems, getSystemGroups } from '@/lib/shop/capristo-catalogue';
import { ferrariSystems } from '@/lib/shop/capristo-ferrari-builder';
import { capristoSystemParts } from '@/lib/shop/capristo-system';
import { capristoFeatured } from '@/lib/shop/capristo-featured';
import { UpgradeNews } from '@/components/partners/upgrade-news';
import { PartnerFaq } from '@/components/partners/partner-faq';
import { ValvetronicExhaustComparison } from '@/components/partners/valvetronic-exhaust-comparison';
import { ValvetronicSoundGallery } from '@/components/partners/valvetronic-sound-gallery';
import { ProductListing } from '@/app/shop/product-listing';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { searchCardCopy } from '@/lib/shop/vehicle-parts';
import { catalogueMakes, featuredMakes, multiMakeCatalogue, type MultiMakeBrand } from '@/lib/shop/multi-make-catalogue';
import { vehicleModelProfile } from '@/app/preview/shop/model-profile';
import { tagsFor } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import type { Partner } from '@/lib/partners';
import { partnerHeroImages } from '@/lib/brand-hero-images';
import gintaniExhaust from '@/public/images/partners/gintani/gintani-ferrari-purosangue.webp';
import capristoLineup from '@/public/images/partners/capristo-exhaust-trio.webp';
import lineup from '@/public/images/partners/valvetronic-exhaust-trio.webp';
import mobileLineup from '@/public/images/partners/valvetronic-exhaust-trio-mobile.webp';
import { BrandFinder, MakeLink } from './finder';
import { FinderSkeleton, PartsSkeleton, VehicleGridSkeleton } from '../catalogue-skeletons';
import picker from '@/app/shop/vehicle-filter-select.module.css';
import landing from '@/app/vehicles/[make]/brand.module.css';
import grid from '@/app/vehicles/[make]/model-finder.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import s from './catalogue.module.css';

const cardProfiles: Record<string, string | undefined> = {
  ferrari: vehicleModelProfile('ferrari', '12cilindri'),
  lamborghini: vehicleModelProfile('lamborghini', 'revuelto'),
  porsche: '/images/brand-models/porsche/911-gt3-shark-blue.webp',
  mclaren: vehicleModelProfile('mclaren', '570s'),
};

function usesStickyFinder(slug: MultiMakeBrand | 'fi-exhaust' | 'zacoe') {
  return slug === 'capristo' || slug === 'gintani' || slug === 'zacoe';
}

const copy = {
  gintani: {
    name: 'Gintani',
    intro: 'Shop Gintani exhausts for Lamborghini, Ferrari, McLaren and Porsche with delivery across the UAE and GCC.',
  },
  capristo: {
    name: 'CAPRISTO',
    intro: 'Luxury Performance is an official CAPRISTO dealer in Dubai, supplying genuine exhaust systems and carbon fibre parts across the UAE and GCC.',
  },
  valvetronic: {
    name: 'Valvetronic',
    intro: 'Shop Valvetronic Designs valved exhaust systems for BMW, Porsche, Lamborghini, Ferrari and more. Compare sound clips and find the right fit for your car.',
  },
};

type Catalogue = ReturnType<typeof multiMakeCatalogue>;
type Props = { data: Promise<Catalogue>; slug: MultiMakeBrand };

async function Finder({ data, slug }: Props) {
  const { makes } = await data;
  if (!makes.length) return null;
  return <BrandFinder slug={slug} makes={makes.map(({ key, name, models }) => ({ key, name, models }))
    .sort((a, b) => a.name.localeCompare(b.name))} />;
}

async function Vehicles({ data, slug }: Props) {
  const { makes } = await data;
  if (!makes.length) return null;
  return <VehicleGrid makes={makes} slug={slug} />;
}

export function VehicleGrid({ makes, slug }: {
  makes: { key: string; name: string; cover: { slug: string; profile?: string } }[];
  slug: MultiMakeBrand | 'fi-exhaust';
}) {
  const rank = new Map(featuredMakes.map((key, index) => [key, index]));
  const priority = (key: string) => rank.get(key) ?? featuredMakes.length;
  const cards = [...makes].sort((a, b) => priority(a.key) - priority(b.key) || a.name.localeCompare(b.name, 'en'));
  const alphabetical = cards.map((_, index) => index).sort((a, b) => cards[a].name.localeCompare(cards[b].name, 'en'));
  return <section id="vehicles" className={shared.group + ' ' + s.vehicles} aria-labelledby="makes-title">
    <h2 id="makes-title">Shop by vehicle</h2>
    <ModelGrid count={makes.length} versions={false} noun="makes" expandedOrder={alphabetical}>
      {cards.map(({ key, name, cover }) => <li key={key}>
        <MakeLink className={grid.car} href={'/brands/' + slug + '?make=' + key + '#parts'}>
          <VehicleModelPicture paper make={key} makeName={name} model={cover.slug} profile={cardProfiles[key] ?? cover.profile} />
          <span className={grid.title + ' ' + shared.name}>{name}<ArrowUpRight size={17} aria-hidden /></span>
        </MakeLink>
      </li>)}
    </ModelGrid>
  </section>;
}

async function Parts({ data, slug }: Props) {
  const { products, fitments, makes } = await data;
  if (!products.length) return <p className={shared.empty} id="parts">
    No parts are currently listed online. <Link href={'/contact?programme=' + copy[slug].name}>Ask our team about availability</Link>
  </p>;
  const { statuses, references } = await vehicleCardDetails(products, true);
  const ordered = slug === 'capristo' ? capristoFeatured(products) : [...new Set([
    ...makes.flatMap(({ key }) => products.find(item => item.featuredImage && tagsFor(item, 'make').includes(key)) ?? []),
    ...products,
  ])];
  const cards = ordered.map(product => {
    const { title, reference } = searchCardCopy(product, references[product.id]);
    const card = slug === 'gintani' ? gintaniCard(product.handle, title) : undefined;
    return { ...product, reference, cardTitle: title, ...card, fittedModels: catalogueMakes(product, slug) };
  });
  return <ProductListing brand="makes" stickyFinder={usesStickyFinder(slug)} products={cards} fitments={fitments}
    featuredMakes={featuredMakes}
    availability={statuses} programme={copy[slug].name} />;
}

async function SvjFilm({ data }: Pick<Props, 'data'>) {
  const system = (await data).products.find(product => product.handle === 'gintani-aventador-svj-ultimae');
  return <GintaniFilm system={system && { handle: system.handle, price: system.priceRange.minVariantPrice }} />;
}

async function SystemBuilder({ data }: Pick<Props, 'data'>) {
  const { products, fitments } = await data;
  const [groups, models] = await Promise.all([getSystemGroups(products), getCatalogueSystems(products)]);
  const parts = capristoSystemParts(products, groups);
  return parts ? <CapristoSystem parts={parts} versions={fitments.options.version}
    systems={[...ferrariSystems(products, groups), ...models]} /> : null;
}

async function Guide({ data, brand, slug }: Props & { brand: Partner }) {
  const { products } = await data;
  if (slug === 'gintani') return <section className={shared.guide} aria-labelledby="gintani-guide">
    <div>
      <h2 id="gintani-guide">Gintani in the UAE &amp; GCC</h2>
      <p>Listen to the <a href="#gintani-film">Aventador SVJ</a> as the revs climb. The low growl of the V12 gives way to the high, clear note that draws many owners to Gintani. For the SVJ and Ultimae, Gintani hand-welds the headers and rear section from 304 stainless steel in California.</p>
      <p>What changes under the car depends on the model. The <ShopProductLink handle="gintani-huracan">Huracán</ShopProductLink> uses a replacement rear section. The <ShopProductLink handle="gintani-ferrari-purosangue">Ferrari Purosangue</ShopProductLink> gets a valved F1 system, while <ShopProductLink handle="gintani-porsche-992-gt3-gt3rs">Porsche 992 GT3 and GT3 RS</ShopProductLink> owners can choose a titanium X-pipe with stainless steel headers.</p>
      <p>Our Dubai team can check your model year, factory exhaust and any existing modifications before you order. We can also arrange fitting in Dubai and confirm shipping costs and lead times for your city in the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain or Oman.</p>
      <Link href="/news/gintani-at-luxury-performance" className="action-secondary">
        About Gintani <ArrowUpRight size={17} aria-hidden />
      </Link>
    </div>
    <Image src={gintaniExhaust} alt="Gintani F1 valved exhaust for the Ferrari Purosangue"
      quality={90} sizes="(max-width:700px) 100vw, 46vw" />
  </section>;
  if (slug === 'capristo') return <section className={shared.guide} aria-labelledby="capristo-guide">
    <div>
      <h2 id="capristo-guide">CAPRISTO in the UAE &amp; GCC</h2>
      <p>CAPRISTO designs and builds its exhausts in Germany, using heat-resistant stainless steel and hand-welded joints. Its valved systems let you switch between a quieter exhaust note for everyday driving and a more pronounced sound when the valves open.</p>
      <p>The range includes rear silencers, sport catalysts, downpipes and carbon fibre bodywork for <Link href="/vehicles/ferrari">Ferrari</Link>, <Link href="/vehicles/lamborghini">Lamborghini</Link>, <Link href="/vehicles/porsche">Porsche</Link> and other makes. On supported models, use Build Your System to compare compatible exhaust components and see the total price as you choose each part.</p>
      <p>Our Dubai team supplies customers throughout the UAE and across Saudi Arabia, Kuwait, Qatar, Bahrain and Oman. Send us your model year, engine and delivery city so we can check fitment, availability and lead times before you order.</p>
      <Link href="/news/capristo-at-luxury-performance" className="action-secondary">
        About CAPRISTO <ArrowUpRight size={17} aria-hidden />
      </Link>
    </div>
    <Image src={capristoLineup} alt="CAPRISTO exhausts for the Ferrari 12Cilindri, Lamborghini Revuelto and McLaren 720S"
      quality={90} sizes="(max-width:700px) 100vw, 46vw" />
  </section>;
  const mobile = getImageProps({ src: mobileLineup, alt: '', sizes: '100vw', quality: 90 }).props;
  return <section className={shared.guide} aria-labelledby="valvetronic-guide">
    <div>
      <h2 id="valvetronic-guide">Valvetronic Designs in Dubai</h2>
      <p>{brand.detail}</p>
      {products.length > 0 && <p>Tell us your model year, engine and existing exhaust setup. Our Dubai team can check which system fits and how the valves are controlled.</p>}
      <Link href="/news/valvetronic-at-luxury-performance" className="action-secondary">
        About Valvetronic <ArrowUpRight size={17} aria-hidden />
      </Link>
    </div>
    <picture>
      <source media="(max-width: 700px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
      <Image src={lineup} alt="Valvetronic exhausts for the BMW M3 and M4, Porsche 911 GT3 and Lamborghini Huracán"
        quality={90} sizes="(max-width:700px) 100vw, 46vw" />
    </picture>
  </section>;
}

export function CatalogueHero({ slug, image, alt, heading, name, intro, children }: {
  slug: MultiMakeBrand | 'fi-exhaust' | 'zacoe'; image: string; alt: string; heading: string;
  name: string; intro: string; children: React.ReactNode;
}) {
  return (<header className={landing.hero} data-catalogue-hero={slug}>
    <div className={usesStickyFinder(slug) ? landing.heroVisual + ' ' + s.finderHero : landing.heroVisual}>
      <div className={landing.heroCar + ' ' + s.heroPhoto}>
        <Image src={image} alt={alt} fill loading="eager" fetchPriority="high" sizes="(max-width:700px) 100vw, 62vw" />
      </div>
      <nav aria-label="Breadcrumb" className={landing.trail}>
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
        <span aria-current="page">{name}</span>
      </nav>
      <div className={landing.heroCopy + ' ' + s.heroCopy}>
        <h1 id="partner-title"><span className="sr-only">{heading}</span>
          <BrandArtwork brand={slug} labelled={false} className={s.mark} variant="hero" sizes="(max-width:700px) 185px, 24vw" />
        </h1>
        <p>{intro}</p>
        {!usesStickyFinder(slug) && <a href="#parts">Browse all parts <ArrowDown size={15} aria-hidden /></a>}
      </div>
    </div>
    {children && <div className={landing.heroPicker}>{children}</div>}
  </header>);
}

export function MultiMakeCatalogue({ productsPromise, brand, slug }: {
  productsPromise: Promise<CatalogProduct[]>; brand: Partner; slug: MultiMakeBrand;
}) {
  const data = productsPromise.then(products => multiMakeCatalogue(products, slug));
  const hero = partnerHeroImages[slug]!;
  const { name, intro } = copy[slug];
  const heading = brand.seo?.heading ?? brand.name;
  const stickyFinder = usesStickyFinder(slug);
  const CatalogueScope = slug === 'capristo' ? CapristoFinderProvider : Fragment;
  return <>
    <article id="top" className={landing.page}>
      <CatalogueHero slug={slug} name={name} heading={heading} intro={intro}
        image={slug === 'capristo' ? '/images/partners/capristo-hero/f40-1672.webp' : hero.image} alt={hero.alt}>
        {!stickyFinder && <Suspense fallback={<FinderSkeleton exhausts />}>
          <Finder data={data} slug={slug} />
        </Suspense>}
      </CatalogueHero>
      <div className={shop.page + ' ' + shared.catalogue} id={stickyFinder ? 'vehicles' : undefined}
        data-catalogue-brand={slug} data-vehicle-finder={stickyFinder || undefined}>
        {!stickyFinder && <Suspense fallback={<VehicleGridSkeleton />}>
          <Vehicles data={data} slug={slug} />
        </Suspense>}
        <CatalogueScope>
          <Suspense fallback={<>
            {stickyFinder && <div className={picker.placeholder}>
              <FinderSkeleton showButton={false} showCategory={slug === 'capristo'} />
            </div>}
            <PartsSkeleton programme={name} fullWidth={stickyFinder} />
          </>}>
            <Parts data={data} slug={slug} />
          </Suspense>
          {slug === 'capristo' && <Suspense fallback={null}>
            <div className={partner.page + ' ' + s.editorial} data-partner={slug}>
              <SystemBuilder data={data} />
            </div>
          </Suspense>}
        </CatalogueScope>
      </div>
    </article>
    <div className={partner.page + ' ' + landing.page + ' ' + s.editorial} data-partner={brand.slug}>
      {slug === 'valvetronic' && <>
        <ValvetronicSoundGallery />
        <ValvetronicExhaustComparison />
      </>}
      {slug === 'gintani' && <Suspense fallback={null}><SvjFilm data={data} /></Suspense>}
      <UpgradeNews partner={brand} />
      <Suspense fallback={null}><Guide data={data} slug={slug} brand={brand} /></Suspense>
      <PartnerFaq brand={slug} brandName={brand.name} quoteHref="#parts" />
    </div>
  </>;
}
