import Link from 'next/link';
import { ActionArrow } from '@/components/action-arrow';
import { NewsCard } from '@/components/news-card';
import { NewsRail } from '@/components/news-rail';
import { newsArticles } from '@/lib/news';
import type { Partner } from '@/lib/partners';
import news from '@/app/news/news.module.css';
import styles from './upgrade-news.module.css';

export function UpgradeNews({ partner }: { partner: Pick<Partner, 'name' | 'slug'> }) {
  const articles = newsArticles.filter(article => article.brand === partner.name);
  const lead = articles.find(article => article.brandIntroduction) ?? articles[0];
  if (!lead) return null;

  const recent = articles.filter(article => article !== lead);
  const compact = recent.length <= 1;
  const below = recent.length >= 4 ? recent.slice(0, 2) : [];
  const name = partner.slug === 'valvetronic' ? 'Valvetronic' : partner.name;
  const archiveHref = `/news/archive?${new URLSearchParams({ partner: partner.name })}`;
  const archiveLabel = <>All {name} news <ActionArrow size={16} /></>;
  const headingId = `${partner.slug}-stories-title`;
  const feature = <NewsCard article={lead} wide showReadingTime sizes={compact
    ? '(max-width: 700px) 94vw, (min-width: 1710px) 920px, 54vw'
    : '(max-width: 900px) 94vw, (min-width: 1710px) 1120px, 66vw'} />;

  return <section id={`${partner.slug}-journal`} className={`${styles.section} ${news.upgradeFeed}`} aria-labelledby={headingId}>
    <h2 className={styles.heading} id={headingId}>Latest from {name}</h2>
    {compact ? <div className={news.compactStories} data-single={!recent.length || undefined}>
      {feature}
      <div>
        {recent[0] && <NewsCard article={recent[0]} showReadingTime
          sizes="(max-width: 700px) 94vw, (min-width: 1710px) 650px, 40vw" />}
        <Link className={news.railMore} href={archiveHref}>{archiveLabel}</Link>
      </div>
    </div> : <div className={news.feedLayout}>
      <div className={`${news.grid} ${news.topGrid}`}>
        {feature}
        {below.map(article => <NewsCard key={article.slug} article={article} showReadingTime
          sizes="(max-width: 700px) 94vw, (max-width: 900px) 45vw, (min-width: 1710px) 550px, 32vw" />)}
      </div>
      <NewsRail articles={recent.slice(below.length, below.length + 5)} title={`More ${name} news`}
        nested moreHref={archiveHref} moreLabel={archiveLabel} />
    </div>}
  </section>;
}
