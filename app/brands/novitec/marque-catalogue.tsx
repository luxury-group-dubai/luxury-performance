import { Suspense } from 'react';
import { PartsSkeleton } from '../catalogue-skeletons';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { VehicleFinder } from '@/app/preview/finder/vehicle-form';
import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { ModelFinder } from '@/app/vehicles/[make]/model-finder';
import { ArrowDown, ArrowUpRight, ChevronRight } from '@/components/icons';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
import { FaqSection } from '@/components/partners/partner-faq';
import { UpgradeNews } from '@/components/partners/upgrade-news';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { rollsRoyceModelOrder } from '@/lib/shop/novitec-rolls-royce-range';
import { mclarenModelOrder } from '@/lib/shop/novitec-mclaren-range';
import { lamborghiniModelOrder } from '@/lib/shop/novitec-lamborghini-range';
import { novitecMarqueContent } from '@/lib/novitec-marques';
import { novitecProductsForMake } from '@/lib/shop/novitec-models';
import { productHref, supplierVehicleHref } from '@/lib/shop/routes';
import { supplierOf } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';
import { NovitecParts } from './catalogue';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import shortcuts from '@/app/shop/category-shortcuts.module.css';
import s from './catalogue.module.css';

const lamborghiniQuestions = [
  {
    question: 'Which Huracán EVO do I have?',
    answer: <>In the <Link href="/brands/novitec/lamborghini/huracan/evo">EVO catalogue</Link>, select Coupé or Spyder, then choose rear-wheel drive (RWD) or all-wheel drive (AWD).</>,
  },
  {
    question: 'Do the Urus and Urus SE use the same NOVITEC parts?',
    answer: <>Some products cover more than one version. Open the <Link href="/brands/novitec/lamborghini/urus/se">Urus SE catalogue</Link> to check the listed applications and part numbers.</>,
  },
  {
    question: 'Can I order individual NOVITEC parts for my Lamborghini?',
    answer: 'Yes. Send us your model year and the part numbers you like so we can check what fits with your existing upgrades.',
  },
];

const ferrariQuestions = [
  {
    question: 'How do I find NOVITEC parts for my Ferrari?',
    answer: <>Choose your Ferrari in <a href="#models">Shop by model</a>. If there are several versions, select yours to see compatible parts with NOVITEC already selected.</>,
  },
  {
    question: 'Do the 12Cilindri Coupé and Spider use the same parts?',
    answer: <>Some components fit both versions. Compare the <Link href={supplierVehicleHref('novitec', 'ferrari', '12cilindri', 'coupe')}>Coupé</Link> and <Link href={supplierVehicleHref('novitec', 'ferrari', '12cilindri', 'spider')}>Spider</Link> listings and check the fitment notes for the exact part number.</>,
  },
  {
    question: 'Can I order individual parts for a Ferrari build?',
    answer: 'Yes. You can order individual parts or ask us to check a package. For a wider body kit, for example, we can check the wheel specification and any matching bodywork before you order.',
  },
];

const mclarenQuestions = [
  {
    question: 'Which NOVITEC air intakes fit my McLaren 750S?',
    answer: <>The <Link href="/brands/novitec/mclaren/750s/coupe">750S Coupé</Link> takes the ten-piece set (C6 750 64). The <Link href="/brands/novitec/mclaren/750s/spider">750S Spider</Link> uses the six-piece set (C6 750 84).</>,
  },
  {
    question: 'Can I buy wheels without tyres?',
    answer: 'Yes, where NOVITEC lists individual wheels. Check the front and rear sizes before choosing a finish, or ask us to quote a complete wheel and tyre set.',
  },
  {
    question: 'Will a 720S part fit my 765LT?',
    answer: <>Check the reference against the <Link href="/brands/novitec/mclaren/765lt">765LT catalogue</Link>. Some parts are shared, but the bodywork and exhaust layouts differ.</>,
  },
];

const rollsRoyceQuestions = [
  {
    question: 'What is SPOFEC?',
    answer: 'SPOFEC is NOVITEC’s division for Rolls-Royce. Its range includes wheels, suspension, exhausts and bodywork. The available parts depend on the model and series.',
  },
  {
    question: 'Which OVERDOSE kit fits my Cullinan?',
    answer: <>The <Link href="/brands/novitec/rolls-royce/cullinan/series-i">Series I catalogue</Link> includes OVERDOSE and OVERDOSE S. For a <Link href="/brands/novitec/rolls-royce/cullinan/series-ii">Series II</Link>, look for OVERDOSE S2.</>,
  },
  {
    question: 'Is Ghost Series II the same as Ghost II?',
    answer: <>Ghost Series II is the updated first generation. Ghost II is the second generation, which also has a Series II update. Choose your version in the <Link href="/brands/novitec/rolls-royce/ghost">Ghost catalogue</Link>.</>,
  },
];

const marques = {
  ferrari: { name: 'Ferrari', questions: ferrariQuestions, order: undefined,
    image: '/images/nlargo/hero-front-quarter-red.webp', alt: 'NOVITEC Ferrari 12Cilindri N-LARGO' },
  lamborghini: { name: 'Lamborghini', questions: lamborghiniQuestions, order: lamborghiniModelOrder,
    image: '/images/novitec-lamborghini/revuelto-4.webp', alt: 'NOVITEC Lamborghini Revuelto' },
  mclaren: { name: 'McLaren', questions: mclarenQuestions, order: mclarenModelOrder,
    image: '/images/novitec-mclaren/570s-coupe-1.webp', alt: 'NOVITEC McLaren 570S' },
  rolls_royce: { name: 'Rolls-Royce', questions: rollsRoyceQuestions, order: rollsRoyceModelOrder,
    image: '/images/novitec-rolls-royce/cullinan-series-i-1.webp', alt: 'SPOFEC Rolls-Royce Cullinan OVERDOSE S' },
};

