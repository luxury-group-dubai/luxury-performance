'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Clock3, Search, X } from './icons';
import { lockOverlayScroll } from '@/lib/overlay-scroll-lock';
import { MoneyAmount } from './shop/money-amount';
import { ShopProductLink } from './shop/shop-product-link';
import { CatalogThumbnail } from './shop/catalog-thumbnail';
import { SearchDestinationLabel } from './shop/search-destination-label';
import type { FeaturedStockItem } from '@/lib/shop/featured-stock';
import type { Money, Photo } from '@/lib/shop/types';
import type { searchDirectory } from '@/app/preview/shop/search';
import { previewSearchHref, previewSearchPath } from '@/app/preview/shop/search-navigation';
import s from './header-search-dialog.module.css';

type Part = { title: string; handle: string; image: Photo | null; price: Money; available: boolean; used: boolean; unit?: string };
type Reply = ReturnType<typeof searchDirectory> & { products: Part[]; total: number };
const suggestions = ['Ferrari 12Cilindri', 'Porsche 911', 'NOVITEC', 'Huracán exhaust', 'Carbon fibre'];
const historyKey = 'lxp:recent-searches';

function savedQueries(): string[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(historyKey) ?? '[]');
    if (Array.isArray(saved)) return saved.filter(term => typeof term === 'string').slice(0, 3);
  } catch { /* Storage is optional. */ }
  return [];
}

