import { defaultSocialImage } from '@/lib/social-images';
import { PartnerBreadcrumbs } from '@/components/partner-breadcrumbs';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
/* eslint-disable @next/next/no-img-element */
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import Image, { getImageProps } from 'next/image';
import novitecLineup from '@/public/images/partners/novitec-296-speciale-revuelto-ghost-ii.webp';
import techartLineup from '@/public/images/partners/techart-911-cayenne-lineup.webp';
import valvetronicLineup from '@/public/images/partners/valvetronic-exhaust-trio.webp';
import valvetronicMobileLineup from '@/public/images/partners/valvetronic-exhaust-trio-mobile.webp';
import capristoLineup from '@/public/images/partners/capristo-exhaust-trio.webp';
import { hasPartnerHeroOverlay, partnerHeroImages } from '@/lib/brand-hero-images';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { partners, type Partner } from '@/lib/partners';
import { getCatalog } from '@/lib/shop/storefront';
import { carBrandPath, shopBrandHref } from '@/lib/shop/routes';
import { categoryOf, filterProducts, label, supplierOf, tagsFor, suppliers } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { ArrowLink, Eyebrow } from '@/components/ui';
import { HeroNewsprintFilter } from '@/components/hero-newsprint-filter';
import newsprint from '@/components/hero-newsprint.module.css';
import { BrandArtwork } from '@/components/brand-artwork';
import { ShopProductCard } from '@/components/shop/shop-product-card';
import { TechartStepPicker } from '@/components/shop/techart-step-picker';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { novitecModelPickerCover } from '@/lib/shop/novitec-models';
import { vehicleOptions } from '@/lib/shop/techart-fitment';
import { cayenneOptions } from '@/lib/shop/techart-cayenne';
import { UpgradeNews } from '@/components/partners/upgrade-news';
import { NovitecFeed } from '@/components/novitec-feed/novitec-feed';
import { novitecFeedAlbums } from '@/lib/novitec-feed-albums';
import { PartnerFaq } from '@/components/partners/partner-faq';
import { UpgradeQuoteCard } from '@/components/partners/upgrade-quote-card';
import cta from '@/components/partners/upgrade-quote-card.module.css';
import { ValvetronicExhaustComparison } from '@/components/partners/valvetronic-exhaust-comparison';
import { ValvetronicSoundGallery } from '@/components/partners/valvetronic-sound-gallery';
import { ValvetronicVehicleLogos } from '@/components/partners/valvetronic-vehicle-logos';
import logoSelection from '@/components/shop/logo-selection.module.css';
import { CapristoChapterNav } from '@/components/partners/capristo-chapter-nav';
import { GintaniRange } from '@/components/partners/gintani-range';
import { valvetronicVehicles } from '@/lib/valvetronic-vehicles';
import { TechartPageMotion } from '@/components/partners/techart-page-motion';
import { TechartRangePicker } from '@/components/partners/techart-range-picker';
import { techartRange } from '@/lib/techart-range';
import { TechartFitmentGuide } from '@/components/partners/techart-fitment-guide';
import styles from '../partners.module.css';
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const capristoCategoryArt: Record<string, string | undefined> = {
  Exhaust: '/images/partners/capristo-types/exhaust.webp',
  Aerodynamics: '/images/partners/capristo-types/aerodynamics.webp',
  Performance: '/images/partners/capristo-types/performance.webp',
};

