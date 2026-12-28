import { catalogueSource } from '@/lib/shop/product-return';

export const featuredReturnHref = '/#featured-products';
export const collectiblesReturnHref = '/#collectibles';
export const zacoeReturnHref = '/#zacoe';
export const zacoeRailId = 'zacoe-kit-cards';

export function isHomeProductReturn(value: unknown) {
  return value === featuredReturnHref || value === collectiblesReturnHref || value === zacoeReturnHref;
}
const pendingKey = 'lxp:product-return';
const entryKey = '__lxpProductReturn';
const positionKey = '__lxpCataloguePosition';

type Position = { href: string; end: number; scroll: number };

// Browser Back restores the catalogue history entry. The in-page BACK link
// navigates to a new entry, so carry the same position over for that click.
export function prepareCatalogueReturn(href: string) {
  const position = window.history.state?.[entryKey]?.position;
  if (position?.href === href) {
    try { sessionStorage.setItem(positionKey, JSON.stringify(position)); } catch { /* Storage disabled */ }
  }
}

function returnPosition(href: string) {
  let position = window.history.state?.[positionKey];
  try {
    const raw = sessionStorage.getItem(positionKey);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved?.href === href) {
        sessionStorage.removeItem(positionKey);
        position = saved;
      }
    }
  } catch { /* Use the current history entry */ }
  if (position?.href === href) return position;
}

// A prefetched route can already contain the fragment when Next appends
// it on navigation. Restore the exact URL before matching the saved position.
function normalizeCatalogueHref() {
  const { pathname, search, hash } = window.location;
  const anchor = hash.replace(/^(#(?:parts|build-your-system|featured-products|collectibles|zacoe))\1+$/, '$1');
  const href = pathname + search + anchor;
  if (anchor !== hash) window.history.replaceState(window.history.state, '', href);
  return href;
}

export function cataloguePosition(): Position | undefined {
  const position = returnPosition(normalizeCatalogueHref());
  if (Number.isSafeInteger(position?.end) && Number.isFinite(position.scroll)) return position;
}

export function featuredPosition(href = featuredReturnHref): { slug: string; left: number } | undefined {
  normalizeCatalogueHref();
  const position = returnPosition(href);
  if (typeof position?.slug === 'string' && Number.isFinite(position.left)) return position;
}

function shopPath(value: unknown): value is string {
  if (isHomeProductReturn(value)) return true;
  return typeof value === 'string' && !value.includes('\\') && catalogueSource(value.split(/[?#]/, 1)[0]);
}

export function rememberProductReturn(handle: string, fallback?: string) {
  const current = window.location.pathname + window.location.search + window.location.hash;
  const href = window.location.pathname !== '/' && shopPath(current) ? current : fallback;
  if (!shopPath(href)) return;
  try {
    const end = Number(document.querySelector<HTMLElement>('#parts [data-catalogue-end]')?.dataset.catalogueEnd);
    const rail = href === collectiblesReturnHref ? document.getElementById('collectibles-row')
      : href === zacoeReturnHref ? document.getElementById(zacoeRailId)
      : href === featuredReturnHref && document.querySelector<HTMLElement>('[data-featured-category]');
    const position = rail
      ? { href, slug: rail.dataset.featuredCategory ?? href.slice(2), left: rail.scrollLeft }
      : end && current === href ? { href, end, scroll: window.scrollY } : undefined;
    if (position) window.history.replaceState({ ...window.history.state, [positionKey]: position }, '');
    sessionStorage.setItem(pendingKey, JSON.stringify({ handle, href, position, createdAt: Date.now() }));
  } catch {
    // A browser that disables storage can use the server-rendered fallback link.
  }
}

export function productReturnForEntry(handle: string): string | undefined {
  const entry = window.history.state?.[entryKey];
  if (entry?.handle === handle && shopPath(entry.href)) return entry.href;

  try {
    const raw = sessionStorage.getItem(pendingKey);
    if (!raw) return;
    const pending = JSON.parse(raw);
    if (pending.handle !== handle) return;
    sessionStorage.removeItem(pendingKey);
    if (!shopPath(pending.href) || Date.now() - pending.createdAt > 60_000) return;

    // Associate the source with this visit rather than every future visit to the product.
    window.history.replaceState({ ...window.history.state, [entryKey]: pending }, '');
    return pending.href;
  } catch {
    return;
  }
}
