import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import { catalogueMetadata } from '@/lib/shop/catalogue-pages';
import { zacoeBrandPath } from '@/lib/shop/zacoe-range';
import { zacoeMakeContent, zacoeModelContent } from '@/lib/shop/zacoe-make-content';

export function zacoeMetadata(make: string, query: Record<string, string | string[] | undefined>, model?: string): Metadata {
  const {filtered, suffix, titleSuffix} = catalogueMetadata({ ...query, category: query.kit ?? query.category });
  const copy = model ? zacoeModelContent[model] : zacoeMakeContent[make];
  const title = copy.title + titleSuffix;
  const canonical = zacoeBrandPath(make, model) + suffix;
  return withSharing({
    title, description: copy.description,
    alternates: { canonical },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true },
    openGraph: { type: 'website', locale: 'en_AE', title, description: copy.description, url: canonical },
  });
}

export function ZacoeBreadcrumbs({ make, name, model }: {
  make: string;
  name: string;
  model?: { model: string; modelName: string };
}) {
  const trail = [['Home', '/'], ['Brands', '/brands'], ['ZACOE', zacoeBrandPath()], [name, zacoeBrandPath(make)]];
  if (model) trail.push([model.modelName, zacoeBrandPath(make, model.model)]);
  const breadcrumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], index) => ({
      '@type': 'ListItem', position: index + 1, name,
      item: new URL(path, process.env.NEXT_PUBLIC_SITE_URL || 'https://www.luxuryperformance.com').href,
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, '\\u003c') }} />;
}
