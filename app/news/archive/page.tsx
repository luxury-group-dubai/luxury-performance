import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from '@/components/icons';
import { NewsCard } from '@/components/news-card';
import { newsArticles } from '@/lib/news';
import { newsCategories, newsStoryTags, storyTypes } from '@/lib/news-taxonomy';
import styles from '../news.module.css';
import { ArchiveFilters } from './filters';

export const metadata: Metadata = withSharing({
  title: 'News Archive | LXP Builds, Products & Guides',
  description: 'Browse Luxury Performance news by upgrade category, car brand, upgrade brand or story type.',
  alternates: { canonical: '/news/archive' },
  robots: { index: process.env.SHOP_SEO_LIVE === 'true', follow: true },
});

const stories = newsArticles.map(article => ({ article, tags: newsStoryTags(article) }));
const options = (values: readonly string[]) =>
  Array.from(new Set(values)).sort((a, b) => a.localeCompare(b)).map(value => ({ id: value, label: value }));

const normalizeSearch = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const groups = [
  { key: 'car', label: 'Car brand', options: options(stories.flatMap(story => story.tags.car)) },
  { key: 'partner', label: 'Upgrade Brand', options: options(stories.flatMap(story => story.tags.partner)) },
  { key: 'category', label: 'Upgrade category', options: newsCategories },
  { key: 'type', label: 'Story type', options: storyTypes },
] as const;

export default async function NewsArchive({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = groups.map(group => {
    const candidate = params[group.key];
    const value = group.options.find(({ id }) =>
      id === candidate || (group.key === 'partner' && typeof candidate === 'string' && id.toLowerCase() === candidate.toLowerCase())
    )?.id ?? '';
    return { ...group, value };
  });
  const query = typeof params.q === 'string' ? params.q.slice(0, 120) : '';
  const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
  const results = stories.filter(({ article, tags }) => {
    if (!filters.every(({ key, value }) => !value || tags[key].some(tag => tag === value))) return false;
    const searchable = normalizeSearch([article.title, article.summary, article.brand, ...tags.car].join(' '));
    return terms.every(term => searchable.includes(term));
  });

  return <div className={`${styles.page} ${styles.archive}`}>
    <header className={styles.archiveIntro}>
      <Link href="/news" className={styles.archiveBack}><ArrowLeft size={16} aria-hidden /> Back to News</Link>
      <h1>ALL NEWS AND UPDATES</h1>
    </header>
    <div className={styles.archiveLayout}>
      <ArchiveFilters filters={filters} query={query} />
      <section aria-label="News results">
        <p className={styles.archiveCount} aria-live="polite">{results.length} {results.length === 1 ? 'story' : 'stories'}</p>
        {results.length ? (
          <div className={`${styles.grid} ${styles.archiveGrid}`}>
            {results.map(({ article }) => <NewsCard key={article.slug} article={article} heading="h2"
              sizes="(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 22vw" />)}
          </div>
        ) : <p>No stories match this combination.</p>}
      </section>
    </div>
  </div>;
}