const commonQuestions = [
  {
    question: 'Can you help with installation in Dubai?',
    answer: 'Yes. Share the parts you’re considering and any changes already made to your car. Our Dubai team can check fitting requirements and discuss installation through our UAE partners.',
  },
  {
    question: 'How long will a special order take?',
    answer: 'Lead times depend on the part, material and finish. Send the product link or reference number and your delivery city so we can confirm availability and an estimated delivery date.',
  },
];

export function MarqueCatalogue({ catalog, make }: { catalog: CatalogProduct[]; make: keyof typeof marques }) {
  const { name, questions: specific, order, image, alt } = marques[make];
  const slug = make.replaceAll('_', '-');
  const questions = [...specific, ...commonQuestions];
  const range = catalog.filter(product => supplierOf(product) === 'novitec');
  const products = novitecProductsForMake(range, make);
  const choices = buildVehicleChoices(range, 'novitec');
  if (order) {
    choices[make] = order.flatMap(key => (choices[make] ?? []).filter(car => car.slug === key));
  }
  const models = choices[make] ?? [];
  const featured = novitecMarqueContent[slug].featuredParts.filter(part =>
    products.some(product => product.handle === part.handle));

  return <article className={landing.page} data-partner="novitec">
    <header className={landing.hero}>
      <div className={landing.heroVisual}>
        <div className={landing.heroCar}>
          <Image src={image} alt={alt}
            fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 100vw, 62vw" />
        </div>
        <nav aria-label="Breadcrumb" className={landing.trail}>
          <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands/novitec">NOVITEC</IntentLink><ChevronRight size={12} aria-hidden />
          <span aria-current="page">{name}</span>
        </nav>
        <div className={landing.heroCopy + ' ' + s.marqueCopy}>
          <div className={landing.heroIdentity}>
            <div className={landing.badge} data-make={make}>
              <ManufacturerLogo make={make} name={name} preferEmblem emblemSizes="64px" />
            </div>
            <h1>NOVITEC {name}</h1>
          </div>
          {make === 'rolls_royce'
            ? <p>Shop SPOFEC wheels, suspension, exhausts and widebody kits from NOVITEC’s Rolls-Royce range in Dubai.</p>
            : <p>Shop NOVITEC exhausts, carbon fibre parts, forged wheels and suspension for your {name} in Dubai.</p>}
          <a href="#parts">Browse all parts <ArrowDown size={15} aria-hidden /></a>
        </div>
      </div>
      {models.length > 0 && <div className={landing.heroPicker}>
        <VehicleFinder compactMobile models={choices} supplier="novitec" current={{ make, model: '' }} />
      </div>}
    </header>
    <div className={shop.page + ' ' + s.catalogue + ' ' + s.marque}>
      {models.length > 0 && <ModelFinder make={make} name={name} models={models} products={products} supplier="novitec" />}
      <h2 className={shortcuts.products}>NOVITEC {name} parts</h2>
      <Suspense fallback={<PartsSkeleton />}>
        <NovitecParts products={products} marque={name} />
      </Suspense>
    </div>
    {make === 'ferrari' && <AllocationBanner compact />}
    <UpgradeNews partner={{ slug: 'novitec', name: 'NOVITEC' }} marque={name} />
    <section className={s.guide} id="discover" aria-labelledby="marque-guide-title">
      <div>
        <h2 id="marque-guide-title">NOVITEC {name} in Dubai</h2>
        {make === 'ferrari' ? <p>On a 12Cilindri, even the front camera can affect which carbon fibre spoiler fits. For a <Link href={supplierVehicleHref('novitec', 'ferrari', 'purosangue')}>Purosangue ESTESO</Link> build, the wider arches also change how you choose wheels.</p>
          : make === 'mclaren' ? <p>On the <Link href="/brands/novitec/mclaren/750s">750S</Link>, even the number of pieces in a side intake kit changes with the roof. On the <Link href="/brands/novitec/mclaren/artura">Artura</Link>, check the rear deck before choosing a wing.</p>
           : make === 'rolls_royce' ? <p>For the <Link href="/brands/novitec/rolls-royce/cullinan">Cullinan</Link>, start with the series before comparing OVERDOSE kits. On a <Link href="/brands/novitec/rolls-royce/ghost">Ghost</Link>, the wheelbase also determines which side panels fit.</p>
          : <p>For a <Link href="/brands/novitec/lamborghini/huracan/evo">Huracán EVO</Link>, start with the drivetrain and roof type. For the <Link href="/brands/novitec/lamborghini/urus">Urus</Link>, select the original model, S, Performante or SE before comparing bodywork.</p>}
        <p>Our Dubai team can check the part numbers against your {name}’s model year, body style and factory options before you order.</p>
        <Link href={'/vehicles/' + slug}>All {name} upgrades <ArrowUpRight size={16} aria-hidden /></Link>
      </div>
      {featured.length > 0 && <nav className={s.featuredLinks} aria-label={'Featured NOVITEC ' + name + ' parts'}>
        {featured.map(part => <Link key={part.handle} href={productHref(part.handle)}>{part.label}<ArrowUpRight size={17} aria-hidden /></Link>)}
      </nav>}
    </section>
    <FaqSection entries={questions} group={'novitec-' + make + '-faq'} headingId="partner-faq-title"
      enquirySubject={'NOVITEC ' + name} quoteHref="#parts" />
  </article>;
}
