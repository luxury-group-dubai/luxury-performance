import type { ReactNode } from 'react';
import Link from 'next/link';
import { ActionLabel } from '@/components/action-label';
import { ArrowUpRight } from '@/components/icons';
import { FerrariFaq } from '../../faq';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { RelatedArticles } from '@/app/vehicles/[make]/related-articles';
import { newsArticles, type NewsArticle } from '@/lib/news';
import type { CatalogProduct } from '@/lib/shop/types';
import theme from '@/app/brands/theme.module.css';
import s from '../../../version.module.css';

type Props = {
  name: string;
  spider: boolean;
  parts: CatalogProduct[];
  story: NewsArticle;
  gallery: ReactNode;
};

export function VersionGuide({ name, spider, parts, story, gallery }: Props) {
  function part(handle: string, label: string) {
    return parts.some(product => product.handle === handle)
      ? <ShopProductLink handle={handle} prefetch={false}>{label}</ShopProductLink>
      : label;
  }

  const otherStory = spider ? 'novitec-ferrari-12cilindri' : 'novitec-ferrari-12cilindri-spider';
  const related = [story, ...newsArticles.filter(article =>
    article.slug === otherStory || article.slug === 'novitec-ferrari-12cilindri-n-largo')];

  return <div className={theme.panels}>
    <section className={s.feature} aria-labelledby="version-guide">
      <h2 id="version-guide">NOVITEC Ferrari {name} in the UAE &amp; GCC</h2>
      <div className={s.notes}>
        {spider ? <>
          <p>On the black Spider, the carbon weave is easiest to see where the light catches the nose. It runs across the full width of the car, just below the bonnet.</p>
          <p>The {part('novitec-diffuser-original-look-carbon-12cilindri', 'carbon diffuser')} follows the original rear profile. The Spider shown here sits on NF12 forged wheels, 21 inches at the front and 22 at the rear, with {part('novitec-ferrari-12cilindri-f5-012-31', 'NOVITEC sport springs')}.</p>
          <p>With the roof down, you hear more of the V12 from the driver’s seat. A valved exhaust lets you quieten it for longer drives. Choose the system for {part('novitec-ferrari-12cilindri-f1-012-70', 'Ferrari tips')} or {part('novitec-ferrari-12cilindri-f1-012-11', 'NOVITEC tips')}.</p>
        </> : <>
          <p>Look at the silver Coupé in profile. The dark carbon sill draws a line between the wheels, and a slim {part('novitec-rearspoiler-carbon-12cilindri-coupe', 'rear spoiler')} follows the edge of the boot lid.</p>
          <p>NOVITEC pairs 21-inch front wheels with 22-inch rears. Compare the forged {part('novitec-ferrari-12cilindri-f4-012-70', 'NF9')}, {part('novitec-ferrari-12cilindri-f4-012-62', 'NF10')} and {part('novitec-ferrari-12cilindri-f4-012-22', 'NF11')} designs. If you’re adding {part('novitec-ferrari-12cilindri-f5-012-31', 'sport springs')} and a front lip, our Al Quoz team can help you check clearance for your garage ramp.</p>
          <p>You can change the sound of the V12 and keep the {part('novitec-ferrari-12cilindri-f1-012-70', 'original Ferrari tips')}. For a different finish at the rear, choose the exhaust for {part('novitec-ferrari-12cilindri-f1-012-11', 'NOVITEC tips')}.</p>
        </>}
        <Link className={s.textAction} href={'/news/' + story.slug}>
          <ActionLabel>Read the story</ActionLabel><ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
      {gallery}
    </section>
    <RelatedArticles articles={related} makeName="Ferrari" archiveActionClassName={s.textAction} />
    <MoreFromBrands dark className={s.more} supplier="novitec" makes={[{ key: 'ferrari', name: 'Ferrari' }]} />
    <FerrariFaq name={name} model="12cilindri" body={spider ? 'spider' : 'coupe'} parts={parts} />
  </div>;
}
