'use client';

import type { ComponentProps } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { productCardHrefs } from '@/lib/shop/routes';

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  handle: string;
  from?: string;
  productBasePath?: string;
};

export function ShopProductLink({ handle, from, productBasePath = '/products', ...props }: Props) {
  const router = useRouter();
  const previewHref = `${productBasePath}/${handle}`;
  const { href, destination } = productBasePath === '/products'
    ? productCardHrefs(handle, from)
    : { href: previewHref, destination: previewHref };

  return <Link {...props} href={href} prefetch={href === destination ? props.prefetch : false} onNavigate={href === destination ? undefined : event => {
    event.preventDefault();
    router.push(destination, { scroll: props.scroll });
  }} />;
}
