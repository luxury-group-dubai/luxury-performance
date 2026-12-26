// Direct URLs always refer to the same 24 items, regardless of screen size.
export const pageSize = 24;

export function cataloguePage(value?: string | string[] | null) {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

// Only unfiltered, canonical inventory pages are separate search results.
export function stockPageMetadata(query: Record<string, string | string[] | undefined>, total: number) {
  const page = cataloguePage(query.page);
  const validPage = query.page === undefined || (query.page === String(page) && page <= Math.ceil(total / pageSize));
  const filtered = Object.keys(query).some(key => key !== 'page' && !key.startsWith('utm_'));
  if (!validPage || filtered) return { filtered: true, suffix: '', titleSuffix: '' };
  return catalogueMetadata(query);
}

// Keep the ends and the current page visible in at most seven slots.
export function pageNumbers(page: number, pages: number) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, pages];
  if (page >= pages - 3) return [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, null, page - 1, page, page + 1, null, pages];
}

export function pageHref(path: string, search: string, page: number) {
  const query = new URLSearchParams(search);
  if (page > 1) query.set('page', String(page));
  else query.delete('page');
  return path + (query.size ? '?' + query : '') + '#parts';
}

export function catalogueMetadata(query: Record<string, string | string[] | undefined>) {
  const filtered = ['make', 'vehicle', 'range', 'series', 'model', 'body', 'generation', 'version', 'body_style', 'drivetrain', 'supplier', 'upgrade',
    'sort', 'availability', 'min_price', 'max_price', 'q', 'category'].some(key => query[key] !== undefined);
  const page = filtered ? 1 : cataloguePage(query.page);
  return { filtered, suffix: page > 1 ? '?page=' + page : '', titleSuffix: page > 1 ? ' | Page ' + page : '' };
}
