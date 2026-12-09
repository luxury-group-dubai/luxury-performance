import Image from 'next/image';
import Link from 'next/link';
import type { NewsArticle } from '@/lib/news';
import { NewsStoryMeta } from './news-card';
import styles from '@/app/news/news.module.css';

export function NewsRail({ articles, moreHref }: { articles: readonly NewsArticle[]; moreHref?: string }) {
  return (
    <aside className={styles.storyRail} aria-labelledby="latest-news">
      <h2 id="latest-news" className={styles.sectionHeading}>Latest News</h2>
      <ul className={styles.railList}>
        {articles.map(article => <li key={article.slug}>
          <Link href={`/news/${article.slug}`}>
            <div className={styles.railThumb} data-thumbnail-logo={article.thumbnailLogo} data-fit={article.thumbnailFit}>
              <Image src={article.cardImage} alt="" fill sizes="(max-width: 700px) 88px, 128px" />
            </div>
            <div className={styles.railCopy}>
              <h2>{article.title}</h2>
              <p className={styles.railSummary}>{article.summary}</p>
              <NewsStoryMeta article={article} />
            </div>
          </Link>
        </li>)}
      </ul>
      {moreHref && <a className={styles.railMore} href={moreHref}>See all news</a>}
    </aside>
  );
}
