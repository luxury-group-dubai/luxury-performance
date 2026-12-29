import type { Metadata } from 'next';

// Pagination and filters share the original page's image. Product pages keep
// their own gallery metadata and never call this helper.
export function sharingPath(canonical: string) {
  const pathname = canonical.split(/[?#]/, 1)[0];
  return (pathname === '/' ? 'home' : pathname.slice(1)) + '.jpg';
}

export function withSharing(meta: Metadata, path?: string): Metadata {
  const canonical = path ?? meta.alternates?.canonical;
  if (typeof canonical !== 'string' || !canonical.startsWith('/')) return meta;
  const title = meta.openGraph?.title ?? meta.title ?? undefined;
  const description = meta.openGraph?.description ?? meta.description ?? undefined;
  const alt = typeof title === 'string' ? title : title && 'absolute' in title ? title.absolute : 'Luxury Performance';
  const images = [{ url: '/share/' + sharingPath(canonical), width: 1200, height: 630, type: 'image/jpeg', alt }];
  return {
    ...meta,
    openGraph: {
      type: 'website', locale: 'en_AE', siteName: 'Luxury Performance', url: canonical,
      title, description, ...meta.openGraph, images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
