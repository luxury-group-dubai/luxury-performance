import { shareCard } from '../cards';
import { renderCard } from '../render';

// Render on first share, independently of storefront page requests. Next caches
// these JPEGs per path until the next deployment.
export const dynamic = 'force-static';

export async function GET(_request: Request, { params }: { params: Promise<{path:string[]}> }) {
  const { path } = await params;
  const name = path.join('/');
  const card = name.endsWith('.jpg') && shareCard(name.slice(0,-4));
  if (!card) return new Response(null, {status:404});
  const jpeg = await renderCard(card);
  return new Response(new Uint8Array(jpeg), {headers: {
    'Content-Type':'image/jpeg', 'Cache-Control':'public, max-age=3600', 'X-Robots-Tag':'noindex',
  }});
}
