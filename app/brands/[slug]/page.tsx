import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import { defaultSocialImage } from '@/lib/social-images';
import { PartnerBreadcrumbs } from '@/components/partner-breadcrumbs';
import { novitecModelFamily } from '@/lib/shop/novitec-models';
/* eslint-disable @next/next/no-img-element */
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { contact } from '@/lib/content';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import Image, { getImageProps } from 'next/image';
import { MultiMakeCatalogue } from '../multi-make/catalogue';
import { FiCatalogue } from '../fi/catalogue';
import { ZacoeCatalogue } from '../zacoe/page-content';
import { zacoePickerRedirect } from '@/lib/shop/zacoe-range';
import { TechartCatalogue } from '../techart/catalogue';
import { hasPartnerHeroOverlay, partnerHeroImages } from '@/lib/brand-hero-images';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowUpRight } from '@/components/icons';
import { partners, type Partner } from '@/lib/partners';
import { getBrowseCatalog } from '@/lib/shop/capristo-catalogue';
import { getCatalog } from '@/lib/shop/storefront';
import { shopBrandHref, supplierVehicleHref } from '@/lib/shop/routes';
import { categoryOf, label, supplierOf, tagsFor, suppliers } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { ArrowLink, Eyebrow } from '@/components/ui';
import { HeroNewsprintFilter } from '@/components/hero-newsprint-filter';
import newsprint from '@/components/hero-newsprint.module.css';
import { BrandArtwork } from '@/components/brand-artwork';
import { ShopProductCard } from '@/components/shop/shop-product-card';
import { NovitecCatalogue, NovitecGuide } from '../novitec/catalogue';
import { UpgradeNews } from '@/components/partners/upgrade-news';
import { vehicleCardCopy } from '@/lib/shop/vehicle-parts';
import { NovitecFeed } from '@/components/novitec-feed/novitec-feed';
import { novitecFeedAlbums } from '@/lib/novitec-feed-albums';
import { PartnerFaq } from '@/components/partners/partner-faq';
import { UpgradeQuoteCard } from '@/components/partners/upgrade-quote-card';
import styles from '../partners.module.css';
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const feedLooks: { name: string; model: string; codes: string[]; fallback: string }[] = [
  { name: 'Ferrari Purosangue', model: 'purosangue', codes: ['F4 666 22', 'F1 666 17', 'F6 666 28', 'F6 666 52'], fallback: supplierVehicleHref('novitec', 'ferrari', 'purosangue') },
  { name: 'Lamborghini Revuelto', model: 'revuelto', codes: ['L1 444 10', 'L1 444 13', 'L1 444 40', 'L1 444 80'], fallback: supplierVehicleHref('novitec', 'lamborghini', 'revuelto') },
  { name: 'Ferrari SF90', model: 'sf90', codes: ['F6 090 26', 'F1 090 50', 'F6 090 35', 'F6 090 51'], fallback: '/brands/novitec/ferrari/sf90' },
  { name: 'Ferrari 12Cilindri', model: '12cilindri', codes: [], fallback: '/brands/novitec/ferrari/12cilindri' },
  { name: 'Lamborghini Urus', model: 'urus', codes: [], fallback: '/brands/novitec/lamborghini/urus' },
  { name: 'Ferrari 812', model: '812', codes: ['F4 812 70', 'F6 812 26', 'F6 812 25', 'F6 812 27'], fallback: '/brands/novitec/ferrari/812' },
  { name: 'Ferrari F8', model: 'f8', codes: [], fallback: '/brands/novitec/ferrari/f8' },
  { name: 'McLaren 750S', model: '750s', codes: ['C4 750 92', 'C5 750 10', 'C6 750 67', 'C6 750 61'], fallback: supplierVehicleHref('novitec', 'mclaren', '750s') },
  { name: 'Rolls-Royce Cullinan', model: 'cullinan', codes: [], fallback: supplierVehicleHref('novitec', 'rolls_royce', 'cullinan') },
  { name: 'Rolls-Royce Spectre', model: 'spectre', codes: [], fallback: supplierVehicleHref('novitec', 'rolls_royce', 'spectre') },
];

