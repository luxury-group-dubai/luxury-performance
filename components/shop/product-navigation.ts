export const featuredReturnHref = '/#featured-products';
export const collectiblesReturnHref = '/#collectibles';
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

export function cataloguePosition(): Position | undefined {
  const position = returnPosition(window.location.pathname + window.location.search + window.location.hash);
  if (Number.isSafeInteger(position?.end) && Number.isFinite(position.scroll)) return position;
}

export function featuredPosition(href = featuredReturnHref): { slug: string; left: number } | undefined {
  const position = returnPosition(href);
  if (typeof position?.slug === 'string' && Number.isFinite(position.left)) return position;
}

function shopPath(value: unknown): value is string {
  if (typeof value === 'string' && /^\/collectibles(?:[?#]|$)/.test(value) && !value.includes('\\')) return true;
  if (value === featuredReturnHref || value === collectiblesReturnHref) return true;
  return typeof value === 'string' && !value.includes('\\') &&
    (/^\/(?:in-stock|search|brands\/(?:valvetronic|capristo|gintani|fi-exhaust)|brands\/techart(?:\/(?:911|cayenne))?|brands\/novitec(?:\/(?:ferrari|mclaren|rolls-royce)(?:\/[a-z0-9-]+){0,2}|\/lamborghini(?:\/[a-z0-9-]+){0,3})?)(?:[?#]|$)/.test(value) || /^\/categories\/[a-z0-9-]+(?:[?#]|$)/.test(value) || /^\/shop(?:[/?#]|$)/.test(value) || /^\/vehicles(?:\/[a-z0-9-]+){1,3}(?:[?#]|$)/.test(value));
}

export function rememberProductReturn(handle: string, fallback?: string) {
  const current = window.location.pathname + window.location.search + window.location.hash;
  const href = window.location.pathname !== '/' && shopPath(current) ? current : fallback;
  if (!shopPath(href)) return;
  try {
    const end = Number(document.querySelector<HTMLElement>('#parts [data-catalogue-end]')?.dataset.catalogueEnd);
    const rail = href === collectiblesReturnHref ? document.getElementById('collectibles-row')
      : href === featuredReturnHref && document.querySelector<HTMLElement>('[data-featured-category]');
    const position = rail
      ? { href, slug: rail.dataset.featuredCategory ?? 'collectibles', left: rail.scrollLeft }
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
