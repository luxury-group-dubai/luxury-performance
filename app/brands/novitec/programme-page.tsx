import { withSharing } from '@/lib/share-metadata';
import { cache, Suspense } from 'react';
import { System, supportsSystem } from './system';
import { programmeNavigation } from './navigation';
import { NovitecParts } from './catalogue';
import multi from '../multi-make/catalogue.module.css';
import partner from '../partners.module.css';
import catalogue from './catalogue.module.css';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { notFound } from 'next/navigation';
import { huracanApplications } from '@/app/shop/huracan-applications';
import { modelCatalogue } from '@/lib/shop/model-catalogue';
import { ProductListing } from '@/app/shop/product-listing';
import { vehicleCardDetails } from '@/app/shop/vehicle-availability';
import { FeaturedUpgrades } from '@/app/vehicles/[make]/featured-upgrades';
import { RelatedArticles } from '@/app/vehicles/[make]/related-articles';
import { VersionCards, type VersionOption } from '@/app/vehicles/[make]/version-cards';
import { ActionLabel } from '@/components/action-label';
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronRight } from '@/components/icons';
import { FaqSection } from '@/components/partners/partner-faq';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { newsArticles } from '@/lib/news';
import { lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { novitecProductsForMake, novitecModelName, novitecShopProfile } from '@/lib/shop/novitec-models';
import { hasNovitecProgramme, novitecListedVariants } from '@/lib/shop/novitec-variants';
import { huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import { huracanVariantDetails, lowestPrice } from '@/lib/shop/novitec-huracan-variants';
import { supplierVehicleHref, vehicleBrowseHref } from '@/lib/shop/routes';
import { getCatalog } from '@/lib/shop/storefront';
import type { CatalogProduct } from '@/lib/shop/types';
import { vehicleParts, vehicleCardCopy, variantAvailability } from '@/lib/shop/vehicle-parts';
import * as lamborghini from './lamborghini/programmes';
import * as rollsRoyce from './rolls-royce/programmes';
import * as mclaren from './mclaren/programmes';
import { VersionGallery } from './version-gallery';
import landing from '@/app/vehicles/[make]/brand.module.css';
import picker from '@/app/vehicles/[make]/[...vehicle]/twelve-cilindri.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import s from './version.module.css';

type Props = { params: Promise<{ path: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
type Choice = { option: VersionOption; parts: CatalogProduct[] };
const programmes = {
  lamborghini: { marque: 'Lamborghini', ...lamborghini },
  rolls_royce: { marque: 'Rolls-Royce', ...rollsRoyce },
  mclaren: { marque: 'McLaren', ...mclaren },
};
type Make = keyof typeof programmes;
export type ProgrammeProps = Props;

function versionName(model: string, key: string) {
  if (model === 'urus' && key === 'original') return 'Original Urus';
  const name = novitecModelName(model + '_' + key);
  return model === 'aventador' && ['s', 'svj', 'sv', 'coupe'].includes(key) ? name + ' Coupé' : name;
}

function trimName(body: string, submodel: string) {
  const roof = submodel.endsWith('spyder') ? 'Spyder' : 'Coupé';
  return body === 'performante' ? roof : (submodel.startsWith('rwd') ? 'RWD ' : 'AWD ') + roof;
}

const load = cache(async (make: Make, slug: string) => {
  const { marque, guides, buildPhotos, covers } = programmes[make];
  const root = '/brands/novitec/' + make.replaceAll('_', '-');
  const scope = { brand: 'novitec', make };
  const href = (model: string, body?: string, submodel?: string) =>
    supplierVehicleHref(scope.brand, make, model, body, undefined, submodel);
  const [model, body, submodel] = slug.split('/').map(segment => segment.replaceAll('-', '_'));
  if (!hasNovitecProgramme(make, model, body, submodel) || root + '/' + slug !== href(model, body, submodel)) notFound();
  const catalog = novitecProductsForMake(await getCatalog(), make);
  const family = novitecModelName(model);
  const group = body ? versionName(model, body) : family;
  const name = submodel ? group + ' ' + trimName(body, submodel) : group;
  const versions: Choice[] = [];
  const variants = novitecListedVariants(make, model);
  const trims = huracanVersions({ ...scope, model, body });
  const current = trims.find(v => v.key === submodel);
  let parts: CatalogProduct[] = [];
  let exact: Awaited<ReturnType<typeof huracanVariantDetails>>[string] | undefined;
  const filterable = make === 'lamborghini' && model === 'huracan' && !submodel && (!body || trims.length > 0);
  const editions = filterable && !body ? variants.map(v => ({
    slug: v.key, name: v.name === family ? family : v.name.replace(family + ' ', ''),
    parts: vehicleParts(catalog, make, model, v.key),
  })).filter(v => v.parts.length > 0) : [];
  if (filterable) {
    parts = body ? vehicleParts(catalog, make, model, body)
      : modelCatalogue(editions, []).map(({ product, versions }) => ({ ...product, versions }));
  } else if (!body && variants.length) {
    for (const v of variants) {
      const items = vehicleParts(catalog, make, model, v.key);
      if (!items.length) continue;
      const label = versionName(model, v.key);
      versions.push({ parts: items, option: { label, name: label, count: items.length,
        versionCount: huracanVersions({ ...scope, model, body: v.key }).length,
        href: href(model, v.key), profile: novitecShopProfile(model, v.key)?.src } });
    }
  } else if (current) {
    const items = vehicleParts(catalog, make, model, body);
    const details = await huracanVariantDetails(items, [{ ...scope, model, body, submodel: current.key }]);
    const matches = details[current.key];
    exact = matches;
    parts = items.flatMap(p => {
      const variants = matches[p.handle];
      return variants?.length ? [{ ...p, priceRange: { minVariantPrice: lowestPrice(variants) },
        availableForSale: variants.some(variant => variant.availableForSale) }] : [];
    });
  } else {
    parts = vehicleParts(catalog, make, model, body);
  }
  if (!versions.length && !parts.length) notFound();
  const key = slug.replaceAll('/', '-');
  const build = buildPhotos(covers[key] ?? key);
  const hero = build?.hero ?? current?.profile ?? novitecShopProfile(model, body)?.src;
  const guide = guides[key] ?? guides[[model, body].join('-')] ?? guides[model];
  const categories = [...new Set(parts.map(p => lxpCategoryOf(p).slug))];
  const labels: Record<string,string> = { 'performance-and-exhausts': 'performance parts', 'body-kits-and-aero': 'carbon fibre parts',
    wheels: 'wheels', suspension: 'suspension', interior: 'interior trim', accessories: 'accessories' };
  const range = new Intl.ListFormat('en-GB').format(categories.slice(0, 4).map(k => labels[k] ?? 'upgrades'));
  const brand = make === 'rolls_royce' ? 'SPOFEC' : 'NOVITEC';
  const intro = filterable ? guide : versions.length ? 'Explore ' + brand + ' upgrades for the ' + marque + ' ' + name + ' in Dubai. Compare parts and fitment by version.'
    : 'Shop ' + brand + ' ' + range + ' for the ' + marque + ' ' + name + ' in Dubai.';
  return { make, marque, brand, root, href, model, body, submodel, family, name, group, versions, parts, build, hero, guide, intro, exact,
    filterable, editions: editions.map(({ slug, name, parts }) => ({ slug, name, count: parts.length })), trims };
});
type Page = Awaited<ReturnType<typeof load>>;

export async function programmeMetadata(make: Make, { params, searchParams }: Props): Promise<Metadata> {
  const { path } = await params;
  const page = await load(make, path.join('/'));
  const query = await searchParams;
  const { filtered, suffix, titleSuffix } = catalogueMetadata(query);
  const { root, marque } = page;
  const titleName = page.model === 'huracan' && page.body === 'base' && !page.submodel ? 'Huracán LP 580-2 & LP 610-4' : page.name;
  return withSharing({ title: 'NOVITEC ' + marque + ' ' + titleName + ' Parts & Upgrades in Dubai' + titleSuffix,
    description: page.intro, alternates: { canonical: root + '/' + path.join('/') + suffix },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true } });
}

function Hero({ page }: { page: Page }) {
  const { make, marque, root, href, model, body, submodel, family, group, name, versions, intro, hero, build } = page;
  return <header className={landing.hero + ' ' + s.hero}>
    <div className={landing.heroVisual + ' ' + multi.finderSurface}>
      {hero && <div className={landing.heroCar + ' ' + s.heroImage} data-cutout={!build?.hero || undefined}>
        <Image src={hero} alt={'NOVITEC ' + marque + ' ' + name} fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 100vw, 62vw" />
      </div>}
      <nav aria-label="Breadcrumb" className={landing.trail} data-deep={!!submodel || undefined}>
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands/novitec">NOVITEC</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href={root}>{marque}</IntentLink><ChevronRight size={12} aria-hidden />
        {body && <><IntentLink href={href(model)}>{body === 'base' ? 'All ' + family + ' versions' : family}</IntentLink><ChevronRight size={12} aria-hidden /></>}
        {submodel && <><IntentLink href={href(model, body)}>{group.replace(family + ' ', '')}</IntentLink><ChevronRight size={12} aria-hidden /></>}
        <span aria-current="page">{submodel ? trimName(body, submodel) : body ? name.replace(family + ' ', '') : name}</span>
      </nav>
      <div className={landing.heroCopy + (versions.length ? '' : ' ' + s.heroIntro)}>
        <div className={landing.heroIdentity}>
          <div className={landing.badge} data-make={make}>
            <ManufacturerLogo make={make} name={marque} preferEmblem emblemSizes="64px" />
          </div>
          <h1>NOVITEC {marque}<br /><span>{name}</span></h1>
        </div>
        <p>{intro}</p>
      </div>
      {!versions.length && <a className={s.textAction + ' ' + s.explore} href="#version-guide">
        <ActionLabel>Explore the build</ActionLabel><ArrowDown size={15} aria-hidden />
      </a>}
    </div>
  </header>;
}

function Overview({ page }: { page: Page }) {
  const { make, marque, href, model, name, versions } = page;
  const shared = versions[0].parts.filter(p => versions.every(v => v.parts.some(part => part.id === p.id)));
  // Where no part fits every variant, identify the featured version explicitly.
  const highlighted = !shared.length ? (versions.find(v =>
    v.option.href === href(model, model === 'urus' ? 'se' : 'sto')) ?? versions[0]) : undefined;
  return <div className={landing.shopping}>
    <FeaturedUpgrades products={highlighted?.parts ?? shared} make={make} name={marque}
      model={highlighted?.option.name ?? name} modelHref={highlighted?.option.href} />
  </div>;
}

async function Catalogue({ page }: { page: Page }) {
  const { make, marque, href, model, body, name, parts, exact, build } = page;
  const from = href(model, body, page.submodel);
  const [{ statuses, references }, applications] = await Promise.all([
    vehicleCardDetails(exact ? [] : parts, true),
    page.filterable ? huracanApplications(parts, body) : undefined,
  ]);
  const products = parts.map(part => {
    const copy = vehicleCardCopy(part, marque, page.family);
    const variants = exact?.[part.handle];
    if (variants) {
      statuses[part.id] = variantAvailability(variants);
      const refs = [...new Set(variants.map(v => v.sku).filter(Boolean))];
      references[part.id] = refs.slice(0, 2).join(' / ') + (refs.length > 2 ? ' …' : '');
    }
    return { ...part, cardTitle: copy.title.replace(/^NOVITEC /i, ''), reference: variants ? references[part.id] : copy.reference ?? references[part.id] };
  });
  const choices: VersionOption[] = body ? page.trims.map(trim => {
    const path = href(model, body, trim.key);
    const label = trimName(body, trim.key);
    const count = parts.filter(p => applications?.matches[p.handle]?.some(match => match.href === path)).length;
    return { href: path, label, name: name + ' ' + label, count, profile: trim.profile };
  }).filter(choice => choice.count > 0) : page.editions.map(edition => ({
    href: href(model, edition.slug), label: edition.name, name: versionName(model, edition.slug),
    profile: novitecShopProfile(model, edition.slug)?.src,
    count: edition.count,
    versionCount: huracanVersions({ brand: 'novitec', make, model, body: edition.slug }).length,
  }));
  const scope = { marque, model, body: [body, page.submodel].filter(Boolean).join('/') };
  const hasSystem = supportsSystem(scope);
  const galleryName = page.brand + ' ' + marque + ' ' + (build?.pictured ?? name);
  const links = <div className={s.links}>
    <a className={s.textAction} href="#parts"><ActionLabel>Back to parts</ActionLabel><ArrowUp size={15} aria-hidden /></a>
    <Link className={s.textAction} href={vehicleBrowseHref(make, model, body)}>
      <ActionLabel>View all brands</ActionLabel><ArrowUpRight size={15} aria-hidden />
    </Link>
  </div>;
  const wheels = parts.find(p => lxpCategoryOf(p).slug === 'wheels' && /wheel|rim/i.test(p.title) && !/spacer|bolt/i.test(p.title));
  const exhaust = parts.find(p => (make === 'rolls_royce' ? /exhaust/i : /exhaust system/i).test(p.title) && !/module|remote|control|tailpipe/i.test(p.title));
  const aero = parts.find(p => lxpCategoryOf(p).slug === 'body-kits-and-aero');
  return <>
    {choices.length > 0 && !hasSystem && <div className={landing.shopping}>
      <section className={picker.versions} data-count={choices.length} id="models" aria-labelledby="model-heading">
        <div><h2 id="model-heading">Choose your version</h2></div>
        <VersionCards make={make} makeName={marque} model={model} versions={choices} />
      </section>
    </div>}
    <div className={shop.page + ' ' + catalogue.catalogue}
      data-catalogue-brand="novitec" data-vehicle-finder="">
      <ProductListing brand="version" stickyFinder hasSystem={hasSystem}
        navigation={await programmeNavigation(make, model, scope.body)} huracan={applications} versions={page.editions.length ? page.editions : undefined}
        availability={statuses} products={products} programme={'NOVITEC ' + marque + ' ' + name} />
      {hasSystem && <div className={partner.page + ' ' + multi.editorial} data-partner="novitec">
        <Suspense fallback={null}><System {...scope} products={parts} /></Suspense>
      </div>}
    </div>
    <section className={s.feature} aria-labelledby="version-guide">
      <h2 id="version-guide">{page.brand} {name} in Dubai</h2>
      <div className={s.notes}>
        <p>{build?.lead ?? 'The ' + name + ' has its own parts list. Check the part number against your open-top model before ordering bodywork or exhaust components.'}</p>
        {exhaust && <p>For the <ShopProductLink from={from} handle={exhaust.handle} prefetch={false}>exhaust system</ShopProductLink>, tell us which outlets you want to keep and whether your car still has the factory exhaust.</p>}
        {wheels ? <p>Considering <ShopProductLink from={from} handle={wheels.handle} prefetch={false}>{page.brand} wheels</ShopProductLink>? Send us the front and rear tyre sizes and any suspension changes so we can check clearance.</p>
          : aero && <p>Before ordering <ShopProductLink from={from} handle={aero.handle} prefetch={false}>aerodynamic parts</ShopProductLink>, share a photo of your existing trim so we can match the finish.</p>}
      </div>
      {build ? <VersionGallery photos={build.photos} detail={build.detail} name={galleryName}
        portraitPhotos={build.portraits} detailAlt={galleryName + ' detail'}>{links}</VersionGallery> : links}
    </section>
  </>;
}

export async function ProgrammePage(make: Make, { params }: Props) {
  const page = await load(make, (await params).path.join('/'));
  const { marque, name, versions, guide, model } = page;
  const check = page.filterable ? 'Check your edition, roof and drivetrain against the part listing. If you’re unsure, send us the model year and a photo of your Huracán so we can check the NOVITEC reference.'
    : page.submodel
    ? 'We’ve filtered this list for the ' + name + '. Send the part reference and your model year to our team if your car has aftermarket bodywork, suspension or exhaust components.'
    : versions.length ? 'Send our team the model year, body style and a photo of the car. We can check the exact version and the NOVITEC reference before you order.' : guide;
  const articles = newsArticles.filter(a => a.marque === marque && (a.slug.includes(model) || (make !== 'rolls_royce' && a.brand === 'NOVITEC')))
    .sort((a,b) => Number(b.slug.includes(model)) - Number(a.slug.includes(model))).slice(0, 2);
  // Keep direct links to the version galleries when the finder replaces the card grid.
  const links = page.submodel ? [] : versions.length
    ? versions.map(v => v.option)
    : page.body && supportsSystem({ marque, model, body: page.body })
      ? page.trims.map(trim => ({ href: page.href(model, page.body, trim.key), name: trimName(page.body, trim.key) }))
      : page.editions.map(edition => ({ href: page.href(model, edition.slug), name: edition.name }));
  const questions = [
    { question: 'What should I check for my ' + name + '?', answer: links.length ? <>{check} See parts for the{' '}
      {links.map((link, i) => <span key={link.href}>{i > 0 && (i === links.length - 1 ? ' or ' : ', ')}
        <Link href={link.href} prefetch={false}>{link.name}</Link></span>)}.</> : check },
    { question: 'Can I order individual NOVITEC parts?', answer: 'Yes. Choose the items you want and share their reference numbers with us if you’re combining parts. We can check what is included with each item.' },
    { question: 'Which parts are available in Dubai?', answer: 'Use the availability filter on the parts list for your car. For special orders, share your preferred finish and part number so we can confirm the lead time.' },
    { question: 'Can you arrange installation in the UAE?', answer: 'Yes. Send your model year, current modifications and the parts you’ve selected to our Al Quoz team to discuss fitting with our UAE partners.' },
  ];
  return <article className={landing.page + ' ' + s.version}>
    <Hero page={page} />
    {versions.length > 0 && <NovitecParts marque={marque} model={model} name={name}
      products={[...new Map(versions.flatMap(v => v.parts).map(part => [part.id, part])).values()]} />}
    {versions.length ? <Overview page={page} /> : <Catalogue page={page} />}
    <RelatedArticles articles={articles} makeName={marque} archiveActionClassName={s.textAction} />
    <MoreFromBrands dark className={s.more} supplier="novitec" makes={[{ key: make, name: marque }]} />
    <FaqSection entries={questions} group={'novitec-' + make + '-faq'} headingId="brand-faq" quoteHref="#parts" enquirySubject={'NOVITEC ' + marque + ' ' + name} />
  </article>;
}
