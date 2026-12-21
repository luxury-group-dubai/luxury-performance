import Link from 'next/link';
import { useLayoutEffect, type ReactNode } from 'react';
import { notFound, usePathname, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from '@/components/icons';
import { cataloguePosition } from '@/components/shop/product-navigation';
import { cataloguePage, pageHref, pageNumbers, pageSize } from '@/lib/shop/catalogue-pages';
import shop from '../preview/novitec-shop/preview.module.css';
import s from './vehicle-results.module.css';

type Props = {
  total: number;
  serverPage?: number;
  children: (start: number, end: number) => ReactNode;
};

export function ProductPages({ total, serverPage, children }: Props) {
  const path = usePathname();
  const params = useSearchParams();
  const page = serverPage ?? cataloguePage(params.get('page'));
  const pages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, total);

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      const position = cataloguePosition();
      if (!position) {
        // A streamed catalogue can mount after the browser tried to follow the finder link.
        if (window.location.hash === '#parts' && window.scrollY === 0) {
          document.getElementById('parts')?.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
        return;
      }
      const event = new CustomEvent('lxp:scroll-to', { detail: position.scroll, cancelable: true });
      if (window.dispatchEvent(event)) window.scrollTo({ top: position.scroll, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [path, params]);

  if (page > pages) notFound();

  function link(number: number, content: ReactNode, label: string) {
    if (number < 1 || number > pages) return <span aria-hidden="true">{content}</span>;
    const href = pageHref(path, params.toString(), number);
    return <Link key={number} href={href} prefetch={false} scroll={false} aria-label={label}
      onNavigate={event => {
        // Categories load a page from the server. Other listings already have every matching card.
        if (serverPage === undefined) {
          event.preventDefault();
          window.history.pushState(null, '', href);
        }
        const parts = document.getElementById('parts');
        if (!parts) return;
        parts.focus({ preventScroll: true });
        const header = parseFloat(getComputedStyle(parts).scrollMarginTop);
        window.scrollBy({ top: parts.getBoundingClientRect().top - header, behavior: 'instant' });
      }}>{content}</Link>;
  }

  return <>
    <div className={shop.productGrid + ' ' + s.grid} data-catalogue-end={end}>
      {children(start, end)}
    </div>
    {pages > 1 && <nav className={s.pagination} aria-label="Product pages">
      <p aria-live="polite">{start + 1 === end
        ? <>Showing product {end} of {total}</>
        : <>Showing {start + 1}–{end} of {total} products</>}</p>
      <div>
        {link(page - 1, <ChevronLeft size={17} aria-hidden />, 'Previous page')}
        {pageNumbers(page, pages).map((number, index) => {
          if (number === null) return <span key={'gap-' + index} className={s.gap} aria-hidden="true">…</span>;
          if (number === page) return <span key={number} aria-current="page">{number}</span>;
          return link(number, number, 'Page ' + number);
        })}
        {link(page + 1, <ChevronRight size={17} aria-hidden />, 'Next page')}
      </div>
    </nav>}
  </>;
}
