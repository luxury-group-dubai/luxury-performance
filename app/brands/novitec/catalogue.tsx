import { programmeNavigation } from './navigation';
import { System, supportsSystem } from './system';
import multi from '../multi-make/catalogue.module.css';
import partner from '../partners.module.css';
import picker from '@/app/shop/vehicle-filter-select.module.css';
import lineup from '@/public/images/partners/novitec-296-speciale-revuelto-ghost-ii.webp';
import { Suspense } from 'react';
import { FinderSkeleton, PartsSkeleton } from '../catalogue-skeletons';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { ArrowUpRight, ChevronRight } from '@/components/icons';
import { BrandArtwork } from '@/components/brand-artwork';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { ProductListing } from '@/app/shop/product-listing';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { novitecMakes, novitecModelPickerCover } from '@/lib/shop/novitec-models';
import { tagsFor } from '@/lib/shop/taxonomy';
import { vehicleCardCopy, searchCardCopy } from '@/lib/shop/vehicle-parts';
import type { CatalogProduct } from '@/lib/shop/types';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import s from './catalogue.module.css';

type Props = { productsPromise: Promise<CatalogProduct[]> };
const covers = {
  ferrari: novitecModelPickerCover('ferrari', '12cilindri'),
  lamborghini: novitecModelPickerCover('lamborghini', 'revuelto'),
  mclaren: novitecModelPickerCover('mclaren', '570s', 'coupe'),
  rolls_royce: novitecModelPickerCover('rolls_royce', 'dawn'),
};

type Range = { products: CatalogProduct[]; marque?: string; model?: string; body?: string; name?: string };

export function NovitecParts(props: Range) {
  const { marque, model, body } = props;
  const programme = ['NOVITEC', marque, props.name].filter(Boolean).join(' ');
  const hasSystem = supportsSystem({ marque, model, body });
  return <div className={shop.page + ' ' + s.catalogue} data-catalogue-brand="novitec" data-vehicle-finder="">
    <Suspense fallback={<PartsLoading programme={programme} />}>
      <Cards {...props} programme={programme} hasSystem={hasSystem} />
    </Suspense>
    {hasSystem && <div className={partner.page + ' ' + multi.editorial} data-partner="novitec">
      <Suspense fallback={null}><System marque={marque} model={model} body={body} products={props.products} /></Suspense>
    </div>}
  </div>;
}

function PartsLoading({ programme }: { programme: string }) {
  return <>
    <div className={picker.placeholder}><FinderSkeleton showButton={false} showCategory /></div>
    <PartsSkeleton programme={programme} fullWidth />
  </>;
}

async function Cards({ products, marque, model, body, name, programme, hasSystem }: Range & { programme: string; hasSystem: boolean }) {
  if (!products.length) return <p className={s.empty} id="parts">No parts are currently listed online. <Link href="/contact?programme=NOVITEC">Ask our team about availability</Link></p>;
  const { statuses, references } = await vehicleCardDetails(products, true);
  // Lead with a photographed part for each make, then keep catalogue order.
  const featured = marque ? [] : Object.values(novitecMakes).flatMap(({ tag }) =>
    products.find(product => product.featuredImage && tagsFor(product, 'make').includes(tag)) ?? []);
  const cards = [...new Set([...featured, ...products])].map(product => {
    if (name && marque) {
      const { title, reference } = vehicleCardCopy(product, marque, name);
      return { ...product, cardTitle: title.replace(/^Novitec /i, ''), reference: reference ?? references[product.id] };
    }
    const { title, reference } = searchCardCopy(product, references[product.id]);
    return { ...product, cardTitle: title, reference };
  });
  return <ProductListing brand="version" stickyFinder programme={programme}
    navigation={await programmeNavigation(marque?.toLowerCase() ?? '', model, body)} hasSystem={hasSystem}
    products={cards} availability={statuses} />;
}

async function Parts({ productsPromise }: Props) {
  return <NovitecParts products={await productsPromise} />;
}

export function NovitecCatalogue({ productsPromise }: Props) {
  return <article className={landing.page}>
    <header className={landing.hero}>
      <div className={landing.heroVisual + ' ' + multi.finderHero}>
        <div className={landing.heroCar + ' ' + multi.heroPhoto}>
          <Image src="/images/nlargo/hero-front-quarter-red.webp" alt="Ferrari 12Cilindri N-LARGO by NOVITEC"
            fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 100vw, 62vw" />
        </div>
        <nav aria-label="Breadcrumb" className={landing.trail}>
          <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
          <span aria-current="page">NOVITEC</span>
        </nav>
        <div className={landing.heroCopy + ' ' + multi.heroCopy}>
          <h1><span className="sr-only">NOVITEC performance parts in the UAE and GCC</span>
            <BrandArtwork brand="novitec" labelled={false} className={s.mark} variant="hero" />
          </h1>
          <p>Shop NOVITEC exhausts, carbon fibre, forged wheels and suspension across the UAE and GCC.</p>
        </div>
      </div>
    </header>
    <Suspense fallback={<PartsLoading programme="NOVITEC" />}>
      <Parts productsPromise={productsPromise} />
    </Suspense>
    <div className={shop.page + ' ' + s.browse}>
      <section className={s.group} aria-labelledby="makes-heading">
        <h2 id="makes-heading">Shop by vehicle</h2>
        <nav id="vehicles" className={s.makes} aria-label="NOVITEC by vehicle make">
          {Object.entries(novitecMakes).map(([slug, { tag, name }]) => {
            const cover = covers[tag];
            return <Link key={tag} href={'/brands/novitec/' + slug} prefetch={false}>
              <span className={s.photo}>{cover && <SelectorCarCutout src={cover} sizes="(max-width: 760px) 42vw, 22vw" />}</span>
              <span className={s.name}>{name}<ArrowUpRight size={17} aria-hidden /></span>
            </Link>;
          })}
        </nav>
      </section>
    </div>
  </article>;
}

export function NovitecGuide() {
  return <section className={s.guide} id="discover" aria-labelledby="novitec-intro-title">
    <div>
      <h2 id="novitec-intro-title">NOVITEC in Dubai</h2>
      <p>NOVITEC develops carbon fibre aerodynamics, forged wheels and performance exhausts for <Link href="/vehicles/ferrari">Ferrari</Link>, <Link href="/vehicles/lamborghini">Lamborghini</Link> and <Link href="/vehicles/mclaren">McLaren</Link>. Its <Link href="/vehicles/rolls-royce">Rolls-Royce</Link> range carries the SPOFEC name.</p>
      <p>At Luxury Performance in Dubai, we help you choose parts for your exact model and check how they work together, from a single exhaust upgrade to a complete widebody build.</p>
      <Link href="/news/novitec-at-luxury-performance" className="action-secondary">About NOVITEC <ArrowUpRight size={17} aria-hidden /></Link>
    </div>
    <Image src={lineup} alt="NOVITEC Ferrari 296 Speciale, Lamborghini Revuelto and SPOFEC Rolls-Royce Ghost II"
      sizes="(max-width: 700px) 92vw, 46vw" />
  </section>;
}
