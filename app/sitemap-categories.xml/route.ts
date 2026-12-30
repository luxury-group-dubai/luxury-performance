import { sitemapResponse } from '@/lib/sitemaps';

export const revalidate = 300;

export function GET() {
  return sitemapResponse('categories');
}
