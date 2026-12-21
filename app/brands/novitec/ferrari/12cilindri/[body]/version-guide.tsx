import type { ReactNode } from 'react';
import Link from 'next/link';
import { ActionLabel } from '@/components/action-label';
import { ArrowUpRight } from '@/components/icons';
import { FaqSection } from '@/components/partners/partner-faq';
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

  const questions = [
    spider ? {
      question: 'Does the Coupé rear spoiler fit my Spider?',
      answer: 'NOVITEC lists the F6 012 25 rear spoiler for the Coupé only. For the Spider, start with the diffuser if you want to add carbon around the exhaust outlets.',
    } : {
      question: 'Which front lip should I choose for my Coupé?',
      answer: 'For the standard NOVITEC front lip, F6 012 21 is the version with a camera opening. F6 012 31 is for cars without a front camera. We can check a photo of your front bumper if you’re unsure.',
    },
    spider ? {
      question: 'Can I order the exact wheels shown on the Spider?',
      answer: 'Send us the photo you like and ask for the NF12 finish shown. Our team will check the current options, price and lead time before you place an order.',
    } : {
      question: 'Can I keep my original Ferrari exhaust tips?',
      answer: 'Yes. Choose the NOVITEC system for the original tips, listed under F1 012 70. Tell us if any part of the exhaust has already been changed so we can check the connections.',
    },
    {
      question: 'Can I order just one carbon fibre part?',
      answer: 'Yes. You can order individual pieces. If you already have carbon fitted, send us a close-up in daylight so we can compare the weave and finish.',
    },
    {
      question: 'How long does a special order take?',
      answer: 'Timing depends on the part number and finish. Share the reference and your delivery city so we can check NOVITEC availability and give you an estimated delivery date.',
    },
    {
      question: 'Can you arrange fitting in Dubai?',
      answer: `Yes. Send our Al Quoz team the model year of your ${name}, the parts you want and any existing modifications. We’ll check the fitting requirements and discuss installation with our UAE partners.`,
    },
  ];

  const otherStory = spider ? 'novitec-ferrari-12cilindri' : 'novitec-ferrari-12cilindri-spider';
  const related = [story, ...newsArticles.filter(article =>
    article.slug === otherStory || article.slug === 'novitec-ferrari-12cilindri-n-largo')];

  return <div className={theme.panels}>
    <section className={s.feature} aria-labelledby="version-guide">
      <h2 id="version-guide">NOVITEC {name} in Dubai</h2>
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
    <FaqSection entries={questions} group="novitec-version-faq" headingId="brand-faq"
      quoteHref="#parts" enquirySubject={'NOVITEC Ferrari ' + name} />
  </div>;
}