export function generateStaticParams() { return partners.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = partners.find(p => p.slug === slug);
  if (!p) return { title: 'Partner not found' };
  const query = ['novitec', 'techart', 'valvetronic', 'capristo', 'gintani', 'fi-exhaust', 'zacoe'].includes(slug) ? await searchParams : {};
  const { filtered, suffix, titleSuffix } = catalogueMetadata(slug === 'zacoe' ? { ...query, category: query.kit ?? query.category } : query);
  return { title: (p.seo?.title || `${p.name} in Dubai`) + titleSuffix, description: p.seo?.description || p.intro + ' ' + p.detail, alternates: { canonical: `/brands/${p.slug}` + suffix }, robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true }, openGraph: { title: p.seo?.title || `${p.name} | Luxury Performance`, description: p.seo?.description || p.intro, images: [defaultSocialImage] } };
}
export default async function PartnerPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const p = partners.find(partner => partner.slug === slug);
  if (!p) notFound();
  if (p.slug === 'fi-exhaust') return <FiCatalogue brand={p} />;
  if (p.slug === 'zacoe') {
    const destination = zacoePickerRedirect(await searchParams);
    if (destination) permanentRedirect(destination);
    return <ZacoeCatalogue brand={p} />;
  }
  if (p.slug === 'techart') {
    const query = Object.fromEntries(Object.entries(await searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
    if (query.model || query.fit || query.generation) {
      if (query.model && query.model !== '911' && query.model !== 'cayenne') notFound();
      permanentRedirect(shopBrandHref('techart', { ...query, make: 'porsche', model: query.model || '911' }));
    }
    return <TechartCatalogue />;
  }

  const productsPromise = p.supplier
    ? (p.slug === 'capristo' ? getBrowseCatalog() : getCatalog()).then(products => products.filter(item => supplierOf(item) === p.supplier))
    : Promise.resolve([]);
  if (p.slug === 'valvetronic' || p.slug === 'capristo' || p.slug === 'gintani') {
    return <MultiMakeCatalogue productsPromise={productsPromise} brand={p} slug={p.slug} />;
  }
  const shop = p.supplier ? shopBrandHref(p.supplier) : `/contact?programme=${encodeURIComponent(p.name)}`;
  if (p.slug === 'novitec') return <>
    <NovitecCatalogue productsPromise={productsPromise} />
    <div className={styles.page} data-partner={p.slug}>
      <Suspense fallback={null}>
        <PartnerContent partner={p} productsPromise={productsPromise} />
      </Suspense>
    </div>
  </>;
  const heroAsset = partnerHeroImages[p.slug];
  const mobileHero = heroAsset ? getImageProps({ ...heroAsset.mobile, alt: '', sizes: '100vw', quality: 60 }).props : null;
  const overlaysHeader = hasPartnerHeroOverlay(p.slug);

  return <div className={styles.page} data-partner={p.slug}>
    <section className={`${styles.hero} ${overlaysHeader ? styles.fullBleedHero : ''}`} data-header-hero={overlaysHeader || undefined} data-brand={p.slug} aria-labelledby="partner-title">
      <HeroNewsprintFilter />
      <picture className={`${styles.heroPicture} ${newsprint.photo}`}>
        {heroAsset ? <>
          {mobileHero && <source media="(max-width: 700px)" srcSet={mobileHero.srcSet} sizes="100vw"/>}
          <Image className={styles.heroImage} src={heroAsset.image} alt={heroAsset.alt} fill quality={95} sizes="100vw" loading="eager" fetchPriority="high"/>
        </> : <img className={styles.heroImage} src={p.image} alt={p.imageAlt} fetchPriority="high"/>}
      </picture>
      <div className={styles.heroShade}/>
      <div className={styles.heroContent}>
        <div className={styles.heroBody}><h1 id="partner-title" className={styles.brandHeading}><span className="sr-only">{p.seo?.heading || p.name}</span><BrandArtwork brand={p.slug} labelled={false} className={styles.heroBrand} sizes="(max-width: 700px) 250px, 480px" variant="hero" /></h1></div>
        <div className={styles.heroFoot}>
          <Link className={`button-primary ${styles.heroCta}`} href={shop}>
            <ActionLabel>{p.supplier ? `Shop ${p.stockOnly ? 'URBAN kits' : p.name}` : 'Discuss your exhaust'}</ActionLabel>
            <ActionArrow size={18} />
          </Link>
        </div>
      </div>
    </section>
    <div className={styles.partnerTrail}><PartnerBreadcrumbs partner={p} /></div>
    <Suspense fallback={<div style={{ minHeight: '100svh' }} aria-busy="true" aria-label="Loading partner collection" />}>
      <PartnerContent partner={p} productsPromise={productsPromise} />
    </Suspense>
  </div>;
}

function PartnerIntroduction({ partner, href, emptyCatalogue = false }: {
  partner: Partner;
  href: string;
  emptyCatalogue?: boolean;
}) {
  const titleId = `${partner.slug}-intro-title`;
  const heading = partner.slug === 'fi-exhaust' ? partner.label : <>{partner.name}.<br />In Dubai</>;
  const description = partner.detail;
  const imageSizes = '(max-width: 700px) 90vw, (max-width: 1450px) 44vw, 620px';
  const artwork = <Image src={partner.image} alt={partner.imageAlt} fill sizes={imageSizes} />;
  let action = `Shop ${partner.name} parts`;
  if (!partner.supplier) action = 'Discuss your exhaust';
  if (emptyCatalogue) action = 'Ask about availability';

  return <>
    <section id="discover" className={styles.brandIntroduction} aria-labelledby={titleId}>
      <div>
        <h2 id={titleId}>{heading}</h2>
        <p>{description}</p>
        {partner.stockOnly && <span className={styles.conditionNote}>Enquire about availability</span>}
        {emptyCatalogue && <p>No parts are currently listed online.</p>}
        <div className={styles.introActions}>
          <Link href={href} className={`button-primary ${styles.introCta}`}>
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
        </div>
      </div>
      <div className={styles.introMedia}>{artwork}</div>
    </section>
    <div className={styles.introWordmark} aria-hidden="true">
      <BrandArtwork brand={partner.slug} className={styles.introWordmarkArtwork} labelled={false}
            sizes="(min-width: 1800px) 1600px, 90vw" loading="lazy" variant="hero" />
    </div>
  </>;
}

type PartnerDataProps = { partner: Partner; productsPromise: Promise<CatalogProduct[]> };

async function PartnerContent({ partner: p, productsPromise }: PartnerDataProps) {
  const products = await productsPromise;
  const shop = p.slug === 'novitec' ? '#parts' : p.supplier ? shopBrandHref(p.supplier) : `/contact?programme=${encodeURIComponent(p.name)}`;
  const enquiry = `/contact?programme=${encodeURIComponent(p.name)}`;
  const quoteShopHref = p.supplier && products.length > 0 ? shop : undefined;
  const vehicles = [...new Set(products.flatMap(item => tagsFor(item, 'make')))].sort();
  const categories = [...new Set(products.map(categoryOf))].sort((a, b) => {
    const order = suppliers.find(s => s.slug === p.supplier)?.categories || [];
    return (order.indexOf(a) < 0 ? 99 : order.indexOf(a)) - (order.indexOf(b) < 0 ? 99 : order.indexOf(b));
  });
  const showCategories = categories.length > 0;
  const selections = [...categories.flatMap(c => products.find(item => categoryOf(item) === c) || []), ...products];
  const ranked = [...new Map(selections.map(item => [item.id, item])).values()];
  const featured = ranked.slice(0, 4);
  const vehicleLinks = <div className={styles.vehicleLinks}>{vehicles.map(vehicle => <Link key={vehicle} href={shopBrandHref(p.supplier!, { make: vehicle })}><span>{label(vehicle)}</span><ArrowUpRight size={19}/></Link>)}</div>;
  const vehicleSection = vehicles.length > 0 && <section id="vehicles" className={styles.vehicles}>
    <header>
      <Eyebrow number="02">Your starting point</Eyebrow>
      <h2>{p.vehicleHeading}</h2>
      <p>Choose a marque to explore the parts available for your vehicle.</p>
    </header>
    {vehicleLinks}
  </section>;

  const collectionSection = showCategories && <section id="departments" className={styles.departments}><div className={styles.sectionHeading}><div>{p.slug !== 'novitec' && <Eyebrow>The collection</Eyebrow>}<h2>{p.slug === 'novitec' ? 'The collection' : 'Details that define it'}</h2></div><ArrowLink href={shop}>View all parts</ArrowLink></div><div className={styles.categoryGrid}>{categories.map((category, i) => { const items = products.filter(item => categoryOf(item) === category); const image = items.find(item => item.featuredImage)?.featuredImage; return <Link key={category} className={styles.categoryCard} href={shopBrandHref(p.supplier!, { category })}><div className={styles.categoryImage}>{image && <img src={`${image.url}${image.url.includes('?') ? '&' : '?'}width=700`} alt={image.altText || `${p.name} ${category}`} loading="lazy"/>}<span>{String(i + 1).padStart(2, '0')}</span></div><div><h3>{category}</h3><ArrowUpRight size={20}/></div><p>{items.length} {items.length === 1 ? 'part' : 'parts'}{p.stockOnly ? ' · limited stock' : ''}</p></Link>; })}</div></section>;

  return <>
    {p.slug !== 'novitec' && <PartnerIntroduction partner={p} href={p.supplier && !products.length ? enquiry : shop} emptyCatalogue={Boolean(p.supplier && !products.length)} />}
    {p.slug !== 'novitec' && vehicleSection}
    {p.slug !== 'novitec' && collectionSection}
    {p.slug === 'novitec' && (
      <NovitecFeed looks={feedLooks.map(({ codes, model, ...look }) => {
        const album = novitecFeedAlbums[model];
        const candidates = products.filter(product => tagsFor(product, 'make').some(make =>
          tagsFor(product, 'model').some(tag => (novitecModelFamily(make, tag) ?? tag) === model)));
        const parts = codes.length ? codes.flatMap(code => {
          const part = candidates.find(item => item.title.toUpperCase().replace(/\s+/g, ' ').includes(code));
          return part ? [part] : [];
        }) : [];
        // Offer a mix of related parts when a build has no curated SKU list.
        const examples = new Map<string, CatalogProduct>();
        for (const item of candidates) {
          const category = categoryOf(item);
          if (item.featuredImage && !examples.has(category)) examples.set(category, item);
        }
        const [make, vehicle] = look.name.split(' ');
        const related = parts.length ? [...new Set(parts)] : [...examples.values()].slice(0, 4);
        return {
          ...look, model, image: album.images[0], gallery: album.images.slice(1), imageRatios: album.ratios,
          products: related.map(product => {
            const { id, handle, featuredImage, priceRange } = product;
            const { title, reference } = vehicleCardCopy(product, make, vehicle);
            // The dialog already identifies the car. Keep any narrower version restrictions.
            const [part, versions] = title.replace(/^Novitec\s+/i, '').split(' for ' + look.name + ' ');
            const variant = versions?.replace(' / ' + vehicle + ' ', ' / ');
            return { id, handle, featuredImage, priceRange, title: variant ? part + ' (' + variant + ')' : part, reference };
          }),
        };
      })} />
    )}
    {p.slug !== 'novitec' && featured.length > 0 && <section id="selected" className={styles.selected}>
      <div className={styles.sectionHeading}>
        <h2>Explore the range</h2>
        <ArrowLink href={shop}>Shop the collection</ArrowLink>
      </div>
      <div className={styles.productGrid}>{featured.map(item => {
        const title = item.title.replace(/^(TECHART|Valvetronic Designs)\s*[-–]\s*/i, '');
        return <ShopProductCard
          key={item.id} product={item} title={title} glass
          sizes="(max-width: 1000px) 42vw, 22vw"
        />;
      })}</div>
    </section>}
    <UpgradeNews partner={p} />
    {p.slug === 'novitec' && <NovitecGuide />}
    {(p.slug === 'novitec' || p.slug === 'fi-exhaust')
      ? <PartnerFaq brand={p.slug} brandName={p.name} quoteHref={p.supplier ? shop : '/vehicles'} />
      : <UpgradeQuoteCard
          brandName={p.name}
          heading={p.quoteHeading ?? `Plan your ${p.name} upgrade`}
          description={p.stockOnly ? 'Need a closer look at one of the kits? Ask us about its condition, included parts and fitment.' : undefined}
          shopHref={quoteShopHref}
        />}
  </>;
}
