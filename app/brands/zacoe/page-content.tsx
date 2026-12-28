import Image from 'next/image';
import { Suspense } from 'react';
import { CatalogueHero } from '../multi-make/catalogue';
import { UpgradeQuoteCard } from '@/components/partners/upgrade-quote-card';
import type { Partner } from '@/lib/partners';
import { ZacoeRange } from './catalogue';
import { getZacoeProducts } from '@/lib/shop/zacoe-draft-preview';
import { zacoeCatalogue } from '@/lib/shop/zacoe-catalogue';
import { ProductListing } from '@/app/shop/product-listing';
import shop from '@/app/preview/novitec-shop/preview.module.css';

async function LiveRange() {
  const { cards, fitments, availability } = zacoeCatalogue(await getZacoeProducts());
  if (!cards.length) return <ZacoeRange/>;
  return <div id="vehicles" className={shop.page + ' ' + shared.catalogue}
    data-catalogue-brand="zacoe" data-vehicle-finder>
    <ProductListing brand="makes" stickyFinder products={cards} fitments={fitments}
      availability={availability} programme="ZACOE" featuredMakes={['lamborghini','ferrari','bmw','mclaren']} />
  </div>;
}
import landing from '@/app/vehicles/[make]/brand.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import s from '../multi-make/catalogue.module.css';

export function ZacoeCatalogue({ brand }: { brand: Partner }) {
  return <>
    <article id="top" className={landing.page}>
      <CatalogueHero slug="zacoe" image={brand.image} alt={brand.imageAlt}
        heading={brand.seo?.heading ?? brand.name} name={brand.name} intro={brand.intro}>{null}</CatalogueHero>
      <Suspense fallback={<div aria-busy="true" style={{ minHeight: '360px', background: 'var(--paper)' }} />}>
        <LiveRange />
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
        <Image src="/images/partners/zacoe/revuelto-widebody-rear.webp" alt="Rear three-quarter view of a ZACOE Lamborghini Revuelto widebody" width={1384} height={668}
          sizes="(max-width: 700px) 100vw, 46vw" />
      </section>
      <UpgradeQuoteCard brandName="ZACOE" heading="Plan your ZACOE build" shopHref="#parts" />
    </div>
  </>;
}
