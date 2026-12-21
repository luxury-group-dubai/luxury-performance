'use client';

import Link from 'next/link';
import { useStockMenu } from './use-stock-menu';
import { ArrowUpRight } from './icons';
import { CatalogThumbnail } from './shop/catalog-thumbnail';
import { MoneyAmount } from './shop/money-amount';
import { ShopProductLink } from './shop/shop-product-link';
import s from './stock-menu.module.css';

export function StockMenu() {
  const { items, links } = useStockMenu();

  return <div className={s.menu}>
    <div className={s.links}>
      {links.map(item => <Link key={item.href} href={item.href} prefetch={false}>
        {item.label}<ArrowUpRight size={17} aria-hidden/>
      </Link>)}
    </div>
    {items?.length !== 0 && <section className={s.featured} aria-label="Featured in stock" aria-busy={!items}>
      <h3>Featured in stock</h3>
      <div className={s.products} data-lenis-prevent>
        {items ? items.map(item => <ShopProductLink key={item.handle} handle={item.handle}
          href={`/products/${item.handle}?variant=${item.variant}`}
          from={item.used ? '/in-stock?stock_group=used' : '/in-stock'} prefetch={false} className={s.product}>
          <div className={s.media}>
            <CatalogThumbnail src={item.image} alt="" sizes="(max-width: 1050px) 200px, (max-width: 1550px) 18vw, 280px"/>
            {item.used && <span>Used</span>}
          </div>
          <span className={s.title}>{item.title}</span>
          <span className={s.price}><MoneyAmount price={item.price}/>{item.unit && <small> / {item.unit}</small>}</span>
        </ShopProductLink>) : [0, 1, 2].map(i => <div key={i} className={s.placeholder} aria-hidden/>)}
      </div>
    </section>}
  </div>;
}
