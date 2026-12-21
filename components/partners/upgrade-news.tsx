import { NewsSection } from '@/components/news-section';
import { newsArticles, type NewsArticle } from '@/lib/news';
import type { Partner } from '@/lib/partners';
import styles from './upgrade-news.module.css';

// The default news covers repeat the film and exhaust builder directly above this row.
const featureCovers: Record<string, Pick<NewsArticle, 'cardImage' | 'imageAlt'>> = {
  'capristo-at-luxury-performance': {
    cardImage: '/images/partners/capristo-hero/f40-1672.webp',
    imageAlt: 'CAPRISTO logo over a red Ferrari F40',
  },
  'capristo-ferrari-12cilindri-exhaust': {
    cardImage: '/images/capristo-stories/12cilindri-detail.jpg',
    imageAlt: 'Rear view of two Ferrari 12Cilindri cars with CAPRISTO exhausts',
  },
  'gintani-at-luxury-performance': {
    cardImage: '/images/partners/gintani/hero-cinematic.webp',
    imageAlt: 'Gintani logo over a red Ferrari on the road',
  },
  'gintani-lamborghini-aventador-svj-exhaust': {
    cardImage: '/images/gintani-stories/svj-logo-detail.webp',
    imageAlt: 'Close-up of the welds and Gintani plaque on the Aventador SVJ exhaust',
  },
};

function withFeatureCover(article: NewsArticle) {
  const cover = featureCovers[article.slug];
  return cover ? { ...article, ...cover, thumbnailFit: undefined } : article;
}

export function UpgradeNews({ partner, marque }: { partner: Pick<Partner, 'name' | 'slug'>; marque?: string }) {
  const articles = newsArticles.filter(article => article.brand === partner.name && (!marque || article.marque === marque));
  const archiveHref = `/news/archive?${new URLSearchParams({ partner: partner.name, ...(marque ? { car: marque } : {}) })}`;
  const name = partner.slug === 'valvetronic' ? 'Valvetronic' : partner.name;
  const topic = marque ? name + ' ' + marque : name;
  const novitec = partner.slug === 'novitec';
  const lead = articles.find(article => article.brandIntroduction);
  const recent = articles.filter(article => !article.brandIntroduction);

  return <NewsSection id={partner.slug + '-journal'} headingId={partner.slug + '-stories-title'}
    className={novitec || partner.slug === 'techart' || partner.slug === 'valvetronic' || partner.slug === 'capristo' || partner.slug === 'gintani' ? styles.journal : styles.section}
    title={marque ? topic + ' news' : 'Latest from ' + topic}
    articles={(lead && !novitec ? [lead, ...recent] : recent).map(withFeatureCover)}
    href={archiveHref} label={'All ' + topic + ' news'} />;
}
