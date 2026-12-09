import { defaultSocialImage } from '@/lib/social-images';
import type { Metadata } from 'next';
import Link from 'next/link';
import { NewsCard } from '@/components/news-card';
import { NewsRail } from '@/components/news-rail';
import { newsArticles } from '@/lib/news';
import styles from './news.module.css';

type Props = { searchParams: Promise<{ brand?: string | string[] }> };
export const metadata: Metadata = {
  title: 'News — Partner Launches & LXP Updates',
  description: 'The latest partner launches, performance upgrades and updates from Luxury Performance in Dubai.',
  alternates: { canonical: '/news' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
  openGraph: { title: 'News | Luxury Performance', description: 'Partner launches and updates from Luxury Performance in Dubai.', url: '/news', images: [defaultSocialImage] },
};
const editorPickSlugs = [
  'novitec-ferrari-12cilindri-n-largo',
  'techart-at-luxury-performance',
  'novitec-lamborghini-revuelto',
];

export default async function News({ searchParams }: Props) {
  const { brand } = await searchParams;
  const selected = typeof brand === 'string' ? brand.toLowerCase() : '';
  const brands = [...new Set(newsArticles.map(article => article.brand))];
  const active = brands.find(name => name.toLowerCase() === selected);
  const articles = active ? newsArticles.filter(article => article.brand === active) : newsArticles;
  const picks = editorPickSlugs.flatMap(slug => articles.filter(article => article.slug === slug));
  const leadStories = articles.slice(0, 3);
  const featured = picks.length ? picks : leadStories;
  const displayed = new Set([...featured, ...leadStories].map(article => article.slug));
  const moreStories = articles.filter(article => !displayed.has(article.slug));

  return <div className={styles.page}>
    <header className={styles.intro}>
      <p className={styles.introDescription}>Follow Luxury Performance in Dubai for the latest supercar upgrades, new parts and releases from our upgrade brands. Explore TECHART upgrades for Porsche, NOVITEC builds for Ferrari and Lamborghini, and Valvetronic exhausts, with a closer look at the parts developed for each model.</p>
      <div className={styles.mastheadMark}>
        <div className={styles.mastheadWings}>
          <div className={styles.mastheadTitle}>
            <p className={styles.eyebrow}>Luxury Performance</p>
            <span className={styles.mastheadLettering} role="img" aria-label="LXP" />
            <h1>NEWS &amp; UPDATES</h1>
          </div>
        </div>
      </div>
    </header>
    <div className={styles.feed}>
      <nav className={styles.filters} aria-label="Filter news by brand">
        <Link href="/news" scroll={false} aria-current={!active ? 'page' : undefined}>ALL</Link>
        {brands.map(name => <Link key={name} href={`/news?brand=${encodeURIComponent(name.toLowerCase())}`} scroll={false} aria-current={active === name ? 'page' : undefined}>{name.toUpperCase()}</Link>)}
      </nav>
      <div className={styles.feedLayout}>
        <section aria-label={picks.length ? 'Editor’s Picks' : `${active} Stories`}>
          <div className={`${styles.grid} ${styles.topGrid}`}>
            {featured.map((article, index) => <NewsCard key={article.slug} article={article} showReadingTime heading="h2" wide={index === 0}
              sizes={index === 0 ? '(max-width: 900px) 100vw, 70vw' : '(max-width: 700px) 100vw, (max-width: 900px) 50vw, 35vw'} />)}
          </div>
        </section>
        <NewsRail articles={articles} />
      </div>
      {moreStories.length > 0 && <section className={styles.moreStories} aria-labelledby="more-stories">
        <h2 id="more-stories" className={styles.sectionHeading}>More Stories</h2>
        <div className={styles.grid}>{moreStories.map(article => <NewsCard key={article.slug} article={article} showReadingTime />)}</div>
      </section>}
    </div>
  </div>;
}
