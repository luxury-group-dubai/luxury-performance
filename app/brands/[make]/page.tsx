import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, CarFront, ChevronDown, ListChecks } from 'lucide-react';
import { partnerForSupplier } from '@/lib/partners';
import { novitecMake, novitecModelPickerCover } from '@/lib/shop/novitec-models';
import { MenuLogo } from '@/components/shop-menu-cards';
import { partnerCardImages } from '@/lib/brand-hero-images';
import upgradeDirectory from '@/app/upgrades/directory.module.css';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { ProductImagePlaceholder } from '@/components/shop/product-image-placeholder';
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { vehicleChoiceHref, vehicleStepHref } from '../../preview/shop/vehicle-navigation';
import styles from '../../preview/shop/shop-entry.module.css';
import landing from './brand.module.css';
import { carBrandPath, getCarBrand } from '../catalogue';
import { brandCategoryArtwork } from '../upgrade-artwork';
import modelProfiles from '../model-profiles.json';

type Props = { params: Promise<{ make: string }> };

const brandModelProfiles: Readonly<Record<string, string>> = modelProfiles;

const ferrariCategoryContent: Record<string, { artwork: string[]; description: string }> = {
  'performance-and-exhausts': {
    artwork: ['exhausts', 'performance-and-tuning'],
    description: 'Explore Ferrari exhaust systems and performance upgrades in Dubai. The range includes valved and non-valved NOVITEC systems for the Purosangue, along with exhaust components and tuning modules for supported models. Check whether the system uses the factory valve controls before ordering.',
  },
  'body-kits-and-aero': {
    artwork: ['body-kits-and-aero'],
    description: 'Browse Ferrari body kits and carbon fibre aero parts, from front lips and bonnet upgrades to the NOVITEC ESTESO widebody conversion for the Purosangue. Check the kit requirements before pairing individual pieces with your existing bumpers or bodywork.',
  },
  wheels: {
    artwork: ['wheels'],
    description: 'Explore forged Ferrari wheels, including NOVITEC NF9, NF10 and NF11 sets for the Purosangue. Compare wheel sizes and finishes, and confirm brake clearance and whether the set uses a central-lock or bolt-on fitting.',
  },
  suspension: {
    artwork: ['suspension'],
    description: 'Browse Ferrari suspension upgrades, including NOVITEC sport springs and wheel spacers for the Purosangue. Check the exact version and any existing suspension or widebody modifications before selecting your setup.',
  },
  accessories: {
    artwork: ['accessories'],
    description: 'Find Ferrari exterior details and replacement components, including reflectors for the 296 and side indicators and LED brake lights for the 488. Match the part to your model and compare the part number before ordering.',
  },
};

const categoryFitmentNotes: Record<string, string> = {
  'performance-and-exhausts': 'Check the engine and whether the system uses the factory exhaust valves.',
  'body-kits-and-aero': 'Match the part to the bumper or bodywork already fitted to your car.',
  wheels: 'Check brake clearance, offset and mounting type before ordering.',
  suspension: 'Check the factory suspension setup before choosing a spring or lowering kit.',
  interior: 'Check the cabin trim and mounting points for your exact version.',
  accessories: 'Check the part number and model year for replacement components.',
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
  return {
    title: `${brand.name} Performance Parts & Upgrades in Dubai`,
    description: `Explore ${brand.name} performance parts in Dubai. Browse upgrades and fitment for ${examples} at Luxury Performance.`,
    alternates: { canonical: carBrandPath(brand.key) },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
  };
}

