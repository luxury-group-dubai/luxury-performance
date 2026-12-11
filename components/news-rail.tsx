import Link from 'next/link';
import type { ReactNode } from 'react';
import type { NewsArticle } from '@/lib/news';
import { NewsStoryMeta, NewsThumbnail } from './news-card';
import styles from '@/app/news/news.module.css';

export function NewsRail({ articles, moreHref, moreLabel = 'See all news', title = 'Latest News', nested = false }: {
  articles: readonly NewsArticle[];
  moreHref?: string;
  moreLabel?: ReactNode;
  title?: string;
  nested?: boolean;
}) {
  const Heading = nested ? 'h3' : 'h2';
  const StoryHeading = nested ? 'h4' : 'h2';
  const archiveLink = moreHref && <Link className={styles.railMore} href={moreHref}>{moreLabel}</Link>;
  if (!articles.length) return archiveLink || null;
  return (
    <aside className={styles.storyRail} aria-labelledby="latest-news">
      <Heading id="latest-news" className={styles.sectionHeading}>{title}</Heading>
      <ul className={styles.railList}>
        {articles.map(article => <li key={article.slug}>
          <Link href={`/news/${article.slug}`}>
            <NewsThumbnail article={article} compact sizes="(max-width: 700px) 88px, 128px" />
            <div className={styles.railCopy}>
              <StoryHeading>{article.title}</StoryHeading>
              <p className={styles.railSummary}>{article.summary}</p>
              <NewsStoryMeta article={article} />
            </div>
          </Link>
        </li>)}
      </ul>
      {archiveLink}
    </aside>
  );
}
