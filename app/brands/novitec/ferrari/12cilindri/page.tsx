import { withSharing } from '@/lib/share-metadata';
import { NovitecParts } from '../../catalogue';
import type { Metadata } from 'next';
import Image from 'next/image';
import { IntentLink } from '@/components/intent-link';
import { RelatedArticles } from '@/app/vehicles/[make]/related-articles';
import { ChevronRight } from '@/components/icons';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
import { FaqSection } from '@/components/partners/partner-faq';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { newsArticles } from '@/lib/news';
import { supplierVehicleHref } from '@/lib/shop/routes';
import { getCatalog } from '@/lib/shop/storefront';
import { supplierOf } from '@/lib/shop/taxonomy';
import { ferrariParts } from '@/lib/shop/vehicle-parts';
import landing from '@/app/vehicles/[make]/brand.module.css';
import s from './overview.module.css';
import multi from '../../../multi-make/catalogue.module.css';

export const metadata: Metadata = withSharing({
  title: 'NOVITEC Ferrari 12Cilindri Parts & Upgrades in Dubai',
  description: 'Compare NOVITEC exhausts, forged wheels, suspension and carbon fibre parts for the Ferrari 12Cilindri Coupé and Spider in Dubai. Explore the N-LARGO build.',
  alternates: { canonical: supplierVehicleHref('novitec', 'ferrari', '12cilindri') },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
});

const articles = ['novitec-ferrari-12cilindri', 'novitec-ferrari-12cilindri-spider']
  .flatMap(slug => newsArticles.filter(article => article.slug === slug));

const questions = [
  {
    question: 'Which NOVITEC parts fit both versions of the 12Cilindri?',
    answer: <>The sport springs and several exhaust systems fit both the <IntentLink href={supplierVehicleHref('novitec', 'ferrari', '12cilindri', 'coupe')}>12Cilindri Coupé</IntentLink> and <IntentLink href={supplierVehicleHref('novitec', 'ferrari', '12cilindri', 'spider')}>12Cilindri Spider</IntentLink>. Bodywork can differ. For example, NOVITEC lists the F6 012 25 carbon rear spoiler for the Coupé only.</>,
  },
  {
    question: 'Can I keep the factory exhaust tips?',
    answer: 'Yes. The F1 012 70 system uses the original Ferrari tips. If you prefer NOVITEC tips, look for the F1 012 11 system and check which tips to order with it.',
  },
  {
    question: 'Does a front camera affect which spoiler I need?',
    answer: 'Yes. The F6 012 21 front lip has an opening for the camera. For a car without a front camera, choose F6 012 31. Our team can check a photo of the front bumper if you’re unsure.',
  },
  {
    question: 'Do I need an N-LARGO conversion to order individual parts?',
    answer: 'No. The Coupé and Spider catalogues cover upgrades for the standard body. The N-LARGO is a separate widebody project with its own wheels and bodywork.',
  },
  {
    question: 'Can you arrange installation in Dubai?',
    answer: 'Yes. Send our Al Quoz team your model year, body style and the parts you have in mind. We’ll check compatibility and confirm fitting options with our UAE installation partners.',
  },
];

export default async function Novitec12CilindriOverview() {
  const catalog = (await getCatalog()).filter(product => supplierOf(product) === 'novitec');
  const versions = ['coupe', 'spider'].flatMap(body => ferrariParts(catalog, '12cilindri', body));
  const parts = [...new Map(versions.map(part => [part.id, part])).values()];

  return <article className={landing.page}>
    <header className={landing.heroVisual + ' ' + s.hero + ' ' + multi.finderSurface}>
      <div className={landing.heroCar + ' ' + s.photo}>
        <Image src="/images/novitec-stories/12cilindri-original-5.jpg"
          alt="Silver NOVITEC Ferrari 12Cilindri Coupé on black forged wheels"
          fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 100vw, 62vw" />
      </div>
      <nav aria-label="Breadcrumb" className={landing.trail}>
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands/novitec">NOVITEC</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands/novitec/ferrari">Ferrari</IntentLink><ChevronRight size={12} aria-hidden />
        <span aria-current="page">12Cilindri</span>
      </nav>
      <div className={landing.heroCopy}>
        <div className={landing.heroIdentity}>
          <div className={landing.badge} data-make="ferrari">
            <ManufacturerLogo make="ferrari" name="Ferrari" preferEmblem emblemSizes="64px" />
          </div>
          <h1>NOVITEC Ferrari<br />12Cilindri</h1>
        </div>
        <p>Explore NOVITEC exhausts, carbon fibre parts, forged wheels and suspension for the 12Cilindri Coupé and Spider in Dubai.</p>
      </div>
    </header>
    <NovitecParts products={parts} marque="Ferrari" model="12cilindri" name="12Cilindri" />
    <AllocationBanner compact view="rear" />
    <RelatedArticles articles={articles} makeName="Ferrari" />
    <FaqSection entries={questions} group="novitec-12cilindri-faq" headingId="brand-faq"
      quoteHref="#parts" enquirySubject="NOVITEC Ferrari 12Cilindri" />
  </article>;
}