export default async function CarBrand({ params }: Props) {
  const { make } = await params;
  const brand = await getCarBrand(make);
  if (!brand) notFound();
  const shopHref = vehicleStepHref(brand.key);
  const contactHref = `/contact?${new URLSearchParams({ programme: `${brand.name} upgrades` })}`;
  const list = new Intl.ListFormat('en', { type: 'conjunction' });
  const examples = list.format(brand.models.slice(0, 4).map(model => model.name));
  const novitecMarque = novitecMake(make);
  const modelsWithCovers = brand.models.map(model => {
    const profile = brandModelProfiles[`${make}/${model.slug.replaceAll('_', '-')}`];
    const cover = profile
      ? `/images/brand-models/${profile}.webp`
      : novitecMarque ? novitecModelPickerCover(novitecMarque.tag, model.slug) : undefined;
    return { model, cover };
  });
  const illustratedModels = modelsWithCovers.some(({ cover }) => cover);
  const modelLinks = modelsWithCovers.map(({ model, cover }) => {
    const flipProfile = brand.key === 'porsche' && (model.slug === '911' || model.slug === 'cayenne');
    return <li key={model.slug}>
      <Link href={vehicleChoiceHref(brand.key, model)} prefetch={false}>
        {illustratedModels && <span className={landing.modelPicture} data-flipped={flipProfile || undefined} aria-hidden="true">
          {cover ? <SelectorCarCutout src={cover} sizes="(max-width: 700px) 45vw, (max-width: 1100px) 30vw, 24vw" /> : <ManufacturerLogo make={brand.key} name={brand.name} preferEmblem />}
        </span>}
        <span className={landing.modelName}>{model.name}</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </li>;
  });
  const suppliers = [...brand.suppliers];
  if (make === 'porsche') suppliers.sort((first, second) => Number(second === 'techart') - Number(first === 'techart'));
  const partners = suppliers.flatMap(supplier => {
    const partner = partnerForSupplier(supplier);
    if (!partner) return [];
    const marque = supplier === 'novitec' && novitecMake(make);
    const categories = brand.supplierCategories.get(supplier);
    const range = upgradeRange.filter(([slug]) => categories?.has(slug)).slice(0, 3).map(([slug, name]) =>
      slug === 'performance-and-exhausts' && (supplier === 'gintani' || supplier === 'valvetronic') ? 'exhaust upgrades' : name);
    const models = brand.models.filter(model => (model.variants ?? [model]).some(version => version.brands.some(brand => brand.slug === supplier)));
    const modelNames = list.format(models.slice(0, 2).map(model => model.name));
    const vehicles = models.length > 2 ? `${brand.name} models including the ${modelNames}`
      : models.length ? `the ${brand.name} ${modelNames}` : `${brand.name} models`;
    const parts = list.format(range) || 'parts and upgrades';
    const description = supplier === 'novitec' && make === 'ferrari'
      ? 'NOVITEC develops carbon fibre aero, forged wheels, exhaust systems and suspension upgrades for Ferrari. Explore model-specific parts for the 12Cilindri, 296 and Purosangue.'
      : `${parts.charAt(0).toUpperCase()}${parts.slice(1)} for ${vehicles}.`;
    const photo = partnerCardImages[partner.slug];
    return [{ name: partner.name, artwork: partner.slug, image: photo?.image ?? partner.image, href: `/upgrades/${partner.slug}${marque ? `/${make}` : ''}`, description }];
  });
  const [firstModel] = brand.models;
  const singleCategory = brand.upgrades.length === 1;
  const singlePartner = brand.models.length === 1 && brand.suppliers.size === 1 ? partners[0] : undefined;

  return <article className={styles.page}>
    <header className={`${styles.intro} ${landing.intro}`}>
      <div>
        <Link className={styles.back} href="/brands"><ArrowLeft size={14} aria-hidden="true" /> All car brands</Link>
        <h1>{brand.name} Performance Parts</h1>
        <p>Explore {brand.name} upgrades in Dubai for {brand.models.length === 1 ? `the ${examples}` : `models including ${examples}`}.</p>
        <div className={landing.actions}>
          <Link className={`shop-button ${landing.shopAction}`} href={shopHref} aria-label={`Shop ${brand.name} parts`}>
            <ActionLabel>{`SHOP ${brand.name.toUpperCase()}`}</ActionLabel><ActionArrow size={16} />
          </Link>
          <Link className={`action-secondary ${landing.contactAction}`} href={contactHref}>
            <ActionLabel>CONTACT US</ActionLabel><ActionArrow size={14} />
          </Link>
        </div>
      </div>
      <div className={landing.heroMedia}>
        <ManufacturerLogo make={brand.key} name={brand.name} preferEmblem />
      </div>
    </header>
    {brand.upgrades.length > 0 && <section className={`${styles.browse} ${landing.section}`}>
      {!singleCategory && <h2>Explore {brand.name} upgrades</h2>}
      <div className={singleCategory ? undefined : `${landing.accordion} ${landing.upgradeAccordion}`}>
        {brand.upgrades.map(({ name, slug, cover, compatibleModels }, index) => {
          const custom = make === 'ferrari' ? ferrariCategoryContent[slug] : undefined;
          const artworkAlt = brandCategoryArtwork[make]?.[slug];
          const artwork = custom?.artwork.map(file => ({ src: `/images/ferrari-upgrade-categories/${file}.webp`, alt: '' }))
            ?? (artworkAlt ? [{ src: `/images/brand-upgrade-categories/${make}/${slug}.webp`, alt: artworkAlt }] : []);
          const models = list.format(compatibleModels.slice(0, 3).map(model => model.name));
          const description = custom?.description ?? `Browse ${name.toLowerCase()} for the ${brand.name} ${models}${compatibleModels.length > 3 ? ' and other models' : ''}. ${categoryFitmentNotes[slug] ?? 'Check fitment for your exact version.'}`;
          const shopModel = singleCategory && brand.models.length === 1 ? firstModel : undefined;
          const content = (
            <div className={landing.accordionContent} key={slug}>
              <div className={landing.accordionCopy}>
                {singleCategory && <h2>{brand.name} {name}</h2>}
                <p>{description}</p>
                <Link className={`action-secondary ${landing.browseUpgrade}`} href={shopModel ? vehicleChoiceHref(brand.key, shopModel, slug) : vehicleStepHref(brand.key, undefined, undefined, slug)} prefetch={false}>
                  <ActionLabel>{shopModel ? `SHOP ${shopModel.name.toUpperCase()} PARTS` : 'CHOOSE YOUR MODEL'}</ActionLabel><ActionArrow size={15} />
                </Link>
              </div>
              <div className={landing.accordionMedia}>
                {artwork.length ? artwork.map(({ src, alt }) => <div className={`${landing.productMedia} ${landing.cutout}`} key={src}>
                  <Image src={src} alt={alt} fill sizes={artwork.length > 1 ? '(max-width: 700px) 48vw, 340px' : '(max-width: 700px) 88vw, 400px'} />
                </div>) : <div className={landing.productMedia}>
                  {cover.featuredImage ? <Image src={cover.featuredImage.url} alt="" fill sizes="(max-width: 700px) 88vw, 400px" /> : <ProductImagePlaceholder vendor={cover.vendor} />}
                </div>}
              </div>
            </div>
          );
          if (singleCategory) return content;
          return <details name="brand-upgrade-categories" key={slug} open={index === 0}>
            <summary><span className={landing.categoryLabel}>{name}</span><ChevronDown size={20} aria-hidden="true" /></summary>
            <div className={landing.accordionReveal}>{content}</div>
          </details>;
        })}
      </div>
    </section>}
    {singlePartner ? <section id="models" className={`${styles.browse} ${landing.section}`} aria-labelledby="upgrade-brands">
      <div className={landing.singleProgramme}>
        <div>
          <h2 id="upgrade-brands">{brand.name} {firstModel.name} Upgrades</h2>
          <p className={landing.upgradeBrandDescription}>{singlePartner.description}</p>
        </div>
        <div className={landing.singleProgrammeActions}>
          <Link className={landing.singleProgrammeLogo} href={singlePartner.href} aria-label={`Explore ${singlePartner.name}`} prefetch={false}>
            <MenuLogo item={singlePartner} reveal />
            <ActionArrow size={14} strokeWidth={2.75} />
          </Link>
          {!singleCategory && <Link className={`action-secondary ${landing.browseUpgrade}`} href={vehicleChoiceHref(brand.key, firstModel)} prefetch={false}>
            <ActionLabel>{`SHOP ${firstModel.name.toUpperCase()} PARTS`}</ActionLabel><ActionArrow size={15} />
          </Link>}
        </div>
      </div>
    </section> : <>
      <section id="models" className={`${styles.browse} ${landing.section}`}>
        <h2>Choose your {brand.name} model</h2>
        <ul className={`${styles.modelGrid} ${landing.links} ${illustratedModels ? landing.illustratedModels : ''}`}>
          {modelLinks}
        </ul>
        <Link className="action-secondary" href={shopHref}>Shop {brand.name} parts <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </section>
      {partners.length > 0 && <section className={`${styles.browse} ${landing.section}`}>
        <h2 id="upgrade-brands">{brand.name} Upgrade Brands</h2>
        <nav className={landing.upgradeBrandGrid} aria-labelledby="upgrade-brands">
          {partners.map(partner => <Link key={partner.href} href={partner.href} className={landing.upgradeBrandCard} aria-label={`${partner.name}. ${partner.description}`} prefetch={false}>
            <span className={`${upgradeDirectory.card} ${landing.upgradeBrandPhoto}`} data-brand={partner.artwork}>
              <Image className={upgradeDirectory.photo} src={partner.image} alt="" fill sizes="(max-width: 999px) 50vw, 25vw" loading="lazy" />
              <span className={landing.upgradeBrandMark}>
                <MenuLogo item={partner} reveal />
                <ActionArrow size={14} strokeWidth={2.75} />
              </span>
            </span>
            <span className={landing.upgradeBrandDescription}>{partner.description}</span>
          </Link>)}
        </nav>
      </section>}
    </>}
    <section className={`${styles.browse} ${landing.section} ${landing.faq}`} aria-labelledby="brand-faq">
      <div className={landing.faqIntro}>
        <h2 id="brand-faq">Frequently <span>Asked Questions</span></h2>
        <p>
          Find answers about choosing parts, checking fitment and ordering upgrades for your {brand.name}. Can’t find your answer?{' '}
          <Link href={contactHref}>Speak to a specialist <span aria-hidden="true">→</span></Link>
        </p>
      </div>
      <div className={landing.accordion}>
        {[
          {
            question: `How do I find upgrades for my ${brand.name}?`,
            answer: <>Start by <Link href={shopHref}>choosing your model in the shop</Link>. You can also open a category above and use Choose Your Model to see which models have matching parts.</>,
          },
          {
            question: 'Can I combine parts from different upgrade brands?',
            answer: 'It depends on the parts and your existing setup. For example, a rear diffuser and exhaust tips need to clear each other. We can review the part numbers together before you order.',
          },
          {
            question: `Can I plan a complete upgrade package for my ${brand.name}?`,
            answer: 'Yes. Tell us whether you’re looking for a change in sound, stance or bodywork, and what’s already fitted. We can help you choose parts together and check which supporting components you’ll need.',
          },
          {
            question: 'How do I know if a part is in stock?',
            answer: <>Check the availability on the product page for the configuration you want. <Link href="/shop/in-stock">Browse in-stock parts</Link> for available listings, or ask us for an estimated lead time on special orders.</>,
          },
          {
            question: 'Can you help with installation in the UAE?',
            answer: 'Yes. We can help with installation through trusted UAE partners. Tell us what you’re fitting and where you’re based so we can discuss the options.',
          },
        ].map(({ question, answer }) => <details key={question} name="brand-faq">
          <summary>{question} <span className={landing.faqToggle} aria-hidden="true" /></summary>
          <div className={landing.accordionReveal}><p className={landing.faqAnswer}>{answer}</p></div>
        </details>)}
      </div>
    </section>
    <section className={landing.section} aria-labelledby="fitment-title">
      <div className={landing.fitmentPanel}>
        <div className={landing.fitmentBackdrop} aria-hidden="true">
          <Image src="/images/techart-range/carbon.webp" alt="" fill sizes="100vw" />
        </div>
        <div className={landing.fitmentIntro}>
          <h2 id="fitment-title">Will it fit your {brand.name}?</h2>
          <p>Send us your vehicle details and the parts you’re considering. Our Dubai team will help confirm compatibility before you order.</p>
          <div className={landing.actions}>
            <Link className={`shop-button ${landing.shopAction}`} href={contactHref}>
              <ActionLabel>ASK ABOUT FITMENT</ActionLabel><ActionArrow size={16} />
            </Link>
          </div>
        </div>
        <ul className={landing.fitmentList}>
          <li>
            <CarFront size={21} aria-hidden="true" />
            <div>
              <h3>Your vehicle</h3>
              <p>Include the model, year and exact version. {fitmentNotes[make] ?? 'Mention any factory options that affect the parts you’re considering.'}</p>
            </div>
          </li>
          <li>
            <ListChecks size={21} aria-hidden="true" />
            <div>
              <h3>The parts you’re considering</h3>
              <p>Share the product links or part numbers, along with any related modifications already fitted to your car.</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  </article>;
}
