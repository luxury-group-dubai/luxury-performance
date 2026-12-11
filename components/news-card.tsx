import Image from 'next/image';
import Link from 'next/link';
import type { NewsArticle } from '@/lib/news';
import styles from '@/app/news/news.module.css';

export function NewsThumbnail({ article, sizes, compact = false }: { article: NewsArticle; sizes: string; compact?: boolean }) {
  return <div className={`${compact ? styles.railThumb : styles.image} ${styles.brandArtwork}`}
    data-fit={article.thumbnailFit} data-news-logo={article.heroLogo}>
    <Image src={article.cardImage} alt={compact ? '' : article.imageAlt} fill sizes={sizes} />
  </div>;
}

export function NewsCard({ article, wide = false, heading = 'h3', sizes, showReadingTime = false }: { article: NewsArticle; wide?: boolean; heading?: 'h2' | 'h3'; sizes?: string; showReadingTime?: boolean }) {
  const Heading = heading;
  return <article className={wide ? `${styles.card} ${styles.featuredCard}` : styles.card}>
    <Link href={`/news/${article.slug}`}>
      <NewsThumbnail article={article} sizes={sizes ?? (wide ? '(max-width: 700px) calc(100vw - 48px), 100vw' : '(max-width: 700px) calc(100vw - 48px), 45vw')} />
      <div className={styles.cardCopy}>
        {!showReadingTime && <p className={styles.brand}>{article.brand}</p>}
        <Heading>{article.title}</Heading>
        <p className={styles.summary}>{article.summary}</p>
        {showReadingTime && <NewsStoryMeta article={article} />}
      </div>
    </Link>
  </article>;
}

export function NewsStoryMeta({ article }: { article: NewsArticle }) {
  const copy = [article.title, article.detailHeading, article.detail, ...article.sections.flatMap(({ heading, text }) => [heading, text])];
  const wordCount = copy.filter(Boolean).join(' ').trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 225));

  return <div className={styles.storyMeta}>
    <span className={styles.brandLabel}>{article.brand}</span>
    <span>{minutes} min read</span>
  </div>;
}
