import Link from 'next/link';
import type { NewsArticle } from '@/lib/news';
import { ActionLabel } from './action-label';
import { ArrowUpRight } from './icons';
import { NewsCard } from './news-card';
import styles from '@/app/news/news.module.css';

type Props = {
  id?: string;
  headingId: string;
  title: string;
  articles: readonly NewsArticle[];
  href: string;
  label: string;
  className?: string;
  archiveActionClassName?: string;
};

export function NewsSection({ id, headingId, title, articles, href, label, className, archiveActionClassName }: Props) {
  if (!articles.length) return null;
  const stories = articles.slice(0, 3);
  const sizes = '(max-width: 760px) 32vw, ' + (stories.length === 2 ? '47vw' : stories.length === 1 ? '36vw' : '31vw');

  return <section id={id} aria-labelledby={headingId} className={[styles.journal, className].filter(Boolean).join(' ')}>
    <div className={styles.journalHead}>
      <h2 id={headingId}>{title}</h2>
      <Link className={archiveActionClassName} href={href}>
        {archiveActionClassName ? <ActionLabel>{label}</ActionLabel> : label}
        <ArrowUpRight size={16} aria-hidden />
      </Link>
    </div>
    <div className={styles.stories}>
      {stories.map(article => <NewsCard key={article.slug} article={article} sizes={sizes} />)}
    </div>
  </section>;
}
