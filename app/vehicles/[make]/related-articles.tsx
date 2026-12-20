import { NewsSection } from '@/components/news-section';
import { newsArticles, type NewsArticle } from '@/lib/news';

type Props = {
  articles: NewsArticle[];
  makeName: string;
  archiveActionClassName?: string;
  latestOnly?: boolean;
};

export function RelatedArticles({ articles, makeName, archiveActionClassName, latestOnly }: Props) {
  if (!articles.length) return null;
  const label = latestOnly ? 'All news' : 'All ' + makeName + ' news';
  const href = latestOnly ? '/news/archive' : '/news/archive?' + new URLSearchParams({ car: makeName });
  return <NewsSection headingId="related-articles" title={latestOnly ? 'Latest news' : 'Related articles'}
    articles={articles} href={href} label={label} archiveActionClassName={archiveActionClassName} />;
}

export function modelArticles(makeName: string, model: string) {
  const key = '-' + model.replaceAll('_', '-') + '-';
  const stories = newsArticles.filter(article => article.marque === makeName);
  const matches = stories.filter(article => ('-' + article.slug + '-').includes(key));
  return matches.length ? matches : stories;
}

export function VehicleArticles({ articles, makeName }: Pick<Props, 'articles' | 'makeName'>) {
  const related = articles.slice(0, 3);
  const other = newsArticles.filter(story => !related.some(item => item.slug === story.slug));
  const more = related.length === 0 ? newsArticles.slice(0, 3) : [
    ...other.filter(story => story.marque === makeName),
    ...other.filter(story => story.marque !== makeName),
  ].slice(0, 3 - related.length);
  return <RelatedArticles articles={[...related, ...more]} makeName={makeName}
    latestOnly={!related.length} />;
}
