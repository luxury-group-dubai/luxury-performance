import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { matchesVehicleModel } from '@/lib/shop/vehicle-parts';
import { categoryHref, categoryPages, inShopCategory } from '@/lib/shop/category-pages';
import { notFound, redirect } from 'next/navigation';
import { ArrowDown, ArrowUpRight, ChevronRight } from '@/components/icons';
import { RelatedArticles } from './related-articles';
import { newsArticles } from '@/lib/news';
import { FaqSection } from '@/components/partners/partner-faq';
import upgradeTheme from '@/app/brands/theme.module.css';
import { supplierOf } from '@/lib/shop/taxonomy';
import { partnerForSupplier } from '@/lib/partners';
import { novitecMake } from '@/lib/shop/novitec-models';
import { UpgradeBrandCards, upgradeBrandCard } from './upgrade-brand-cards';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { BrandArtwork } from '@/components/brand-artwork';
import { vehicleChoiceHref, vehicleDirectory } from '@/app/preview/shop/vehicle-navigation';
import multi from '@/app/brands/multi-make/catalogue.module.css';
import { MakeVehicleFinder } from './make-vehicle-finder';
import { ModelFinder } from './model-finder';
import { FeaturedUpgrades, VehicleCategories } from './featured-upgrades';
import landing from './brand.module.css';
import { carBrandPath, getCarBrand } from '../catalogue';
import { brandCategoryArtwork } from '../upgrade-artwork';

type Props = { params: Promise<{ make: string }>; searchParams: Promise<{ upgrade?: string | string[] }> };

const heroPhotos: Record<string, string> = {
  ferrari: '/images/nlargo/hero-front-quarter-red.webp',
  lamborghini: '/images/novitec-stories/revuelto-card.jpg',
  porsche: '/images/partners/techart-guide-911.webp',
  mclaren: '/images/mclaren.webp',
  'rolls-royce': '/images/novitec-stories/cullinan-overdose-s-intro.jpg',
};

const ferrariSupplierCopy: Record<string, string> = {
  novitec: 'Carbon fibre aero, forged wheels and suspension for the 12Cilindri, 296 and Purosangue.',
  capristo: 'Valved exhausts and carbon fibre parts for Ferrari Coupé and Spider models.',
  valvetronic: 'Valved exhaust systems for the F430, F8 and SF90.',
  gintani: 'Exhaust upgrades for the Purosangue, 812 and F8.',
};

const upgradeRange = [
  ['performance-and-exhausts', 'exhaust and performance upgrades'],
  ['body-kits-and-aero', 'body kits and aero parts'],
  ['wheels', 'wheels'],
  ['suspension', 'suspension upgrades'],
  ['interior', 'interior upgrades'],
  ['accessories', 'accessories'],
];

const fitmentNotes: Record<string, string> = {
  ferrari: 'On a 12Cilindri or 296, the body style can change which aero parts fit.',
  lamborghini: 'For a Huracán, include the exact variant, such as EVO, Tecnica or STO. For an Urus, specify the version as well, particularly when comparing Urus SE listings with parts for earlier models.',
  porsche: 'For a 911, include its generation and version, such as 992.2 Carrera, Targa or GT3. For a Cayenne, include the generation, whether it’s an SUV or Coupé, and the powertrain.',
  mclaren: 'Distinguish between versions such as the Artura Spider and 765LT Coupé, since exhaust and exterior fitment are model-specific.',
  'rolls-royce': 'Specify the model series and whether you have the standard or extended wheelbase, where applicable.',
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = await getCarBrand((await params).make);
  if (!brand) return {};
  const examples = brand.models.slice(0, 3).map(model => model.name).join(', ');
  return withSharing({
    title: `${brand.name} Performance Parts & Upgrades in Dubai`,
    description: `Explore ${brand.name} performance parts in Dubai. Browse upgrades and fitment for ${examples} at Luxury Performance.`,
    alternates: { canonical: carBrandPath(brand.key) },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
  });
}