export function HeaderSearchDialog({ onClose, onNavigate }: { onClose: () => void; onNavigate: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(savedQueries);
  const [stock, setStock] = useState<FeaturedStockItem[] | null>(null);
  const [result, setResult] = useState<{ query: string; data?: Reply }>();
  const term = query.trim();
  const searching = term.length >= 2;
  const current = searching && result?.query === term ? result : undefined;
  const reply = current?.data;
  const href = previewSearchHref(term);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const unlock = lockOverlayScroll();
    modal.showModal();
    input.current?.focus({ preventScroll: true });
    // Mobile keyboards shrink the visual viewport without changing 100dvh on iOS.
    const viewport = window.visualViewport;
    function resize() {
      if (viewport) modal.style.setProperty('--visible-height', viewport.height + 'px');
    }
    resize();
    viewport?.addEventListener('resize', resize);
    return () => {
      viewport?.removeEventListener('resize', resize);
      modal.close();
      unlock();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/featured-stock', { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(items => { if (!controller.signal.aborted) setStock(items); })
      .catch(() => { if (!controller.signal.aborted) setStock([]); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch('/api/search?q=' + encodeURIComponent(term), { signal: controller.signal });
        if (!response.ok) throw new Error('Unavailable');
        const data: Reply = await response.json();
        if (!controller.signal.aborted) setResult({ query: term, data });
      } catch {
        if (!controller.signal.aborted) setResult({ query: term });
      }
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [term, searching]);

  function persist(terms: string[]) {
    try { sessionStorage.setItem(historyKey, JSON.stringify(terms)); } catch { /* Private browsing */ }
  }
  function visit() {
    if (searching) persist([term, ...recent.filter(t => t.toLowerCase() !== term.toLowerCase())].slice(0, 3));
    onNavigate();
  }
  function change(value: string) {
    setQuery(value);
    input.current?.focus();
  }
  function navigate(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const targets = [input.current!, ...event.currentTarget.querySelectorAll<HTMLElement>('[data-choice]')];
      const index = targets.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      targets[(index + delta + targets.length) % targets.length].focus();
    } else if (event.target !== input.current && event.key.length === 1 && event.key !== ' ') {
      event.preventDefault();
      change(query + event.key);
    }
  }

  const groups = [
    { label: 'Vehicles', items: reply?.vehicles.slice(0, 4) },
    { label: 'Brands', items: reply?.brands },
    { label: 'Categories', items: reply?.categories },
  ].filter(group => group.items?.length);
  const parts = reply?.products.slice(0, 4) ?? [];
  const showSide = !searching || groups.length > 0;
  const showParts = !searching || parts.length > 0;
  const suggest = (value: string, past = false) => <button key={value} data-choice className={s.choice} onClick={() => change(value)}>
    {past ? <Clock3 size={17}/> : <Search size={16}/>}<span>{value}</span><ArrowUpRight size={15}/>
  </button>;

  return <dialog ref={dialog} className={s.dialog} aria-label="Search Luxury Performance" data-lenis-prevent
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }} onKeyDown={navigate}>
    <div className={s.frame}>
      <form role="search" className={s.bar} action={previewSearchPath} onSubmit={event => {
        event.preventDefault();
        event.stopPropagation();
        if (!searching) return;
        visit();
        router.push(href);
      }}>
        <Search size={25} aria-hidden/>
        <input ref={input} aria-label="Search vehicles, brands, parts or part numbers" placeholder="Search parts, cars or brands…"
          type="search" name="q" autoComplete="off" enterKeyHint="search" spellCheck={false}
          maxLength={100} value={query} onChange={event => setQuery(event.target.value)}/>
        {query && <button type="button" aria-label="Clear search" className={s.clear} onClick={() => change('')}><X size={17}/></button>}
        <button type="button" aria-label="Close search" className={s.close} onClick={onClose}><kbd>Esc</kbd><span>Cancel</span></button>
      </form>
      <div key={searching ? term : ''} className={s.body} data-split={showSide && showParts || undefined} data-compact={searching && !!current && !showSide && parts.length < 3 || undefined}>
        {!searching ? <aside>
          {recent.length > 0 && <section>
            <div className={s.label}>Recent searches<button onClick={() => { persist([]); setRecent([]); }}>Clear</button></div>
            {recent.map(value => suggest(value, true))}
          </section>}
          <section><h2 className={s.label}>Suggested searches</h2>
            {suggestions.filter(value => !recent.includes(value)).slice(0, recent.length ? 3 : 5).map(value => suggest(value))}
          </section>
        </aside> : showSide && <aside>
          {groups.map(group => <section key={group.label}>
            <h2 className={s.label}>{group.label}</h2>
            {group.items?.map(item => <Link key={item.href} href={item.href} prefetch={false} data-choice onClick={visit} className={s.destination}>
              <SearchDestinationLabel item={item} preferEmblem/><ArrowUpRight size={16}/>
            </Link>)}
          </section>)}
        </aside>}
        {showParts && <section>
          <div className={s.label}>{searching ? 'Parts' : 'Featured in stock'}
            {!searching && <IntentLink href="/in-stock" onClick={visit} data-choice>View all <ArrowUpRight size={13}/></IntentLink>}
          </div>
          {!searching && !stock && <div className={s.loading} role="status">Loading available parts…</div>}
          {!searching && stock?.length === 0 && <p className={s.loading}>Browse available parts in the stock catalogue.</p>}
          {(searching ? parts : stock ?? []).map(part => {
            const featured = 'variant' in part;
            const photo = featured ? part.image : part.image?.url;
            return <ShopProductLink key={part.handle} handle={part.handle} data-choice className={s.part}
              prefetch={false} onClick={visit} href={featured ? '/products/' + part.handle + '?variant=' + part.variant : undefined}
              from={featured ? (part.used ? '/in-stock?stock_group=used' : '/in-stock') : href}>
              <span className={s.photo}>{photo ? <CatalogThumbnail src={photo} sizes="76px" alt=""/> : <Search size={20}/>}</span>
              <span className={s.details}>
                <span>{part.title}</span>
                <span className={s.price}>
                  {!featured && !part.available ? 'Sold out' : <>
                    {!featured && !part.used && 'From '}<MoneyAmount price={part.price}/>{part.unit && ' / ' + part.unit}
                  </>}
                  {part.used && <small>Used</small>}
                </span>
              </span>
              <ArrowUpRight size={17}/>
            </ShopProductLink>;
          })}
        </section>}
        {searching && !showSide && !showParts && <div className={s.status} role="status">
          {!current ? 'Searching…' : !reply ? 'Search is temporarily unavailable. Please try again.' : <>
            <strong>No matches for “{term}”</strong>Try a vehicle, brand or part number.
          </>}
        </div>}
        {reply && <span className="sr-only" role="status">{reply.total} matching {reply.total === 1 ? 'part' : 'parts'}</span>}
      </div>
      <div className={s.footer} data-results={!!reply?.total || undefined}>
        <span><kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>↵</kbd> Select</span>
        {reply?.total ? <IntentLink href={href} onClick={visit} data-choice>{reply.total === 1 ? 'View search results' : 'View all ' + reply.total + ' parts'} <ArrowRight size={16}/></IntentLink>
          : <span>Luxury Performance</span>}
      </div>
    </div>
  </dialog>;
}
