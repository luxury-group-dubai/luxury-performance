'use client';

import type { ComponentProps } from 'react';
import Link from 'next/link';
import { productHref } from '@/lib/shop/routes';
import { rememberProductReturn } from './product-navigation';

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  handle: string;
  href?: string;
  from?: string;
  productBasePath?: string;
};

export function ShopProductLink({ handle, from, href, productBasePath = '/products', ...props }: Props) {
  if (productBasePath !== '/products') return <Link {...props} href={`${productBasePath}/${handle}`} />;

  return <Link {...props} href={href ?? productHref(handle, from)} onNavigate={() => rememberProductReturn(handle, from)} />;
}
