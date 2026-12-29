import multi from '../multi-make/catalogue.module.css';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { ModelFinder } from '@/app/vehicles/[make]/model-finder';
import { ArrowUpRight, ChevronRight } from '@/components/icons';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
import { Suspense } from 'react';
import { MarqueFaq } from './marque-faq';
import { UpgradeNews } from '@/components/partners/upgrade-news';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { rollsRoyceModelOrder } from '@/lib/shop/novitec-rolls-royce-range';
import { mclarenModelOrder } from '@/lib/shop/novitec-mclaren-range';
import { lamborghiniModelOrder } from '@/lib/shop/novitec-lamborghini-range';
import { novitecMarqueContent } from '@/lib/novitec-marques';
import { novitecProductsForMake } from '@/lib/shop/novitec-models';
import { supplierOf } from '@/lib/shop/taxonomy';
import { getCatalog } from '@/lib/shop/storefront';
import { NovitecLoading, NovitecParts } from './catalogue';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import s from './catalogue.module.css';

const marques = {
  ferrari: { name: 'Ferrari', order: undefined,
    guideImage: '/images/novitec-ferrari/purosangue-3.webp', guideAlt: 'Red NOVITEC Ferrari Purosangue from the front quarter',
    image: '/images/nlargo/hero-front-quarter-red.webp', alt: 'NOVITEC Ferrari 12Cilindri N-LARGO' },
  lamborghini: { name: 'Lamborghini', order: lamborghiniModelOrder,
    guideImage: '/images/novitec-lamborghini/urus-se-1.webp', guideAlt: 'Front and rear views of the NOVITEC Lamborghini Urus SE',
    image: '/images/novitec-lamborghini/revuelto-4.webp', alt: 'NOVITEC Lamborghini Revuelto' },
  mclaren: { name: 'McLaren', order: mclarenModelOrder,
    guideImage: '/images/novitec-mclaren/750s-coupe-4.webp', guideAlt: 'NOVITEC McLaren 750S Coupé viewed from above',
    image: '/images/novitec-mclaren/570s-coupe-1.webp', alt: 'NOVITEC McLaren 570S' },
  rolls_royce: { name: 'Rolls-Royce', order: rollsRoyceModelOrder,
    guideImage: '/images/novitec-rolls-royce/spectre-7.webp', guideAlt: 'SPOFEC Rolls-Royce Spectre from the front quarter',
    image: '/images/novitec-rolls-royce/cullinan-series-i-1.webp', alt: 'SPOFEC Rolls-Royce Cullinan OVERDOSE S' },
};

type MarqueProps = { make: keyof typeof marques };

export function MarqueCatalogue({ make }: MarqueProps) {
  const { name, image, alt } = marques[make];
  const slug = make.replaceAll('_', '-');
  return <article className={landing.page} data-partner="novitec">
    <header className={landing.hero}>
      <div className={landing.heroVisual + ' ' + multi.finderHero}>
        <div className={landing.heroCar + ' ' + multi.heroPhoto}>
          <Image src={image} alt={alt}
            fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 100vw, 62vw" />
        </div>
        <nav aria-label="Breadcrumb" className={landing.trail}>
          <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
          <IntentLink href="/brands/novitec">NOVITEC</IntentLink><ChevronRight size={12} aria-hidden />
          <span aria-current="page">{name}</span>
        </nav>
        <div className={landing.heroCopy + ' ' + multi.heroCopy + ' ' + s.marqueCopy}>
          <div className={landing.heroIdentity}>
            <div className={landing.badge} data-make={make}>
              <ManufacturerLogo make={make} name={name} preferEmblem emblemSizes="64px" />
            </div>
            <h1>NOVITEC {name}</h1>
          </div>
          <p>{novitecMarqueContent[slug].introduction}</p>
        </div>
      </div>
    </header>
    <Suspense fallback={<NovitecLoading marque={name} />}>
      <MarqueRange make={make} />
    </Suspense>
    <MarqueFaq make={make} name={name} />
  </article>;
}

