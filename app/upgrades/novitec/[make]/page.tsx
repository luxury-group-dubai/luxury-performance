import { defaultSocialImage } from '@/lib/social-images';
import { PartnerBreadcrumbs } from '@/components/partner-breadcrumbs';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { AllocationBanner } from '@/components/nlargo/allocation-banner';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { getCatalog } from '@/lib/shop/storefront';
import styles from './models.module.css';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { productHref, shopBrandHref } from '@/lib/shop/routes';
import { novitecModelPickerCover, novitecModelKeys, novitecModelName, novitecModelPath, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { novitecListedVariants } from '@/lib/shop/novitec-variants';
import { filterProducts } from '@/lib/shop/taxonomy';
import { addedFerrariFamilies } from '@/lib/shop/novitec-ferrari-range';
import { lamborghiniVariantFamilies } from '@/lib/shop/novitec-lamborghini-range';
import { novitecMarqueContent } from '@/lib/novitec-marques';
import { newsArticles } from '@/lib/news';

const makes: Record<string, { tag: string; name: string }> = {
  ferrari: { tag: 'ferrari', name: 'Ferrari' },
  lamborghini: { tag: 'lamborghini', name: 'Lamborghini' },
  mclaren: { tag: 'mclaren', name: 'McLaren' },
  'rolls-royce': { tag: 'rolls_royce', name: 'Rolls-Royce' },
};

type Props = { params: Promise<{ make: string }> };
export function generateStaticParams() { return Object.keys(makes).map(make => ({ make })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { make } = await params;
  const brand = makes[make];
  if (!brand) return {};
  const copy = novitecMarqueContent[make];
  const title = copy?.title || `NOVITEC for ${brand.name}`;
  const description = copy?.description || `Explore NOVITEC parts for your ${brand.name}. Choose your model to find the available upgrades.`;
  return { title, description, ...(copy ? { openGraph: { title, description, url: `/upgrades/novitec/${make}`, images: [defaultSocialImage] } } : {}), alternates: { canonical: `/upgrades/novitec/${make}` }, robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true } };
}

export default async function NovitecModelsForMake({ params }: Props) {
  const { make } = await params;
  const brand = makes[make];
  if (!brand) notFound();
  const copy = novitecMarqueContent[make];
  const relatedNews = newsArticles.filter(article => article.brand === 'NOVITEC' && article.marque === brand.name).slice(0, 2);
  const products = novitecProductsForMake(await getCatalog(), brand.tag);
  const featuredParts = copy?.featuredParts.filter(part => products.some(product => product.handle === part.handle)) ?? [];
  const models = novitecModelKeys(products, brand.tag);
  if (make === 'lamborghini' && !models.includes('huracan')) models.push('huracan');
  return <div className={styles.page}>
    <div className={styles.inner}>
      <PartnerBreadcrumbs partner={{ slug: 'novitec', name: 'NOVITEC' }} marque={brand.name} />
      <header className={`${styles.heading} ${copy ? styles.localHeading : ''}`}>
        <div><h1>{copy?.heading || `Choose your ${brand.name}.`}</h1><p>{copy?.introduction || 'Select your model to explore the NOVITEC parts available for your car.'}</p></div>
        <Link href={shopBrandHref('novitec', { make: brand.tag })} className={styles.all}>Shop NOVITEC {brand.name} parts <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </header>
    </div>
    {make === 'ferrari' && <AllocationBanner compact />}
    <div className={styles.inner}>
      {copy && <h2 className={styles.modelHeading}>Choose your {brand.name} model.</h2>}
      {models.length ? <ul className={styles.grid} aria-label={`${brand.name} models`}>
        {models.map(model => {
          const version = novitecListedVariants(brand.tag, model).find(({ key }) =>
            filterProducts(products, { brand: 'novitec', make: brand.tag, model, body: key }).length > 0);
          const cover = novitecModelPickerCover(brand.tag, model, version?.key);
          const familyPage = (make === 'ferrari' && (['f8', '812', 'sf90', '12cilindri'].includes(model) || Object.hasOwn(addedFerrariFamilies, model)))
            || (make === 'lamborghini' && Object.hasOwn(lamborghiniVariantFamilies, model));
          return <li key={model}><Link className={styles.card} href={familyPage ? novitecModelPath(make, model) : shopBrandHref('novitec', { make: brand.tag, model })}>
            <span className={styles.picture}>{cover
              ? <SelectorCarCutout src={cover} sizes="(max-width: 1100px) 45vw, 30vw" />
              : <Image src="/brand/novitec.svg" alt="" width={160} height={32} className={styles.placeholder} />}</span>
            <span className={styles.cardLabel}><span><small>{brand.name}</small><strong>{novitecModelName(model)}</strong></span><ArrowUpRight size={20} aria-hidden="true" /></span>
          </Link></li>;
        })}
      </ul> : <p className={styles.empty}>No models are listed online yet. <Link href={shopBrandHref('novitec', { make: brand.tag })}>Explore available {brand.name} parts</Link> or <Link href="/contact">ask our team</Link>.</p>}
      {copy && <section className={styles.range} aria-labelledby="range-title">
        <h2 id="range-title">{copy.rangeHeading}</h2>
        <div><p>{copy.range}</p><h3>Confirm the right fit.</h3><p>{copy.fitment}</p><h3>Plan your upgrades in Dubai.</h3><p>{copy.advice}</p>
          {featuredParts.length > 0 && <><h3>Featured parts</h3><ul className={styles.featuredParts}>
            {featuredParts.map(part => <li key={part.handle}><Link href={productHref(part.handle)}>{part.label}</Link></li>)}
          </ul></>}
          <div className={styles.relatedLinks}>{make === 'ferrari' && <Link href="/shop/novitec/ferrari/purosangue">Shop NOVITEC Ferrari Purosangue parts</Link>}<Link href={`/contact?${new URLSearchParams({ programme: `NOVITEC ${brand.name}` })}`}>Discuss your {brand.name} specification</Link><Link href="/upgrades/novitec">Explore the full NOVITEC range</Link></div>
        </div>
      </section>}
      {copy && relatedNews.length > 0 && <section className={styles.news} aria-labelledby="marque-news-title"><h2 id="marque-news-title">NOVITEC {brand.name} news.</h2><div>{relatedNews.map(article => <article key={article.slug}><h3><Link href={`/news/${article.slug}`}>{article.title}</Link></h3><p>{article.summary}</p></article>)}</div></section>}
      <MoreFromBrands supplier="novitec" makes={[{ key: brand.tag, name: brand.name }]} className={styles.moreFrom} />
    </div>
  </div>;
}
