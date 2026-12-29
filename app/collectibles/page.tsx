import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { BrandArtwork } from '@/components/brand-artwork';
import { ChevronRight } from '@/components/icons';
import { CatalogThumbnail } from '@/components/shop/catalog-thumbnail';
import { MoneyAmount } from '@/components/shop/money-amount';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { productCardPhoto } from '@/lib/shop/product-card-photo';
import { shopBrandHref } from '@/lib/shop/routes';
import { getCatalog } from '@/lib/shop/storefront';
import { categoryOf, supplierOf } from '@/lib/shop/taxonomy';
import landing from '../vehicles/[make]/brand.module.css';
import shell from '../preview/preview-shell.module.css';
import s from './collectibles.module.css';

export const metadata: Metadata = withSharing({
  title: 'LXP Collectibles | Scale Model Cars & Engines in Dubai',
  description: 'Explore 1:8 scale cars and miniature engines from LXP Collectibles in Dubai, including the Koenigsegg Jesko, Regera and Aston Martin Valkyrie.',
  alternates: { canonical: '/collectibles' },
});

export default async function Collectibles({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [catalogue, { category }] = await Promise.all([getCatalog(), searchParams]);
  const products = catalogue.filter(item => supplierOf(item) === 'collectibles')
    .map(item => ({ ...item, thumbnail: productCardPhoto(item) }));
  const groups = ['Model Cars', 'Model Engines'].map(name => ({
    name, items: products.filter(item => categoryOf(item) === name),
    href: shopBrandHref('collectibles', { category: name }),
  })).filter(group => group.items.length);
  const all = { name: 'All', items: products, href: '/collectibles' };
  const selected = groups.find(group => group.name === category) ?? all;

  return <article className={shell.shell + ' ' + s.page}>
    <nav aria-label="Breadcrumb" className={landing.trail}>
      <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
      <span aria-current="page">LXP Collectibles</span>
    </nav>
    <header className={s.hero}>
      <div>
        <h1><span className="sr-only">LXP Collectibles</span><BrandArtwork brand="collectibles" variant="hero" sizes="(max-width: 700px) 60vw, (min-width: 1600px) 404px, 28vw" labelled={false} className={s.logo} /></h1>
        <p>Explore the Koenigsegg Jesko, Regera and Aston Martin Valkyrie in 1:8 scale, alongside detailed models of the engines behind the Jesko and ONE:1.</p>
      </div>
      <Image src="/images/partners/lxp-collectibles-jesko.webp" alt="Orange Koenigsegg Jesko and engine scale models on display stands"
        width={1774} height={887} sizes="(max-width: 700px) 90vw, 50vw" loading="eager" fetchPriority="high" />
    </header>
    {products.length ? <>
      <nav className={s.tabs} aria-label="Filter collectibles">
        {[all, ...groups].map(group => <Link key={group.name} href={group.href} scroll={false}
          aria-current={selected === group ? 'page' : undefined}>
          {group.name} <span>{group.items.length}</span>
        </Link>)}
      </nav>
      <ul className={s.grid} aria-label={selected.name + ' collectibles'}>
        {selected.items.map(item => <li key={item.id}>
          <ShopProductLink handle={item.handle} from={selected.href} prefetch={false} className={'shop-product-card ' + s.card}>
            <div className={s.media}>
              {item.thumbnail
                ? <CatalogThumbnail src={item.thumbnail.url} alt="" sizes="(max-width: 700px) 45vw, (max-width: 1050px) 30vw, 23vw" />
                : <BrandArtwork brand="collectibles" labelled={false} loading="lazy" />}
            </div>
            <h2>{item.title}</h2>
            <div className={s.price}>
              <MoneyAmount price={item.priceRange.minVariantPrice} />
              <ChevronRight size={20} strokeWidth={2.5} aria-hidden />
            </div>
          </ShopProductLink>
        </li>)}
      </ul>
    </> : <Link href="/contact">Ask us about upcoming collectibles</Link>}
  </article>;
}
