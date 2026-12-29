import { withSharing } from '@/lib/share-metadata';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import { cache } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { notFound } from 'next/navigation';
import { ProductListing } from '@/app/shop/product-listing';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { NovitecParts } from '../catalogue';
import { supportsSystem } from '../system';
import { RelatedArticles } from '@/app/vehicles/[make]/related-articles';
import { VersionCards } from '@/app/vehicles/[make]/version-cards';
import { ActionLabel } from '@/components/action-label';
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronRight } from '@/components/icons';
import { FaqSection } from '@/components/partners/partner-faq';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { newsArticles } from '@/lib/news';
import { lxpCategories, lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { novitecProductsForMake, novitecShopProfile } from '@/lib/shop/novitec-models';
import { hasNovitecFerrariPage, novitecListedVariants } from '@/lib/shop/novitec-variants';
import { supplierVehicleHref, vehicleBrowseHref } from '@/lib/shop/routes';
import { connection } from 'next/server';
import { ProgrammeSystem } from '@/components/partners/novitec-programme-system';
import { ferrariSystems, programmeOptions, resolveFerrariParts } from '@/lib/shop/novitec-ferrari-system';
import { programmeNavigation } from '../navigation';
import multi from '../../multi-make/catalogue.module.css';
import partner from '../../partners.module.css';
import catalogue from '../catalogue.module.css';
import { getCatalog, getProduct } from '@/lib/shop/storefront';
import type { CatalogProduct } from '@/lib/shop/types';
import { ferrariParts, ferrariCardCopy } from '@/lib/shop/vehicle-parts';
import { buildPhotos, programmes } from './programmes';
import { VersionGallery } from '../version-gallery';
import landing from '@/app/vehicles/[make]/brand.module.css';
import picker from '@/app/vehicles/[make]/[...vehicle]/twelve-cilindri.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import s from '../version.module.css';

type Props = {
  params: Promise<{ model: string; body?: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const articles = newsArticles.filter(article => article.brand === 'NOVITEC' && article.marque === 'Ferrari'
  && !article.slug.includes('n-largo')).slice(0, 2);

function href(model: string, body?: string) {
  return supplierVehicleHref('novitec', 'ferrari', model, body);
}

const getPage = cache(async (slug: string, version?: string) => {
  const model = slug.replaceAll('-', '_');
  const body = version?.replaceAll('-', '_');
  if (!Object.hasOwn(programmes, model) || !hasNovitecFerrariPage(model, body)
    || href(model, body) !== '/brands/novitec/ferrari/' + [slug, version].filter(Boolean).join('/')) notFound();
  const family = programmes[model];
  const catalog = novitecProductsForMake(await getCatalog(), 'ferrari');
  const variants = novitecListedVariants('ferrari', model);
  const choice = variants.find(item => item.key === body);
  const name = choice?.name ?? family.name;
  const versions = body ? [] : variants.flatMap(item => {
    const parts = ferrariParts(catalog, model, item.key);
    return parts.length ? [{
      parts, body: item.key,
      option: { name: item.name, label: item.name, count: parts.length, isNew: item.isNew,
        href: href(model, item.key), profile: novitecShopProfile(model, item.key)?.src },
    }] : [];
  });
  const parts = versions.length ? [] : ferrariParts(catalog, model, body);
  if (!versions.length && !parts.length) notFound();
  const available = versions.length ? versions.flatMap(v => v.parts) : parts;
  const categories = lxpCategories.filter(cat => available.some(part => lxpCategoryOf(part) === cat));
  const list = new Intl.ListFormat('en-GB', { type: 'conjunction' });
  const labels: Record<string, string> = {
    'performance-and-exhausts': 'performance parts', 'body-kits-and-aero': 'aerodynamic upgrades',
    wheels: 'wheels', suspension: 'suspension', interior: 'interior trim', accessories: 'accessories',
  };
  const range = list.format(categories.slice(0, 4).map(cat => labels[cat.slug] ?? cat.name));
  const intro = versions.length
    ? 'Explore NOVITEC upgrades for the Ferrari ' + family.name + ' in Dubai. Compare parts and fitment by version.'
    : 'Shop NOVITEC ' + range + ' for the Ferrari ' + name + ' in Dubai.';
  const displayBody = body ?? versions.find(v => buildPhotos(model, v.body))?.body;
  const build = buildPhotos(model, displayBody);
  const hero = build?.hero ?? (body === 'speciale_a' ? '/images/novitec-ferrari/296-speciale-a-h.webp'
    : novitecShopProfile(model, displayBody)?.src);
  return { model, body, family, name, intro, hero, versions, parts, build };
});

type PageData = Awaited<ReturnType<typeof getPage>>;

export async function ferrariMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const route = await params;
  const { model, body, name, intro } = await getPage(route.model, route.body);
  const query = await searchParams;
  const { filtered, suffix, titleSuffix } = catalogueMetadata(query);
  return withSharing({
    title: 'NOVITEC Ferrari ' + name + ' Parts & Upgrades in Dubai' + titleSuffix,
    description: intro,
    alternates: { canonical: href(model, body) + suffix },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true },
  });
}

function Hero({ page }: { page: PageData }) {
  const { model, name, family, body, hero, versions, intro, build } = page;
  const catalogue = !versions.length;
  const cutout = hero?.includes('shop-profiles');
  return <header className={landing.hero + ' ' + s.hero}>
    <div className={landing.heroVisual + ' ' + multi.finderSurface}>
      {hero && <div className={landing.heroCar + ' ' + s.heroImage} data-cutout={cutout || undefined}>
        <Image src={hero} alt={'NOVITEC Ferrari ' + name} fill loading="eager" fetchPriority="high"
          sizes={body === 'speciale_a' ? '(max-width: 700px) 160vw, 75vw' : '(max-width: 700px) 100vw, 62vw'} />
      </div>}
      <nav aria-label="Breadcrumb" className={landing.trail}>
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands/novitec">NOVITEC</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands/novitec/ferrari">Ferrari</IntentLink><ChevronRight size={12} aria-hidden />
        {body && <><IntentLink href={href(model)}>{family.name}</IntentLink><ChevronRight size={12} aria-hidden /></>}
        <span aria-current="page">{body ? name.slice(family.name.length).trim() : name}</span>
      </nav>
      <div className={landing.heroCopy + (catalogue ? ' ' + s.heroIntro : '')}>
        <div className={landing.heroIdentity}>
          <div className={landing.badge} data-make="ferrari">
            <ManufacturerLogo make="ferrari" name="Ferrari" preferEmblem emblemSizes="64px" />
          </div>
          <h1>NOVITEC Ferrari<br />{name}</h1>
        </div>
        <p>{intro}</p>
      </div>
      {catalogue && <a className={s.textAction + ' ' + s.explore} href="#version-guide">
        <ActionLabel>{build ? 'Explore the build' : 'View parts gallery'}</ActionLabel><ArrowDown size={15} aria-hidden />
      </a>}
    </div>
  </header>;
}

function Overview({ page }: { page: PageData }) {
  const { versions, family, model } = page;
  const parts = [...new Map(versions.flatMap(v => v.parts).map(part => [part.id, part])).values()];
  const catalogue = <NovitecParts products={parts} marque="Ferrari" model={model} name={page.name} />;
  if (supportsSystem({ marque: 'Ferrari', model })) return catalogue;
  return <>
    {catalogue}
    <div className={landing.shopping}>
      <section className={picker.versions + (versions.length > 2 ? ' ' + s.widePicker : '')} id="models" aria-labelledby="model-heading">
        <div>
          <h2 id="model-heading">Shop by version</h2>
          <p>{family.fitment}</p>
        </div>
        <VersionCards make="ferrari" makeName="Ferrari" model={model} versions={versions.map(v => v.option)} />
      </section>
    </div>
  </>;
}

function partPicks(parts: CatalogProduct[]) {
  const photos = new Set<string>();
  const picks: CatalogProduct[] = [];
  const ordered = lxpCategories.map(cat => parts.find(p => p.featuredImage && lxpCategoryOf(p) === cat));
  for (const part of [...ordered, ...parts]) {
    const url = part?.featuredImage?.url;
    if (!part || !url || photos.has(url)) continue;
    picks.push(part);
    photos.add(url);
    if (picks.length === 7) break;
  }
  return picks;
}

function BuildGuide({ products }: { products: { handle: string; cardTitle: string }[] }) {
  function link(pattern: RegExp, label: string) {
    const part = products.find(p => pattern.test(p.cardTitle));
    return part && <ShopProductLink handle={part.handle} prefetch={false}>{label}</ShopProductLink>;
  }
  const valved = link(/^(?:Power Optimized )?(?:Valved Exhaust System|Exhaust System with flap[- ]regulation)/i, 'valved exhaust');
  const fixed = link(/(?:non-valved exhaust system|exhaust system (?:race )?without flap[- ]regulation)/i, 'non-valved system');
  const pipe = link(/^X-Pipe/i, 'X-pipe');
  const wheels = products.find(p => /^NF\d+ .*wheel/i.test(p.cardTitle));
  const springs = link(/^Sport Spring Set/i, 'sport springs');
  return <>
    {valved && fixed ?
      <p>For control over the exhaust note, start with the {valved}. Compare it with the {fixed} if you prefer a fixed setup.</p>
      : pipe && <p>Considering the {pipe}? Send us the reference for your current exhaust so we can check how the two sections connect.</p>}
    {wheels && <p>For the <ShopProductLink handle={wheels.handle} prefetch={false}>{wheels.cardTitle.split(' ')[0]} wheels</ShopProductLink>,
      share your front and rear tyre sizes{springs && <> and let us know if you’re fitting {springs}</>}. We’ll check the fit before you order.</p>}
  </>;
}

async function Catalogue({ page }: { page: PageData }) {
  const { parts, name, model, body, build } = page;
  await connection();
  const route = [model, body].filter(Boolean).join('/');
  const handles = new Set(parts.map(part => part.handle));
  const requested = new Set(programmeOptions(route).map(option => option.handle).filter(handle => handles.has(handle)));
  const [{ statuses, references }, navigation, systems] = await Promise.all([
    vehicleCardDetails(parts, true),
    programmeNavigation('ferrari', model, body),
    Promise.all([...requested].map(handle => getProduct(handle).catch(() => null))),
  ]);
  const options = resolveFerrariParts(route, systems);
  const hasSystem = options.some(option => option.group !== 'module' && option.group !== 'control');
  const products = parts.map(part => {
    const { title, reference } = ferrariCardCopy(part, name);
    return { ...part, cardTitle: title.replace(/^Novitec /i, ''), reference: reference ?? references[part.id] };
  });
  const picks = partPicks(parts);
  const photos = build?.photos ?? picks.map(p => p.featuredImage!.url);
  const detail = build?.detail ?? photos[0];
  const links = <div className={s.links}>
    <a className={s.textAction} href="#parts"><ActionLabel>Back to parts</ActionLabel><ArrowUp size={15} aria-hidden /></a>
    <Link className={s.textAction} href={vehicleBrowseHref('ferrari', model, body)}>
      <ActionLabel>View all brands</ActionLabel><ArrowUpRight size={15} aria-hidden />
    </Link>
  </div>;
  return <>
    <div className={shop.page + ' ' + catalogue.catalogue} data-catalogue-brand="novitec" data-vehicle-finder="">
      <ProductListing brand="version" stickyFinder navigation={navigation} hasSystem={hasSystem}
        availability={statuses} products={products} programme={'NOVITEC Ferrari ' + name} />
      {hasSystem && <div className={partner.page + ' ' + multi.editorial} data-partner="novitec">
        <ProgrammeSystem key={route} model={'Ferrari ' + ferrariSystems[route]} parts={options} />
      </div>}
    </div>
    <section className={s.feature} aria-labelledby="version-guide">
      <h2 id="version-guide">NOVITEC {name} in Dubai</h2>
      <div className={s.notes}>
        {build && <p>{build.lead}</p>}
        <BuildGuide products={products} />
      </div>
      {detail ? <VersionGallery photos={photos} name={'NOVITEC Ferrari ' + name} detail={detail}
        productNames={build ? undefined : picks.map(p => p.title)} portraitPhotos={build?.portraits} detailAlt={build ? 'NOVITEC Ferrari ' + name + ' detail' : picks[0].title}>
        {links}
      </VersionGallery> : links}
    </section>
  </>;
}

export async function FerrariPage({ params }: Props) {
  const route = await params;
  const page = await getPage(route.model, route.body);
  const { name, family, versions } = page;
  const shared = versions.length > 0 && Object.hasOwn(ferrariSystems, page.model);
  const questions = [
    { question: family.question, answer: shared ? <>{family.fitment} Browse parts for the {versions.map(({ option }, index) =>
      <span key={option.href}>{index > 0 && ' or '}<Link href={option.href} prefetch={false}>{option.name}</Link></span>)}.</> : family.fitment },
    { question: 'Can I order individual parts for my ' + name + '?',
      answer: 'Yes. Each listing shows the parts supplied. For a package, send us the references together so we can check for missing hardware or overlapping components.' },
    { question: 'How do I check availability in Dubai?',
      answer: 'Share the part number and finish with our Al Quoz team. We’ll confirm local stock or check the lead time with NOVITEC before you order.' },
    { question: 'Can you arrange installation in the UAE?',
      answer: 'Yes. Tell us your model year, factory options and any modifications already fitted. We can check the parts and discuss installation with our UAE partners.' },
  ];
  return <article className={landing.page + ' ' + s.version}>
    <Hero page={page} />
    {versions.length ? <Overview page={page} /> : <Catalogue page={page} />}
    <RelatedArticles articles={articles} makeName="Ferrari" archiveActionClassName={s.textAction} />
    <MoreFromBrands dark className={s.more} supplier="novitec" makes={[{ key: 'ferrari', name: 'Ferrari' }]} />
    <FaqSection entries={questions} group="novitec-ferrari-faq" headingId="brand-faq" quoteHref="#parts" enquirySubject={'NOVITEC Ferrari ' + name} />
  </article>;
}
