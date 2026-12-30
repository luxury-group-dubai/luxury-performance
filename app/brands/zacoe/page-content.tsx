import Image from 'next/image';
import { Suspense, type ReactNode } from 'react';
import { CatalogueHero } from '../multi-make/catalogue';
import Link from 'next/link';
import { ZacoeFaq } from './faq';
import type { Partner } from '@/lib/partners';
import { ZacoeRange } from './catalogue';
import { getZacoeProducts } from '@/lib/shop/zacoe-draft-preview';
import { zacoeNavigation, zacoeScope } from '@/lib/shop/zacoe-catalogue';
import { zacoeBrandPath, zacoeMakes, zacoeModels } from '@/lib/shop/zacoe-range';
import { ZacoeVehicleCards } from './vehicle-cards';
import { ProductListing } from '@/app/shop/product-listing';
import { PartsSkeleton } from '../catalogue-skeletons';
import picker from '@/app/shop/vehicle-filter-select.module.css';
import shop from '@/app/preview/novitec-shop/preview.module.css';
import landing from '@/app/vehicles/[make]/brand.module.css';
import shared from '../novitec/catalogue.module.css';
import partner from '../partners.module.css';
import s from '../multi-make/catalogue.module.css';
import gallery from './catalogue.module.css';

type RangeProps = { make?: string; modelTag?: string; modelName?: string; makeName?: string; beforeProducts?: ReactNode };

export function ZacoeRangeSection(props: RangeProps) {
  const labels = [props.makeName, props.modelName].filter((label): label is string => !!label);
  const programme = ['ZACOE', ...labels].join(' ');
  const fields = props.modelTag && props.beforeProducts ? ['Make', 'Model', 'Programme'] : ['Make', 'Model'];
  // Vehicle links and kit photos are static. Show them as soon as the hero arrives.
  const loading = <>
    <div className={picker.sticky} aria-hidden="true">
      <div className={picker.bar}>
        <div className={picker.fields}>
          {fields.map((label, index) => <div key={label} className={picker.field}>
            <span>{label}</span>
            <div className={picker.trigger}><span>{labels[index] ?? <i className={shared.loadingValue} />}</span></div>
          </div>)}
        </div>
        <div className={picker.mobileTools}><div className={picker.summary}>{labels.join(' ') || 'Find your vehicle'}</div></div>
      </div>
    </div>
    {props.beforeProducts}
    <div>
      {props.beforeProducts ? <div className={picker.revealTools} aria-hidden="true" /> :
        <div className={picker.productTools + ' ' + shared.loadingTools} aria-hidden="true">
          <i /><span style={{ gridColumn: 3 }}><i /><i /></span>
        </div>}
      <PartsSkeleton programme={programme} fullWidth vehicleLabels={labels} />
    </div>
  </>;
  return <div className={shop.page + ' ' + shared.catalogue} data-catalogue-brand="zacoe" data-vehicle-finder>
    <Suspense fallback={loading}>
      <ZacoeLiveRange {...props} programme={programme} />
    </Suspense>
  </div>;
}

async function ZacoeLiveRange({ make, modelTag, programme, beforeProducts }: RangeProps & { programme: string }) {
  const products = await getZacoeProducts();
  const { cards, fitments, availability } = zacoeScope(products, make, modelTag);
  // Unpublished products stay private in production; scoped programme cards still support enquiries.
  if (!cards.length) return <ZacoeRange makeScope={make} modelScope={modelTag} beforeProducts={beforeProducts} />;
  const navigation = zacoeNavigation(products, make, modelTag);
  const hasProgrammes = navigation.models.some(model =>
    model.make === make && model.slug === navigation.model && model.versions.length > 1);
  return <ProductListing brand={modelTag ? "version" : make ? "marque" : "makes"} stickyFinder navigation={navigation} beforeProducts={beforeProducts}
      products={cards} fitments={hasProgrammes ? fitments : undefined} availability={availability}
      programme={programme} />;
}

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
      <ZacoeRangeSection beforeProducts={<ZacoeVehicleCards makes={zacoeMakes} models={zacoeModels} />} />
    </article>
    <div className={partner.page + ' ' + landing.page + ' ' + s.editorial} data-partner="zacoe">
      <section className={shared.guide} aria-labelledby="zacoe-guide">
        <div>
          <h2 id="zacoe-guide">ZACOE in the UAE &amp; GCC</h2>
          <p>ZACOE designs its body kits in Taipei, Taiwan. The choice starts with how much of the original car you want to keep. The <Link href={zacoeBrandPath('ferrari', '296-gtb')}>Ferrari 296 GTB</Link> and <Link href={zacoeBrandPath('ferrari', 'sf90')}>SF90 Stradale</Link> soft kits add carbon fibre details while keeping the factory body width.</p>
          <p>For a wider stance, explore the <Link href={zacoeBrandPath('lamborghini', 'revuelto')}>Lamborghini Revuelto</Link>, <Link href={zacoeBrandPath('bmw', 'm2-g87')}>BMW M2 G87 Meister</Link> and <Link href={zacoeBrandPath('mclaren', '720s')}>McLaren 720S Galaxy</Link> widebody kits. The <Link href={zacoeBrandPath('lamborghini', 'temerario')}>Lamborghini Temerario</Link> is available in both styles, so you can compare the arches, aero parts and prices on the same car.</p>
          <p>Send our Dubai team your model year, wheel sizes and delivery city. We’ll check panel fitment, wheel clearance and any bodywork needed, then quote for the parts, fitting in Dubai or shipping across the GCC.</p>
        </div>
        <div className={gallery.guideGallery} aria-label="ZACOE official hero gallery">
          {heroPhotos.map(photo => <Image key={photo.file} src={`/images/partners/zacoe/${photo.file}`} alt={photo.alt} width={1600} height={900} sizes="(max-width: 700px) 46vw, 23vw" quality={90} />)}
        </div>
      </section>
      <Suspense fallback={null}><ZacoeFaq /></Suspense>
    </div>
  </>;
}
