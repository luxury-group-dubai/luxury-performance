import Image from 'next/image';
import { Suspense, type ReactNode } from 'react';
import { CatalogueHero } from '../multi-make/catalogue';
import { UpgradeQuoteCard } from '@/components/partners/upgrade-quote-card';
import type { Partner } from '@/lib/partners';
import { ZacoeRange } from './catalogue';
import { getZacoeProducts } from '@/lib/shop/zacoe-draft-preview';
import { zacoeScope } from '@/lib/shop/zacoe-catalogue';
import { zacoeMakes, zacoeModels } from '@/lib/shop/zacoe-range';
import { ZacoeVehicleCards } from './vehicle-cards';
import { ProductListing } from '@/app/shop/product-listing';
import shop from '@/app/preview/novitec-shop/preview.module.css';

export async function ZacoeLiveRange({ make, modelTag, modelName, makeName, beforeProducts }: { make?: string; modelTag?: string; modelName?: string; makeName?: string; beforeProducts?: ReactNode } = {}) {
  const { cards, fitments, availability } = zacoeScope(await getZacoeProducts(), make, modelTag);
  // Unpublished products stay private in production; scoped programme cards still support enquiries.
  if (!cards.length) return <ZacoeRange makeScope={make} modelScope={modelTag} beforeProducts={beforeProducts} />;
  const scoped = !!modelTag;
  return <div className={shop.page + ' ' + shared.catalogue}
    data-catalogue-brand="zacoe" data-vehicle-finder={!scoped || undefined}>
    <ProductListing brand={scoped ? "version" : "makes"} stickyFinder={!scoped} beforeProducts={beforeProducts}
      products={cards} fitments={fitments} availability={availability}
      programme={['ZACOE', makeName, modelName].filter(Boolean).join(' ')} featuredMakes={['lamborghini','ferrari','bmw','mclaren']} />
  </div>;
}
import landing from '@/app/vehicles/[make]/brand.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import s from '../multi-make/catalogue.module.css';
import gallery from './catalogue.module.css';

const heroPhotos = [
  { file: 'official-temerario-hero.webp', alt: 'ZACOE Lamborghini Temerario widebody' },
  { file: 'official-temerario-softkit-hero.webp', alt: 'ZACOE Lamborghini Temerario on track' },
  { file: 'official-revuelto-hero.webp', alt: 'ZACOE Lamborghini Revuelto widebody' },
  { file: 'official-bmw-g87-hero.webp', alt: 'ZACOE BMW M2 G87' },
];

export function ZacoeCatalogue({ brand }: { brand: Partner }) {
  return <>
    <article id="top" className={landing.page}>
      <CatalogueHero slug="zacoe" image={brand.image} alt={brand.imageAlt}
        heading={brand.seo?.heading ?? brand.name} name={brand.name} intro={brand.intro}>{null}</CatalogueHero>
      <Suspense fallback={<div aria-busy="true" style={{ minHeight: '360px', background: 'var(--paper)' }} />}>
        <ZacoeLiveRange beforeProducts={<ZacoeVehicleCards makes={zacoeMakes} models={zacoeModels} />} />
      </Suspense>
    </article>
    <div className={partner.page + ' ' + landing.page + ' ' + s.editorial} data-partner="zacoe">
      <section className={shared.guide} aria-labelledby="zacoe-guide">
        <div>
          <h2 id="zacoe-guide">ZACOE in the UAE &amp; GCC</h2>
          <p>ZACOE’s vehicle-specific carbon fibre programmes range from soft kits that retain the original body width to widebody conversions with revised fenders and sculpted aerodynamic components.</p>
          <p>Explore the Lamborghini Revuelto and Temerario, Ferrari SF90 Stradale and 296 GTB, BMW M2 G87 and McLaren 720S. We can help confirm the exact material, component list, fitment and installation requirements for your car.</p>
          <p>For a full build or individual components, speak to our Dubai team to discuss your specification and request a quote.</p>
        </div>
        <div className={gallery.guideGallery} aria-label="ZACOE official hero gallery">
          {heroPhotos.map(photo => <Image key={photo.file} src={`/images/partners/zacoe/${photo.file}`} alt={photo.alt} width={1600} height={900} sizes="(max-width: 700px) 46vw, 23vw" quality={90} />)}
        </div>
      </section>
      <UpgradeQuoteCard brandName="ZACOE" heading="Plan your ZACOE build" shopHref="#parts" />
    </div>
  </>;
}
