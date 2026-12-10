const pendingKey = 'lxp:product-return';
const entryKey = '__lxpProductReturn';

function shopPath(value: unknown): value is string {
  return typeof value === 'string' && /^\/shop(?:[/?#]|$)/.test(value) && !value.includes('\\');
}

export function rememberProductReturn(handle: string, fallback?: string) {
  const current = window.location.pathname + window.location.search + window.location.hash;
  const href = shopPath(current) ? current : fallback;
  if (!shopPath(href)) return;
  try {
    sessionStorage.setItem(pendingKey, JSON.stringify({ handle, href, createdAt: Date.now() }));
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