function capristoChapterId(category: string) {
  return `capristo-type-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

const capristoLogos: Partial<Record<string, { logo: string; monochrome?: boolean }>> = {
  alfa_romeo: { logo: '/brand/capristo-vehicles/alfa-romeo-logo.svg' },
  alpina: { logo: '/brand/capristo-vehicles/alpina-logo.svg' },
  bentley: { logo: '/brand/capristo-vehicles/bentley-logo.svg' },
  chevrolet: { logo: '/brand/capristo-vehicles/chevrolet.svg', monochrome: true },
  jaguar: { logo: '/brand/capristo-vehicles/jaguar-logo.svg', monochrome: true },
  mercedes: { logo: '/brand/navigation/wordmarks/mercedes.svg', monochrome: true },
  rolls_royce: { logo: '/brand/navigation/wordmarks/rolls-royce.svg', monochrome: true },
};

function CapristoVehicleLogos({ vehicles }: { vehicles: string[] }) {
  return <ul className={`${styles.capristoVehicleLogos} ${logoSelection.grid}`} aria-label="Shop Capristo by vehicle brand">
    {vehicles.map(make => {
      const artwork = capristoLogos[make] ?? valvetronicVehicles.find(vehicle => (vehicle.make ?? vehicle.mark.replaceAll('-', '_')) === make);
      const name = label(make);

      return <li key={make} data-make={make}>
        <Link href={shopBrandHref('capristo', { make })} prefetch={false} className={logoSelection.item} aria-label={`Shop Capristo for ${name}`}>
          {artwork ? <Image
            src={artwork.logo}
            alt=""
            width={160}
            height={56}
            sizes="(max-width: 700px) 26vw, 144px"
            className={artwork.monochrome ? styles.capristoMonochromeLogo : undefined}
          /> : <span>{name}</span>}
        </Link>
      </li>;
    })}
  </ul>;
}
const novitecBrandModels: Partial<Record<string, { model: string; body?: string }>> = {
  ferrari: { model: '12cilindri' },
  lamborghini: { model: 'revuelto' },
  mclaren: { model: '570s', body: 'coupe' },
  rolls_royce: { model: 'dawn' },
};

function NovitecBrandPicker({ vehicles }: { vehicles: string[] }) {
  return <ul className={styles.novitecBrandGrid} aria-label="Explore NOVITEC by vehicle brand">
    {vehicles.map(make => {
      const model = novitecBrandModels[make];
      const slug = make.replaceAll('_', '-');
      const cover = model && novitecModelPickerCover(make, model.model, model.body);
      const href = model ? `/upgrades/novitec/${slug}` : shopBrandHref('novitec', { make });
      return <li key={make}>
        <Link href={href} aria-label={`Explore NOVITEC for ${label(make)}`}>
          {cover && <span className={styles.novitecBrandCar}>
            <SelectorCarCutout src={cover} sizes="(max-width: 700px) 45vw, (max-width: 1100px) 47vw, 500px" />
          </span>}
          <span className={styles.novitecBrandName}>
            {model && <span className={styles.novitecBrandEmblem} aria-hidden="true">
              <ManufacturerLogo make={make} name={label(make)} preferEmblem emblemSizes="48px" />
            </span>}
            {label(make)}
          </span>
        </Link>
      </li>;
    })}
  </ul>;
}
const feedLooks: { name: string; model: string; codes: string[]; fallback: string }[] = [
  { name: 'Ferrari Purosangue', model: 'purosangue', codes: ['F4 666 22', 'F1 666 17', 'F6 666 28', 'F6 666 52'], fallback: '/shop/novitec/ferrari/purosangue' },
  { name: 'Lamborghini Revuelto', model: 'revuelto', codes: ['L1 444 10', 'L1 444 13', 'L1 444 40', 'L1 444 80'], fallback: '/shop/novitec/lamborghini/revuelto' },
  { name: 'Ferrari SF90', model: 'sf90', codes: ['F6 090 26', 'F1 090 50', 'F6 090 35', 'F6 090 51'], fallback: '/upgrades/novitec/ferrari/sf90' },
  { name: 'Ferrari 12Cilindri', model: '12cilindri', codes: [], fallback: '/shop/novitec/ferrari/12cilindri' },
  { name: 'Lamborghini Urus', model: 'urus', codes: [], fallback: '/shop/novitec/lamborghini/urus' },
  { name: 'Ferrari 812', model: '812', codes: ['F4 812 70', 'F6 812 26', 'F6 812 25', 'F6 812 27'], fallback: '/upgrades/novitec/ferrari/812' },
  { name: 'Ferrari F8', model: 'f8', codes: [], fallback: '/shop/novitec/ferrari/f8' },
  { name: 'McLaren 750S', model: '750s', codes: ['C4 750 92', 'C5 750 10', 'C6 750 67', 'C6 750 61'], fallback: '/shop/novitec/mclaren/750s' },
  { name: 'Rolls-Royce Cullinan', model: 'cullinan', codes: [], fallback: '/shop/novitec/rolls-royce/cullinan' },
  { name: 'Rolls-Royce Spectre', model: 'spectre', codes: [], fallback: '/shop/novitec/rolls-royce/spectre' },
];
const valvetronicRangeHandles = [
  'mercedes-amg-gt-valved-sport-exhaust-system',
  'mclaren-720s-valved-exhaust',
  'ferrari-458-valved-exhaust',
  'lamborghini-huracan-performante-evo-sto-tecnica-true-f1-valved-exhaust-system',
  'porsche-992-gt3-valved-sport-exhaust-system',
];

const novitecNlargoHero = {
  image: '/images/nlargo/hero-front-quarter-light.webp',
  mobile: { src: '/images/nlargo/hero-front-quarter-light.webp', width: 3200, height: 2133 },
  alt: 'Ferrari 12Cilindri N-LARGO by NOVITEC, front three-quarter view in studio lighting',
};

export function generateStaticParams() { return partners.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = partners.find(p => p.slug === slug);
  if (!p) return { title: 'Partner not found' };
  return { title: p.seo?.title || `${p.name} in Dubai`, description: p.seo?.description || p.intro + ' ' + p.detail, alternates: { canonical: `/upgrades/${p.slug}` }, robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true }, openGraph: { title: p.seo?.title || `${p.name} | Luxury Performance`, description: p.seo?.description || p.intro, images: [defaultSocialImage] } };
}
export default async function PartnerPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const p = partners.find(partner => partner.slug === slug);
  if (!p) notFound();
  if (p.slug === 'techart') {
    const query = Object.fromEntries(Object.entries(await searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
    if (query.model || query.fit || query.generation) {
      if (query.model && query.model !== '911' && query.model !== 'cayenne') notFound();
      permanentRedirect(shopBrandHref('techart', { ...query, make: 'porsche', model: query.model || '911' }));
    }
  }

  const productsPromise = p.supplier && p.slug !== 'gintani'
    ? getCatalog().then(products => products.filter(item => supplierOf(item) === p.supplier))
    : Promise.resolve([]);
  const shop = p.supplier ? shopBrandHref(p.supplier) : `/contact?programme=${encodeURIComponent(p.name)}`;
  const heroAsset = p.slug === 'novitec' ? novitecNlargoHero : partnerHeroImages[p.slug];
  const mobileHero = heroAsset ? getImageProps({ ...heroAsset.mobile, alt: '', sizes: '100vw', quality: p.slug === 'novitec' ? 95 : 60 }).props : null;
  const overlaysHeader = hasPartnerHeroOverlay(p.slug);

  return <div className={styles.page} data-partner={p.slug}>
    <section className={`${styles.hero} ${overlaysHeader ? styles.fullBleedHero : ''}`} data-header-hero={overlaysHeader || undefined} data-brand={p.slug} aria-labelledby="partner-title">
      {p.slug !== 'novitec' && <HeroNewsprintFilter />}
      {p.slug === 'gintani' && <HeroNewsprintFilter id="hero-newsprint-yellow" preserveYellow />}
      <picture className={`${styles.heroPicture} ${p.slug === 'novitec' ? '' : newsprint.photo} ${p.slug === 'gintani' ? newsprint.preserveYellow : ''}`}>
        {p.slug === 'capristo' && heroAsset ? (
          <img className={styles.heroImage} src="/images/partners/capristo-hero/f40-1440.webp"
            srcSet="/images/partners/capristo-hero/f40-640-q52.webp 640w, /images/partners/capristo-hero/f40-960.webp 960w, /images/partners/capristo-hero/f40-1440.webp 1440w, /images/partners/capristo-hero/f40-1672.webp 1672w"
            sizes="(max-width: 700px) 80vw, 100vw" alt={heroAsset.alt} width={1672} height={941}
            loading="eager" fetchPriority="high" />
        ) : heroAsset ? <>
          {p.slug === 'valvetronic' && <source media="(max-width: 480px)" type="image/avif" srcSet="/images/partners/valvetronic-mobile/hero.avif"/>}
          {mobileHero && <source media="(max-width: 700px)" srcSet={mobileHero.srcSet} sizes="100vw"/>}
          <Image className={styles.heroImage} src={heroAsset.image} alt={heroAsset.alt} fill quality={p.slug === 'valvetronic' ? 75 : 95} sizes="100vw" loading="eager" fetchPriority="high"/>
        </> : <img className={styles.heroImage} src={p.image} alt={p.imageAlt} fetchPriority="high"/>}
      </picture>
      <div className={styles.heroShade}/>
      <div className={styles.heroContent}>
        <div className={styles.heroBody}><h1 id="partner-title" className={styles.brandHeading}><span className="sr-only">{p.seo?.heading || (p.slug === 'novitec' ? 'NOVITEC performance parts in Dubai' : p.name)}</span><BrandArtwork brand={p.slug} labelled={false} className={styles.heroBrand} sizes="(max-width: 700px) 250px, 480px" variant="hero" /></h1></div>
        <div className={styles.heroFoot}>
          <Link className={`button-squircle ${styles.heroCta}`} href={shop}>
            <ActionLabel>{p.supplier ? `Shop ${p.stockOnly ? 'URBAN kits' : p.name}` : 'Discuss your exhaust'}</ActionLabel>
            <ActionArrow size={18} />
          </Link>
        </div>
      </div>
    </section>
    {p.slug === 'novitec' && <AllocationBanner compact view="rear" />}
    <div className={styles.partnerTrail}><PartnerBreadcrumbs partner={p} /></div>
    {p.slug === 'gintani' ? <>
      <PartnerIntroduction partner={p} href={shop} />
      <GintaniRange shopHref={shop} partner={p} />
    </> : <Suspense fallback={<div style={{ minHeight: '100svh' }} aria-busy="true" aria-label="Loading partner collection" />}>
      <PartnerContent partner={p} productsPromise={productsPromise} />
    </Suspense>}
  </div>;
}

function PartnerIntroduction({ partner, href, emptyCatalogue = false }: {
  partner: Partner;
  href: string;
  emptyCatalogue?: boolean;
}) {
  const titleId = `${partner.slug}-intro-title`;
  let heading: ReactNode = <>{partner.name}.<br />In Dubai</>;
  let description: ReactNode = partner.detail;
  let image: { src: string; alt: string; quality?: number } = { src: partner.image, alt: partner.imageAlt };

  switch (partner.slug) {
    case 'novitec':
      image = { src: novitecLineup.src, alt: 'Gold Ferrari 296 Speciale, violet Lamborghini Revuelto and black SPOFEC Rolls-Royce Ghost II' };
      description = <>Carbon fibre body kits, exhaust systems, forged wheels and suspension for <Link href={carBrandPath('ferrari')}>Ferrari</Link>, <Link href={carBrandPath('lamborghini')}>Lamborghini</Link>, <Link href={carBrandPath('mclaren')}>McLaren</Link> and <Link href={carBrandPath('rolls_royce')}>Rolls-Royce</Link>. Our Dubai team helps you choose compatible NOVITEC parts and discuss installation options.</>;
      break;
    case 'techart':
      image = { src: techartLineup.src, alt: 'Ice-blue TECHART Porsche 911 GTstreet R in front of a petrol-blue Cayenne MAGNUM' };
      description = <>Explore body kits, carbon fibre parts, wheels, exhausts, suspension and interior upgrades for your Porsche. Our <Link href="/news/techart-at-luxury-performance">TECHART guide to the 911 and Cayenne</Link> shows how the options differ between the two models. Our Dubai team can help with fitment and installation. <Link href={carBrandPath('porsche')}>Explore all Porsche upgrades</Link>.</>;
      break;
    case 'capristo':
      heading = <>Sound, shaped<br />by hand</>;
      image = { src: capristoLineup.src, alt: 'CAPRISTO valved exhaust systems for the Ferrari 12Cilindri, Lamborghini Revuelto and McLaren 720S', quality: 90 };
      description = 'Explore CAPRISTO exhaust systems and carbon fibre parts in Dubai. Choose your vehicle below, then check the generation, version and fitting requirements for your chosen components. Our team can help confirm availability and installation options.';
      break;
    case 'valvetronic':
      image = { src: valvetronicLineup.src, alt: 'Valvetronic Designs exhausts for the BMW G8X M3 and M4, Porsche 992 GT3 and Lamborghini Huracán', quality: 90 };
      heading = partner.label;
      break;
    case 'fi-exhaust':
      heading = partner.label;
      break;
    case 'gintani':
      heading = <>Built for sound.<br />Built to fit</>;
      image = { src: '/images/partners/gintani/gintani-ferrari-purosangue.webp', alt: 'Gintani F1 valved exhaust system for the Ferrari Purosangue' };
      description = 'Gintani hand-welds stainless steel exhaust systems in Southern California. The range includes full systems, rear sections and valved options. Our Dubai team can help with fitment, sound and installation.';
      break;
  }

  const wideIntroduction = ['novitec', 'techart', 'valvetronic', 'capristo'].includes(partner.slug);
  const imageSizes = wideIntroduction
    ? '(max-width: 700px) 100vw, (max-width: 1700px) 60vw, 1010px'
    : '(max-width: 700px) 90vw, (max-width: 1450px) 44vw, 620px';
  const photo = <Image src={image.src} alt={image.alt} quality={image.quality} fill sizes={imageSizes} />;
  let artwork = photo;
  if (partner.slug === 'valvetronic') {
    const { props: mobile } = getImageProps({ src: valvetronicMobileLineup, alt: '', sizes: '100vw', quality: image.quality });
    artwork = <picture>
      <source media="(max-width: 700px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
      {photo}
    </picture>;
  } else if (partner.slug === 'gintani') {
    artwork = <div className={styles.gintaniIntroPhotoArtwork}>{photo}</div>;
  }
  let action = `Shop ${partner.name} parts`;
  if (!partner.supplier) action = 'Discuss your exhaust';
  if (emptyCatalogue) action = 'Ask about availability';

  return <>
    <section id="discover" className={wideIntroduction ? `${styles.brandIntroduction} ${styles.wideIntroduction}` : styles.brandIntroduction} aria-labelledby={titleId}>
      <div>
        <h2 id={titleId}>{heading}</h2>
        <p>{description}</p>
        {partner.stockOnly && <span className={styles.conditionNote}>Limited stock · 2 kits</span>}
        {emptyCatalogue && <p>No parts are currently listed online.</p>}
        {partner.slug !== 'gintani' && <div className={styles.introActions}>
          <Link href={href} className={`button-squircle ${styles.introCta}`}>
            <ActionLabel>{action}</ActionLabel>
            <ActionArrow size={18} />
          </Link>
          <a className={styles.whatsappCta}
            href={`${contact.whatsapp}?text=${encodeURIComponent(`Hi Luxury Performance, which ${partner.name} parts would fit my car?`)}`}
            target="_blank" rel="noopener noreferrer"
            aria-label={`WhatsApp us about ${partner.name} parts (opens in a new tab)`}>
            <WhatsAppIcon size={16} />
            <ActionLabel>WhatsApp us</ActionLabel>
            <ActionArrow size={18} />
          </a>
        </div>}
      </div>
      <div className={styles.introMedia}>{artwork}</div>
    </section>
    <div className={styles.introWordmark} aria-hidden="true">
      {partner.slug === 'valvetronic'
        ? <Image className={styles.introWordmarkArtwork} src="/brand/valvetronic-wordmark.svg"
            alt="" width={893} height={208} loading="lazy" unoptimized />
        : <BrandArtwork brand={partner.slug} className={styles.introWordmarkArtwork} labelled={false}
            sizes="(min-width: 1800px) 1600px, 90vw" loading="lazy" variant="hero" />}
    </div>
  </>;
}

type PartnerDataProps = { partner: Partner; productsPromise: Promise<CatalogProduct[]> };

async function PartnerContent({ partner: p, productsPromise }: PartnerDataProps) {
  const products = await productsPromise;
  const shop = p.supplier ? shopBrandHref(p.supplier) : `/contact?programme=${encodeURIComponent(p.name)}`;
  const enquiry = `/contact?programme=${encodeURIComponent(p.name)}`;
  const quoteShopHref = p.supplier && products.length > 0 ? shop : undefined;
  const vehicleType = p.slug === 'techart' ? 'model' : 'make';
  const vehicles = [...new Set(products.flatMap(item => tagsFor(item, vehicleType)))].sort();
  const categories = [...new Set(products.map(categoryOf))].sort((a, b) => {
    const order = suppliers.find(s => s.slug === p.supplier)?.categories || [];
    return (order.indexOf(a) < 0 ? 99 : order.indexOf(a)) - (order.indexOf(b) < 0 ? 99 : order.indexOf(b));
  });
  const showCategories = p.slug !== 'valvetronic' && categories.length > 0;
  const selections = [...categories.flatMap(c => products.find(item => categoryOf(item) === c) || []), ...products];
  const ranked = [...new Map(selections.map(item => [item.id, item])).values()];
  const isValvetronic = p.slug === 'valvetronic';
  let featured = ranked.slice(0, 4);
  if (isValvetronic) {
    const eligible = ranked.filter(item => item.handle !== 'mercedes-benz-g-wagon-463a-464-valved-exhaust' && item.handle !== 'ferrari-f8-valved-sport-exhaust-system');
    const picks = valvetronicRangeHandles.flatMap(handle => eligible.find(item => item.handle === handle) ?? []);
    featured = [...new Set([...picks, ...eligible])].slice(0, valvetronicRangeHandles.length);
  }
  const vehicleFirst = p.slug === 'techart' && (vehicles.includes('911') || vehicles.includes('cayenne'));
  const compactNovitec = p.slug === 'novitec' && vehicles.length > 0;
  const vehicleLinks = isValvetronic ? <ValvetronicVehicleLogos /> : p.slug === 'capristo' ? <CapristoVehicleLogos vehicles={vehicles} /> : <div className={styles.vehicleLinks}>{vehicles.map(vehicle => <Link key={vehicle} href={shopBrandHref(p.supplier!, { [vehicleType]: vehicle })}><span>{label(vehicle)}</span><ArrowUpRight size={19}/></Link>)}</div>;
  const vehicleSection = vehicles.length > 0 && <section id="vehicles" className={`${styles.vehicles} ${vehicleFirst ? styles.vehicleFirst : ''} ${compactNovitec ? styles.novitecVehicles : ''}`}>
    <header>
      {!compactNovitec && !isValvetronic && !vehicleFirst && <Eyebrow number="02">Your starting point</Eyebrow>}
      <h2>{p.vehicleHeading}</h2>
      {!compactNovitec && !isValvetronic && p.slug !== 'capristo' && !vehicleFirst && <p>Choose a marque to explore the parts available for your vehicle.</p>}
    </header>
    {vehicleFirst ? <TechartStepPicker upgradePage headingLevel={3} options={{
      '911': vehicleOptions(filterProducts(products, { brand: 'techart', make: 'porsche', model: '911' })),
      cayenne: cayenneOptions(filterProducts(products, { brand: 'techart', make: 'porsche', model: 'cayenne' })),
    }} /> : compactNovitec ? <NovitecBrandPicker vehicles={vehicles} /> : vehicleLinks}
  </section>;

  const collectionSection = showCategories && p.slug !== 'capristo' && <section id="departments" className={styles.departments}><div className={styles.sectionHeading}><div>{p.slug !== 'novitec' && <Eyebrow>The collection</Eyebrow>}<h2>{p.slug === 'novitec' ? 'The collection' : 'Details that define it'}</h2></div><ArrowLink href={shop}>View all parts</ArrowLink></div><div className={styles.categoryGrid}>{categories.map((category, i) => { const items = products.filter(item => categoryOf(item) === category); const image = items.find(item => item.featuredImage)?.featuredImage; return <Link key={category} className={styles.categoryCard} href={shopBrandHref(p.supplier!, { category })}><div className={styles.categoryImage}>{image && <img src={`${image.url}${image.url.includes('?') ? '&' : '?'}width=700`} alt={image.altText || `${p.name} ${category}`} loading="lazy"/>}<span>{String(i + 1).padStart(2, '0')}</span></div><div><h3>{category}</h3><ArrowUpRight size={20}/></div><p>{items.length} {items.length === 1 ? 'part' : 'parts'}{p.stockOnly ? ' · limited stock' : ''}</p></Link>; })}</div></section>;

  const capristoBrowsing = p.slug === 'capristo' && showCategories && (
    <div className={styles.capristoBrowsing} data-partner-browsing>
      {vehicleSection}
      <section id="departments" className={styles.capristoCategories} aria-labelledby="capristo-categories-title">
        <div className={styles.capristoCategorySidebar}>
          <div className={styles.capristoCategoryBackdrop}>
            <Image src="/images/partners/capristo-craft-editorial.jpg" alt="" fill sizes="100vw" loading="eager" />
          </div>
          <div className={styles.capristoCategoryNav}>
            <h2 id="capristo-categories-title">CAPRISTO products</h2>
            <CapristoChapterNav chapters={categories.map(title => ({ title, id: capristoChapterId(title) }))} />
          </div>
        </div>
        <div className={styles.capristoCategoryStory}>
        {categories.map(category => {
          const items = products.filter(item => categoryOf(item) === category);
          const artwork = capristoCategoryArt[category];
          const fallback = items.find(item => item.featuredImage)?.featuredImage;

          return <article key={category} id={capristoChapterId(category)} className={styles.capristoCategory}>
            <h3>{category}</h3>
            <div className={styles.capristoCategoryArt}>
              {artwork ? <Image src={artwork} alt="" fill sizes="(max-width: 700px) 90vw, 50vw" loading={category === categories[0] ? 'eager' : 'lazy'} /> : fallback && (
                <img src={fallback.url} alt="" loading="lazy" />
              )}
            </div>
            <div className={styles.capristoCategoryCopy}>
              <div className={`${cta.quoteActions} ${styles.capristoCategoryActions}`}>
                <Link href={shopBrandHref(p.supplier!, { category })} className={`button-squircle ${cta.enquiryCta}`}>
                  <ActionLabel>{`Shop ${category.toLowerCase()}`}</ActionLabel>
                  <ActionArrow size={18} />
                </Link>
                <Link href={shop} className={cta.shopCta}>
                  <ActionLabel>View all parts</ActionLabel>
                  <ActionArrow size={18} />
                </Link>
              </div>
              <p>{items.length} {items.length === 1 ? 'part' : 'parts'}</p>
            </div>
          </article>;
        })}
        </div>
      </section>
    </div>
  );

  return <>
    {p.slug === 'techart' && <TechartPageMotion />}
    <PartnerIntroduction partner={p} href={p.supplier && !products.length ? enquiry : shop} emptyCatalogue={Boolean(p.supplier && !products.length)} />
    {vehicleFirst && vehicleSection}
    {!vehicleFirst && !capristoBrowsing && vehicleSection}
    {p.slug === 'techart' && <TechartFitmentGuide />}
    {p.slug === 'techart' ? <TechartRangePicker options={techartRange.map(option => ({
      ...option,
      count: filterProducts(products, option.filters).length,
      href: shopBrandHref('techart', option.filters),
    })).filter(option => option.count > 0)} /> : capristoBrowsing || (p.slug !== 'novitec' && collectionSection)}
    {p.slug === 'novitec' && <NovitecFeed looks={feedLooks.map(({ codes, model, ...look }) => {
      const album = novitecFeedAlbums[model];
      const lookProducts = codes.length ? codes.flatMap(code => {
        const product = products.find(item => item.title.toUpperCase().replace(/\s+/g, ' ').includes(code));
        return product ? [product] : [];
      }) : products.filter(item => tagsFor(item, 'model').includes(model)).slice(0, 4);
      return { ...look, image: album.images[0], gallery: album.images.slice(1), imageRatios: album.ratios, products: lookProducts };
    })} />}
    {p.slug === 'valvetronic' && <ValvetronicExhaustComparison />}
    {p.slug !== 'novitec' && p.slug !== 'capristo' && featured.length > 0 && <section id="selected" className={styles.selected}>
      <div className={styles.sectionHeading}>
        <h2>Explore the range</h2>
        <ArrowLink href={shop}>{p.slug === 'valvetronic' ? 'View all exhausts' : 'Shop the collection'}</ArrowLink>
      </div>
      <div className={styles.productGrid}>{featured.map(item => {
        const title = item.title.replace(/^(TECHART|Valvetronic Designs)\s*[-–]\s*/i, '');
        return <ShopProductCard
          key={item.id} product={item} title={title} glass
          sizes={isValvetronic ? '(max-width: 700px) 45vw, (max-width: 1100px) 30vw, 19vw' : '(max-width: 1000px) 42vw, 22vw'}
        />;
      })}</div>
    </section>}
    {p.slug === 'valvetronic' && <ValvetronicSoundGallery />}
    <UpgradeNews partner={p} />
    {(p.slug === 'novitec' || p.slug === 'valvetronic' || p.slug === 'techart' || p.slug === 'capristo' || p.slug === 'fi-exhaust') && <PartnerFaq brand={p.slug} brandName={p.name} />}
    <UpgradeQuoteCard
      brandName={p.name}
      heading={p.quoteHeading ?? `Plan your ${p.name} upgrade`}
      description={p.stockOnly ? 'Need a closer look at one of the kits? Ask us about its condition, included parts and fitment.' : undefined}
      shopHref={quoteShopHref}
    />
  </>;
}
