const groups = ['products', 'brands', 'vehicles', 'categories', 'news', 'pages'] as const;
export type SitemapGroup = typeof groups[number];
export type SitemapEntry = { path: string; modified?: string };

export function enabledGroups(live: boolean) {
  return groups.filter(group => live || group === 'pages' || group === 'news');
}

function location(path: string) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3002';
  const url = new URL(path, origin).href.replaceAll('&', '&amp;').replaceAll("'", '&apos;');
  return `<loc>${url}</loc>`;
}

function xml(root: 'sitemapindex' | 'urlset', rows: string[]) {
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...rows,
    `</${root}>`,
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

export function sitemapIndex() {
  // Index lastmod means the file itself changed. We only know individual page dates.
  return xml('sitemapindex', enabledGroups(process.env.SHOP_SEO_LIVE === 'true').map(group =>
    `<sitemap>${location('/sitemap-' + group + '.xml')}</sitemap>`));
}

export function urlSet(entries: SitemapEntry[]) {
  const urls = new Map(entries.map(item => [item.path, item.modified]));
  return xml('urlset', Array.from(urls, ([path, date]) =>
    `<url>${location(path)}${date ? '<lastmod>' + date + '</lastmod>' : ''}</url>`));
}
