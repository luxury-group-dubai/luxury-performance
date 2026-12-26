import type { Metadata } from 'next';
import Image from 'next/image';
import { IntentLink } from '@/components/intent-link';
import { FeaturedUpgrades } from '@/app/vehicles/[make]/featured-upgrades';
import { RelatedArticles } from '@/app/vehicles/[make]/related-articles';
import { VersionCards } from '@/app/vehicles/[make]/version-cards';
import { ChevronRight } from '@/components/icons';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
import { FaqSection } from '@/components/partners/partner-faq';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { newsArticles } from '@/lib/news';
import { novitecShopProfile } from '@/lib/shop/novitec-models';
import { supplierVehicleHref } from '@/lib/shop/routes';
import { getCatalog } from '@/lib/shop/storefront';
import { supplierOf } from '@/lib/shop/taxonomy';
import { ferrariParts } from '@/lib/shop/vehicle-parts';
import landing from '@/app/vehicles/[make]/brand.module.css';
import model from '@/app/vehicles/[make]/[...vehicle]/twelve-cilindri.module.css';
import s from './overview.module.css';

export const metadata: Metadata = {
  title: 'NOVITEC Ferrari 12Cilindri Parts & Upgrades in Dubai',
  description: 'Compare NOVITEC exhausts, forged wheels, suspension and carbon fibre parts for the Ferrari 12Cilindri Coupé and Spider in Dubai. Explore the N-LARGO build.',
  alternates: { canonical: supplierVehicleHref('novitec', 'ferrari', '12cilindri') },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
};

const articles = ['novitec-ferrari-12cilindri', 'novitec-ferrari-12cilindri-spider']
  .flatMap(slug => newsArticles.filter(article => article.slug === slug));

const questions = [
  {
    question: 'Which NOVITEC parts fit both versions of the 12Cilindri?',
    answer: 'The sport springs and several exhaust systems fit both cars. Bodywork can differ. For example, NOVITEC lists the F6 012 25 carbon rear spoiler for the Coupé only. Select your version above to check the full range.',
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

const preferred = [
  'novitec-ferrari-12cilindri-f1-012-70',
  'novitec-ferrari-12cilindri-f4-012-70',
  'novitec-diffuser-original-look-carbon-12cilindri',
  'novitec-ferrari-12cilindri-f5-012-31',
];

export default async function Novitec12CilindriOverview() {
  const catalog = (await getCatalog()).filter(product => supplierOf(product) === 'novitec');
  const versions = ['coupe', 'spider'].map(body => {
    const profile = novitecShopProfile('12cilindri', body);
    const name = body === 'coupe' ? '12Cilindri Coupé' : '12Cilindri Spider';
    const parts = ferrariParts(catalog, '12cilindri', body);
    return {
      parts,
      option: { name, label: name, profile: profile?.src, count: parts.length,
        href: supplierVehicleHref('novitec', 'ferrari', '12cilindri', body) },
    };
  });

  // No body style has been chosen yet. Only feature parts listed for both cars.
  const spiderIds = new Set(versions[1].parts.map(part => part.id));
  const shared = versions[0].parts.filter(part => spiderIds.has(part.id));
  const featured = preferred.flatMap(handle => shared.filter(part => part.handle === handle))
    .concat(shared.filter(part => !preferred.includes(part.handle)));

  return <article className={landing.page}>
    <header className={landing.heroVisual + ' ' + s.hero}>
      <div className={landing.heroCar}>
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
    <div className={landing.shopping}>
      <section className={model.versions} id="models" aria-labelledby="model-heading">
        <div>
          <h2 id="model-heading">Choose your version</h2>
          <p>Select your 12Cilindri to see the full NOVITEC parts list and photos of the finished car.</p>
        </div>
        <VersionCards make="ferrari" makeName="Ferrari" model="12cilindri" versions={versions.map(v => v.option)} />
      </section>
      <FeaturedUpgrades products={featured} make="ferrari" name="Ferrari" model="12Cilindri" />
    </div>
    <AllocationBanner compact view="rear" />
    <RelatedArticles articles={articles} makeName="Ferrari" />
    <FaqSection entries={questions} group="novitec-12cilindri-faq" headingId="brand-faq"
      quoteHref="#models" enquirySubject="NOVITEC Ferrari 12Cilindri" />
  </article>;
}