async function MarqueRange({ make }: MarqueProps) {
  const { name, order, guideImage, guideAlt } = marques[make];
  const catalog = await getCatalog();
  const range = catalog.filter(product => supplierOf(product) === 'novitec');
  const products = novitecProductsForMake(range, make);
  const choices = buildVehicleChoices(range, 'novitec');
  if (order) {
    choices[make] = order.flatMap(key => (choices[make] ?? []).filter(car => car.slug === key));
  }
  const models = choices[make] ?? [];

  return <>
    <NovitecParts products={products} marque={name} />
    <div className={shop.page + ' ' + s.catalogue + ' ' + s.marque + ' ' + s.browse}>
      {models.length > 0 && <ModelFinder make={make} name={name} models={models} products={products} supplier="novitec" />}
    </div>
    {make === 'ferrari' && <AllocationBanner compact />}
    <UpgradeNews partner={{ slug: 'novitec', name: 'NOVITEC' }} marque={name} />
    <section className={s.guide} id="discover" aria-labelledby="marque-guide-title">
      <div>
        <h2 id="marque-guide-title" className={s.marqueTitle}>{make === 'rolls_royce' ? 'SPOFEC' : 'NOVITEC'} {name} <span>in the UAE &amp; GCC</span></h2>
        {guides[make]}
        <p>Our Dubai team can check your {name}’s factory options and existing modifications, arrange local fitting or quote for delivery across the UAE and GCC.</p>
        <Link href="/brands/novitec" className="action-secondary">All NOVITEC parts <ArrowUpRight size={16} aria-hidden /></Link>
      </div>
      <Image className={s.marquePhoto} src={guideImage} alt={guideAlt} width={1280} height={854}
        sizes="(max-width: 700px) 92vw, 46vw" />
    </section>
  </>;
}

const guides = {
  ferrari: <>
    <p>For the <Link href="/brands/novitec/ferrari/12cilindri">Ferrari 12Cilindri</Link>, the first exhaust decision is whether to keep the factory tips. On the <Link href="/brands/novitec/ferrari/sf90">SF90</Link>, compare the valved and RACE systems before adding catalysts or tailpipes.</p>
    <p>Planning a <Link href="/brands/novitec/ferrari/purosangue">Purosangue ESTESO</Link> conversion? Choose the bodywork before ordering forged wheels. The wider arches change where the wheels sit relative to the body.</p>
  </>,
  lamborghini: <>
    <p>Pair a <Link href="/brands/novitec/lamborghini/revuelto">Revuelto</Link> exhaust with your choice of tailpipes, or start with individual carbon fibre pieces for the <Link href="/brands/novitec/lamborghini/huracan">Huracán</Link>. The model pages show which parts fit each version.</p>
    <p>For a <Link href="/brands/novitec/lamborghini/urus">Lamborghini Urus</Link>, choose the original, S, Performante or SE first. NOVITEC offers different ESTESO bodywork and exhaust options across the range.</p>
  </>,
  mclaren: <>
    <p>The roof shape matters when choosing carbon fibre parts for a <Link href="/brands/novitec/mclaren/750s">McLaren 750S</Link>. The Coupé and Spider use different side intake surrounds, even though they share a RACE exhaust.</p>
    <p>Compare <Link href="/brands/novitec/mclaren/720s">720S</Link> and <Link href="/brands/novitec/mclaren/765lt">765LT</Link> parts by reference number. On the <Link href="/brands/novitec/mclaren/artura">Artura</Link>, check the rear deck on your car before choosing a wing.</p>
  </>,
  rolls_royce: <>
    <p>NOVITEC’s SPOFEC range includes OVERDOSE widebody kits for the <Link href="/brands/novitec/rolls-royce/cullinan">Cullinan</Link> and carbon fibre details for the electric <Link href="/brands/novitec/rolls-royce/spectre">Spectre</Link>.</p>
    <p>For the <Link href="/brands/novitec/rolls-royce/ghost">Ghost</Link> and <Link href="/brands/novitec/rolls-royce/phantom">Phantom</Link>, confirm both the series and wheelbase before ordering side panels. If you’re changing the ride height, check the wheel and tyre sizes at the same time.</p>
  </>,
};
