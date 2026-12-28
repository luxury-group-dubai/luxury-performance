import { BrandArtwork } from '@/components/brand-artwork';
import { partners } from '@/lib/partners';
import { fiCatalogue } from '@/lib/shop/fi-catalogue';
import { getVehicleCatalog } from '@/lib/shop/fi-drafts';
import { CollectiblesRail } from './collectibles-rail';
import { ShopProductCard } from '@/components/shop/shop-product-card';
import { collectiblesReturnHref, zacoeRailId, zacoeReturnHref } from '@/components/shop/product-navigation';
import { zacoeBrandPath, zacoeKitGallery, zacoeKits } from '@/lib/shop/zacoe-range';
import { productHref } from '@/lib/shop/routes';
import rail from './home-rail.module.css';
import { label, supplierOf } from '@/lib/shop/taxonomy';
import { brandGalleries } from './brand-galleries';
import { cardEmblem } from './vehicle-card-emblem';
import type { ModelPreviewImage } from './novitec-model-preview';
import { VehiclePhotoRail } from './vehicle-photo-rail';
import styles from './brand-vehicles.module.css';

type Brand = keyof typeof brandGalleries;

const brandCovers: Record<Brand, { image: string; alt: string }> = {
  // https://www.instagram.com/p/DQuOvTcDZZF/?img_index=1
  techart: { image: '/images/home/techart-magnum-hq.jpg', alt: 'White and black TECHART MAGNUMs outside TECHART headquarters' },
  // https://www.instagram.com/p/DfadjFpCoNe/?img_index=1
  capristo: { image: '/images/home/capristo-cayenne-turbo.jpg', alt: 'Porsche Cayenne Turbo outside the CAPRISTO workshop' },
  // https://www.instagram.com/p/DX9AnLrxt0I/
  'fi-exhaust': { image: '/images/home/fi-gr-yaris.jpg', alt: 'Toyota GR Yaris with twin exhaust tips in the FI Exhaust workshop' },
  // https://www.instagram.com/p/DVKMaqkkk0s/
  gintani: { image: '/images/home/gintani-carrera-gt.jpg', alt: 'Porsche Carrera GT and its exhaust at the Gintani workshop' },
};

function BrandVehicles({ slug, available }: { slug: Brand; available?: Set<string> }) {
  const brand = partners.find(item => item.slug === slug)!;
  const cardName = slug === 'techart' ? 'Techart' : slug === 'capristo' ? 'Capristo' : brand.name;
  const href = '/brands/' + slug;
  const headingId = slug + '-vehicles-title';
  const cards = Object.entries<readonly (string | Pick<ModelPreviewImage, 'image' | 'framing'>)[]>(brandGalleries[slug]).flatMap(([key, files]) => {
    if (available && !available.has(key)) return [];
    const porsche = slug === 'techart';
    const name = porsche ? 'Porsche ' + label(key) : label(key);
    const make = porsche ? 'porsche' : key;
    const subject = brand.name + ' for ' + name;
    return [{
      name, make, emblem: cardEmblem(key), label: 'Shop ' + subject,
      href: porsche ? href + '/' + key : href + '?make=' + key + '#parts',
      preview: files.map((file, index) => ({
        ...(typeof file === 'string' ? { image: file.startsWith('/') ? file : 'https://cdn.shopify.com/s/files/1/0701/4472/0949/files/' + file } : file),
        label: subject, alt: subject + ', view ' + (index + 1),
      })),
    }];
  });

  if (!cards.length) return null;
  return <section id={slug} className={styles.section} aria-labelledby={headingId}>
    <VehiclePhotoRail
      id={slug + '-vehicle-cards'}
      productCards={slug === 'gintani'}
      label={brand.name + (slug === 'techart' ? ' models' : ' makes')}
      heading={<h2 id={headingId}><BrandArtwork brand={slug} className={styles.logo} loading="lazy" /></h2>}
      all={{ ...brandCovers[slug], href, title: 'All ' + cardName, label: 'Shop all ' + cardName + ' parts' }}
      cards={cards}
    />
  </section>;
}

function ZacoeKits() {
  const cards = zacoeKits.map(kit => ({
    name: kit.modelName + '\n' + (kit.type === 'widebody' ? 'Widebody Kit' : 'Soft Kit'),
    make: kit.make, emblem: cardEmblem(kit.make),
    href: productHref(kit.handle), productHandle: kit.handle,
    label: 'Shop ZACOE ' + kit.title,
    preview: zacoeKitGallery(kit).map((image, index) => ({
      image, label: kit.title, alt: 'ZACOE ' + kit.title + ', view ' + (index + 1),
      framing: { maskImage: 'url(/images/home/zacoe-masks/' + image.split('/').pop() + ')' },
    })),
  }));

  return <section id="zacoe" className={styles.section} aria-labelledby="zacoe-kits-title">
    <VehiclePhotoRail
      id={zacoeRailId}
      productCards
      productReturnHref={zacoeReturnHref}
      label="ZACOE kits"
      heading={<h2 id="zacoe-kits-title"><BrandArtwork brand="zacoe" className={styles.logo} loading="lazy" /></h2>}
      all={{
        image: '/images/partners/zacoe/guide-temerario-front.webp',
        alt: 'Silver Lamborghini Temerario at the ZACOE and FI Exhaust stand at SEMA',
        href: zacoeBrandPath(), title: 'All ZACOE', label: 'Shop all ZACOE parts',
      }}
      cards={cards}
    />
  </section>;
}

export async function AdditionalBrandVehicles() {
  // Share the homepage catalogue. FI drafts are available only in local development.
  const products = await getVehicleCatalog().catch(() => []);
  const collectibles = products.filter(item => supplierOf(item) === 'collectibles');
  const fi = fiCatalogue(products.filter(item => item.vendor === 'FI Exhaust'));
  return <>
    <BrandVehicles slug="techart" />
    <BrandVehicles slug="capristo" />
    <BrandVehicles slug="fi-exhaust" available={new Set(fi.makes.map(make => make.key))} />
    <ZacoeKits />
    <BrandVehicles slug="gintani" />
    {collectibles.length > 0 && <CollectiblesRail>
      {collectibles.map(product => <div className={rail.slot} key={product.id}>
        <ShopProductCard product={product} featured from={collectiblesReturnHref}
          sizes="(max-width: 760px) 74vw, (max-width: 1050px) 40vw, (min-width: 1800px) 480px, 27vw" />
      </div>)}
    </CollectiblesRail>}
  </>;
}