export default async function CarBrand({ params, searchParams }: Props) {
  const { make } = await params;
  const brand = await getCarBrand(make);
  if (!brand) notFound();
  const relatedArticles = newsArticles.filter(article => article.marque === brand.name).slice(0, 3);
  const filter = (await searchParams).upgrade;
  const active = brand.upgrades.find(item => item.slug === (Array.isArray(filter) ? filter[0] : filter));
  const list = new Intl.ListFormat('en', { type: 'conjunction' });
  const artwork = brandCategoryArtwork[make];
  const categoryLinks = categoryPages.flatMap(({ slug, name }) => {
    // The vehicle directory features exhausts separately from the broader performance range.
    if (slug === 'performance-and-exhausts') return [];
    const key = slug === 'exhausts' ? 'performance-and-exhausts' : slug;
    const upgrade = brand.upgrades.find(item => item.slug === key);
    if (!upgrade || !brand.matchingProducts.some(product => inShopCategory(product, slug))) return [];
    const image = artwork?.[key] ? `/images/brand-upgrade-categories/${make}/${key}.webp`
      : `/images/ferrari-upgrade-categories/${slug}.webp`;
    return [{ slug, name, image, href: categoryHref(slug, brand.key) }];
  });
  const categories = categoryLinks.filter(item => !['accessories', 'interior'].includes(item.slug));
  const accessories = categoryLinks.find(item => item.slug === 'accessories');
  if (accessories && active?.slug === accessories.slug) redirect(accessories.href);
  const previews = [...categories, ...categoryLinks.filter(item => !categories.includes(item))]
    .map(({ slug, name, href }) => ({ slug, name, href }));
  if (!previews.some(category => category.slug === 'exhausts')) {
    const performance = brand.upgrades.find(item => item.slug === 'performance-and-exhausts');
    if (performance) previews.unshift({ slug: performance.slug, name: performance.name, href: categoryHref(performance.slug, brand.key) });
  }
  const hasCategories = previews.length > 0;
  const examples = list.format(brand.models.slice(0, 3).map(model => model.name));
  const intro = make === 'ferrari' ? 'Find exhausts, carbon fibre parts, forged wheels and suspension upgrades for your Ferrari in Dubai.'
    : `Find ${list.format(categories.map(item => item.name.toLowerCase().replace(' & ', ' and '))) || 'performance parts'} for ${brand.models.length > 3 ? brand.name + ' models including the' : 'the ' + brand.name} ${examples} in Dubai.`;
  const hero = heroPhotos[make] ?? brand.models.find(model => model.profile)?.profile ?? categories[0]?.image;
  const suppliers = [...brand.suppliers];
  if (make === 'porsche') suppliers.sort((first, second) => Number(second === 'techart') - Number(first === 'techart'));
  const partners = suppliers.flatMap(supplier => {
    const partner = partnerForSupplier(supplier);
    if (!partner) return [];
    const marque = supplier === 'novitec' && novitecMake(make);
    const categories = brand.supplierCategories.get(supplier);
    const range = upgradeRange.filter(([slug]) => categories?.has(slug)).slice(0, 3).map(([slug, name]) =>
      slug === 'performance-and-exhausts' && (supplier === 'gintani' || supplier === 'valvetronic' || supplier === 'fi-exhaust') ? 'exhaust upgrades' : name);
    const models = brand.models.filter(model =>
      (model.variants ?? [model]).some(version => version.brands.some(brand => brand.slug === supplier)) ||
      brand.matchingProducts.some(p => supplierOf(p) === supplier && matchesVehicleModel(p, brand.key, model.slug)));
    const modelNames = list.format(models.slice(0, 2).map(model => model.name));
    const vehicles = models.length ? `the ${brand.name} ${modelNames}` : `${brand.name} models`;
    const parts = list.format(range) || 'parts and upgrades';
    const description = (make === 'porsche' && supplier === 'gintani' && 'Exhaust systems for the Porsche 911 (992) GT3 and GT3 RS.')
      || (make === 'ferrari' && ferrariSupplierCopy[supplier])
      || `${parts.charAt(0).toUpperCase()}${parts.slice(1)} for ${vehicles}.`;
    const destination = supplier === 'fi-exhaust'
      ? '/brands/fi-exhaust?make=' + brand.key + '#parts'
      : '/brands/' + partner.slug + (marque ? '/' + make : '');
    return [upgradeBrandCard(partner, destination, description)];
  });
  const singleCategory = categories.length === 1 && previews.length === 1 ? categories[0] : undefined;
  const singlePartner = singleCategory && partners.length === 1 ? partners[0] : undefined;
  const singleModel = singleCategory && brand.models.length === 1 && !brand.models[0].variants?.length
    ? brand.models[0] : undefined;
  const modelHref = singleModel && vehicleChoiceHref(brand.key, singleModel, active?.slug);
  const shopHref = modelHref ?? '#models';
  const vehicle = singleModel ? brand.name + ' ' + singleModel.name.replace('F Type', 'F-Type') : brand.name;
  const questions = [
    {
      question: `How do I find upgrades for my ${brand.name}?`,
      answer: <>Start by <Link href={shopHref}>{singleModel ? 'browsing parts for the ' + vehicle : 'choosing your model'}</Link>. Check the version and model year on the product page before ordering.</>,
    },
    {
      question: `What do you need to check fitment for my ${brand.name}?`,
      answer: <>Send the model, year, exact version and any modifications, along with the product link or part number. {fitmentNotes[make] ?? 'Mention any factory options that affect the parts you’re considering.'}</>,
    },
    {
      question: 'Can I combine parts from different upgrade brands?',
      answer: 'It depends on the parts and your existing setup. For example, a rear diffuser and exhaust tips need to clear each other. We can review the part numbers together before you order.',
    },
    {
      question: `Can I plan a complete upgrade package for my ${brand.name}?`,
      answer: <>Yes. Tell us whether you’re looking for a change in sound, stance or bodywork, and what’s already fitted. We can help you choose parts together and check which supporting components you’ll need.{make === 'porsche' && <> For an example of matching wheels and bodywork, read our <Link href="/news/techart-at-luxury-performance">TECHART guide to the 911 and Cayenne</Link>.</>}</>,
    },
    {
      question: 'How do I know if a part is in stock?',
      answer: <>Check the availability on the product page for the configuration you want. <Link href="/in-stock">Browse in-stock parts</Link> for available listings, or ask us for an estimated lead time on special orders.</>,
    },
    {
      question: 'Can you help with installation in the UAE?',
      answer: 'Yes. We can help with installation through trusted UAE partners. Tell us what you’re fitting and where you’re based so we can discuss the options.',
    },
  ];

  const directory = vehicleDirectory(active ? { ...brand.choices, [brand.key]: active.compatibleModels } : brand.choices);
  return <article className={`${landing.makePage} ${landing.page}`}>
    <header className={landing.hero}>
      <div className={landing.heroVisual + ' ' + multi.finderHero}>
        {hero && <div className={landing.heroCar + (heroPhotos[make] ? ' ' + multi.heroPhoto : '')} data-cutout={!heroPhotos[make] || undefined}>
          <Image src={hero} alt=""
            fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 100vw, 60vw" />
        </div>}
        <nav aria-label="Breadcrumb" className={landing.trail}>
          <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/vehicles">Vehicles</IntentLink><ChevronRight size={12} aria-hidden />
          <span aria-current="page">{brand.name}</span>
        </nav>
        <div className={landing.heroCopy}>
          <div className={landing.heroIdentity}>
            <div className={landing.badge} data-make={make}><ManufacturerLogo make={brand.key} name={brand.name} preferEmblem emblemSizes="64px" /></div>
            <h1>{brand.name}<br /> Performance parts</h1>
          </div>
          <p>{intro}</p>
          {singleCategory
            ? <Link href={singleCategory.href} prefetch={false}>Shop {singleCategory.name.toLowerCase()} <ArrowUpRight size={15} aria-hidden /></Link>
            : <a href={hasCategories ? '#upgrades' : '#models'}>{hasCategories ? 'Shop by category' : 'Browse models'} <ArrowDown size={15} aria-hidden /></a>}
        </div>
      </div>
    </header>
    <div className={landing.shopping} data-vehicle-finder data-make-page>
      <MakeVehicleFinder key={brand.key} {...directory} current={brand.key} upgrade={active?.slug} />
      {!active && <FeaturedUpgrades make={brand.key} name={brand.name} products={brand.matchingProducts} modelHref={modelHref} />}
      <div className={landing.selection} id={singleModel ? 'models' : undefined}>
        {!singleModel && <ModelFinder
          make={brand.key}
          name={brand.name}
          models={active?.compatibleModels ?? brand.models}
          products={brand.matchingProducts}
          category={active && { name: active.name, slug: active.slug }}
        />}
        {singleCategory ? <section id="upgrades" className={landing.spotlight} aria-labelledby="category-title">
          <div className={landing.focusCopy}>
            {singlePartner && <BrandArtwork brand={singlePartner.artwork} loading="lazy" />}
            <h2 id="category-title">{vehicle} {singleCategory.name}</h2>
          </div>
          <Image className={landing.focusImage} src={singleCategory.image} alt="" width={520} height={300}
            sizes="(max-width: 760px) 75vw, 38vw" />
          <div className={landing.focusActions}>
            <Link className="button-primary" href={singleCategory.href} prefetch={false}>
              <ActionLabel>{'Shop ' + singleCategory.name.toLowerCase()}</ActionLabel><ActionArrow />
            </Link>
            {singlePartner && <Link className="action-secondary" href={singlePartner.href} prefetch={false}>
              <ActionLabel>{'Explore ' + singlePartner.name}</ActionLabel><ActionArrow />
            </Link>}
          </div>
        </section> : hasCategories && <VehicleCategories make={brand.key} name={brand.name}
          categories={previews} models={brand.models} inventory={brand.inventory}
          initial={active?.slug === 'performance-and-exhausts' && previews.some(item => item.slug === 'exhausts') ? 'exhausts' : active?.slug} />}
      </div>
    </div>
    {!singlePartner && <UpgradeBrandCards partners={partners} />}
    <div className={upgradeTheme.panels}>
      <RelatedArticles articles={relatedArticles} makeName={brand.name} />
      <FaqSection entries={questions} group="brand-faq" headingId="brand-faq" enquirySubject={brand.name} quoteHref={shopHref} />
    </div>
  </article>;
}
