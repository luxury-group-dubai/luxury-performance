import { withSharing } from '@/lib/share-metadata';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { ActionLabel } from '@/components/action-label';
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronRight } from '@/components/icons';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import { ProductListing } from '@/app/shop/product-listing';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { newsArticles } from '@/lib/news';
import { NovitecSystem } from '@/components/partners/novitec-system';
import { exhaustOptions, exhaustRange } from '@/lib/shop/novitec-system';
import { programmeNavigation } from '../../../navigation';
import multi from '../../../../multi-make/catalogue.module.css';
import partner from '../../../../partners.module.css';
import catalogue from '../../../catalogue.module.css';
import { getCatalog, getProduct } from '@/lib/shop/storefront';
import { supplierOf } from '@/lib/shop/taxonomy';
import { ferrariCardCopy, ferrariParts } from '@/lib/shop/vehicle-parts';
import { supplierVehicleHref, vehicleBrowseHref } from '@/lib/shop/routes';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import { VersionGuide } from './version-guide';
import { VersionGallery } from '../../../version-gallery';
import s from '../../../version.module.css';

type Props = {
  params: Promise<{ body: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const versions = {
  coupe: {
    name: 'Coupé',
    story: 'novitec-ferrari-12cilindri',
    detail: '/images/novitec-stories/12cilindri-original-4.jpg',
    detailAlt: 'Front wheel, sculpted wing and carbon side skirt of the silver NOVITEC Ferrari 12Cilindri Coupé',
    copy: 'Explore the NOVITEC 12Cilindri Coupé in detail, from its carbon rear spoiler to forged wheels, sport springs and valved exhausts.',
  },
  spider: {
    name: 'Spider',
    story: 'novitec-ferrari-12cilindri-spider',
    detail: '/images/novitec-stories/12cilindri-spider-gallery-4.jpg',
    detailAlt: 'Exposed carbon across the nose of the NOVITEC Ferrari 12Cilindri Spider',
    copy: 'See the open-top 12Cilindri on NOVITEC forged wheels and shop exhaust systems, suspension and carbon fibre parts for the Spider.',
  },
};

function versionFor(body: string) {
  if (body !== 'coupe' && body !== 'spider') notFound();
  return versions[body];
}

function href(body?: string) {
  return supplierVehicleHref('novitec', 'ferrari', '12cilindri', body);
}

export function generateStaticParams() {
  return Object.keys(versions).map(body => ({ body }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { body } = await params;
  const version = versionFor(body);
  const query = await searchParams;
  const { filtered, suffix, titleSuffix } = catalogueMetadata(query);
  return withSharing({
    title: 'NOVITEC Ferrari 12Cilindri ' + version.name + ' Parts Dubai' + titleSuffix,
    description: version.copy,
    alternates: { canonical: href(body) + suffix },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true },
  });
}

export default async function NovitecVersionPage({ params }: Props) {
  // Render the catalogue with the visitor’s URL filters in the initial HTML.
  await connection();
  const { body } = await params;
  const version = versionFor(body);
  const story = newsArticles.find(article => article.slug === version.story);
  if (!story) notFound();
  const catalog = prepareBrandCatalogue(await getCatalog());
  const parts = ferrariParts(catalog, '12cilindri', body).filter(part => supplierOf(part) === 'novitec');
  const handles = new Set(parts.map(part => part.handle));
  const eligible = exhaustRange.filter(item => handles.has(item.handle));
  const [{ statuses, references }, navigation, systems] = await Promise.all([
    vehicleCardDetails(parts, true),
    programmeNavigation('ferrari', '12cilindri', body),
    // A failed detail lookup should not hide the catalogue or offer an unpriced part.
    Promise.all(eligible.map(item => getProduct(item.handle).catch(() => null))),
  ]);
  const options = systems.flatMap(exhaustOptions);
  const hasTips = options.some(part => part.group === 'tips');
  const hasSystem = options.some(part => part.group === 'rear' && (part.code === '70' || hasTips));
  const products = parts.map(part => {
    const { title, reference } = ferrariCardCopy(part, '12Cilindri');
    return { ...part, cardTitle: title.replace(/^Novitec /i, ''), reference: reference ?? references[part.id] };
  });
  const name = '12Cilindri ' + version.name;
  const gallery = (
    <VersionGallery photos={story.gallery} name={'NOVITEC Ferrari ' + name}
      detail={version.detail} detailAlt={version.detailAlt}>
      <div className={s.links}>
        <a className={s.textAction} href="#parts"><ActionLabel>Back to parts</ActionLabel><ArrowUp size={15} aria-hidden /></a>
        <Link className={s.textAction} href={vehicleBrowseHref('ferrari', '12cilindri', body)}>
          <span className={s.fullLabel}><ActionLabel>{'All brands for the ' + name}</ActionLabel></span>
          <span className={s.shortLabel}><ActionLabel>View all brands</ActionLabel></span>
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
    </VersionGallery>
  );
  return <article className={landing.page + ' ' + s.version}>
    <header className={landing.hero + ' ' + s.hero}>
      <div className={landing.heroVisual + ' ' + multi.finderSurface}>
        <div className={landing.heroCar + ' ' + s.heroImage}>
          <Image src={story.image} alt={'NOVITEC Ferrari ' + name} fill loading="eager"
            fetchPriority="high" sizes="(max-width: 760px) 100vw, 62vw" />
        </div>
        <nav aria-label="Breadcrumb" className={landing.trail}>
          <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands/novitec">NOVITEC</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands/novitec/ferrari">Ferrari</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href={href()}>12Cilindri</IntentLink><ChevronRight size={12} aria-hidden />
          <span aria-current="page">{version.name}</span>
        </nav>
        <div className={landing.heroCopy + ' ' + s.heroIntro}>
          <div className={landing.heroIdentity}>
            <div className={landing.badge} data-make="ferrari">
              <ManufacturerLogo make="ferrari" name="Ferrari" preferEmblem emblemSizes="64px" />
            </div>
            <h1>NOVITEC Ferrari<br />{name}</h1>
          </div>
          <p>{version.copy}</p>
        </div>
        <a className={s.textAction + ' ' + s.explore} href="#version-guide">
          <ActionLabel>View gallery</ActionLabel><ArrowDown size={15} aria-hidden />
        </a>
      </div>
    </header>
    <div className={shop.page + ' ' + catalogue.catalogue} data-catalogue-brand="novitec" data-vehicle-finder="">
      <ProductListing brand="version" stickyFinder navigation={navigation} hasSystem={hasSystem}
        availability={statuses} products={products} programme={'NOVITEC Ferrari ' + name} />
      {hasSystem && <div className={partner.page + ' ' + multi.editorial} data-partner="novitec">
        <NovitecSystem key={body} version={version.name} parts={options} />
      </div>}
    </div>
    <VersionGuide name={name} spider={body === 'spider'} parts={parts} story={story} gallery={gallery} />
  </article>;
}
