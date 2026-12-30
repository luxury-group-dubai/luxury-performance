import { sitemapIndex } from '@/lib/sitemap-xml';

export const dynamic = 'force-static';

export function GET() {
  return sitemapIndex();
}
