import { withSharing } from '@/lib/share-metadata';
import { NovitecParts } from '../../catalogue';
import type { Metadata } from 'next';
import Image from 'next/image';
import { IntentLink } from '@/components/intent-link';
import { RelatedArticles } from '@/app/vehicles/[make]/related-articles';
import { ChevronRight } from '@/components/icons';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
import { FerrariFaq } from '../faq';
import { FerrariOverviewGuide, ferrariIntro } from '../guide';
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
  title: 'NOVITEC Ferrari 12Cilindri Parts | UAE & GCC',
  description: ferrariIntro('12cilindri'),
  alternates: { canonical: supplierVehicleHref('novitec', 'ferrari', '12cilindri') },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
});

const articles = ['novitec-ferrari-12cilindri', 'novitec-ferrari-12cilindri-spider']
  .flatMap(slug => newsArticles.filter(article => article.slug === slug));

export default async function Novitec12CilindriOverview() {
  const catalog = (await getCatalog()).filter(product => supplierOf(product) === 'novitec');
  const versions = ['coupe', 'spider'].map(body => ({ body, parts: ferrariParts(catalog, '12cilindri', body) }))
    .filter(version => version.parts.length);
  const parts = [...new Map(versions.flatMap(v => v.parts).map(part => [part.id, part])).values()];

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
        <p>{ferrariIntro('12cilindri')}</p>
      </div>
    </header>
    <NovitecParts products={parts} marque="Ferrari" model="12cilindri" name="12Cilindri" />
    <AllocationBanner compact view="rear" />
    <RelatedArticles articles={articles} makeName="Ferrari" />
    <FerrariOverviewGuide model="12cilindri" name="12Cilindri" bodies={versions.map(v => v.body)} />
    <FerrariFaq model="12cilindri" name="12Cilindri" parts={parts} />
  </article>;
}
