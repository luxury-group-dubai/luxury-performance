import Image from 'next/image';
import type { ReactNode } from 'react';
import type { ShopSearchDestination } from '@/app/preview/shop/search';
import { MenuLogo } from '@/components/shop-menu-cards';
import { ManufacturerLogo } from './manufacturer-logo';
import styles from './search-destination-label.module.css';

export function SearchDestinationLabel({ item, preferEmblem }: { item: ShopSearchDestination; preferEmblem?: boolean }) {
  if (item.make && preferEmblem) return <VehicleSearchResultLabel make={item.make} name={item.logoName ?? item.name}>
    {item.name}{item.note && <small>{item.note}</small>}
  </VehicleSearchResultLabel>;

  return <span className={styles.identity}>
    {(item.make || item.artwork) && <span className={styles.logo} aria-hidden="true">
      {item.make ? <ManufacturerLogo make={item.make} name={item.logoName ?? item.name} /> : <MenuLogo reveal item={{ name: item.logoName ?? item.name, href: item.href, artwork: item.artwork }} />}
    </span>}
    <span className={styles.copy}>{item.name}{item.note && <small>{item.note}</small>}</span>
  </span>;
}

export function VehicleSearchResultLabel({ make, name, children }: { make: string; name: string; children: ReactNode }) {
  return <span className={styles.identity}>
    <span className={styles.logo} data-emblem aria-hidden="true">
      <ManufacturerLogo make={make} name={name} preferEmblem />
    </span>
    <span className={styles.copy}>{children}</span>
  </span>;
}

export function SearchResultPhoto({ src, product, children }: { src?: string; product?: boolean; children: ReactNode }) {
  return <span className={styles.identity}>
    {src && <span className={`${styles.logo} ${styles.photo}`} data-product={product || undefined} aria-hidden="true">
      <Image src={src} alt="" width={88} height={44} sizes="88px" />
    </span>}
    <span className={styles.copy}>{children}</span>
  </span>;
}
