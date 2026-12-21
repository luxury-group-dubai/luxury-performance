import type { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { categoryPages } from '@/lib/shop/category-pages';
import { categoryResults } from '../results';

export async function GET(request: NextRequest, context: { params: Promise<{ category: string }> }) {
  const { category } = await context.params;
  if (!categoryPages.some(entry => entry.slug === category)) notFound();
  const params = request.nextUrl.searchParams;
  const query = Object.fromEntries([...params.keys()].map(key => [key, params.getAll(key)]));
  const { visible, availability } = await categoryResults(category, query);
  return Response.json({ visible, availability }, { headers: { 'X-Robots-Tag': 'noindex' } });
}
