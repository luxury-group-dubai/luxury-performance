import { NextResponse, type NextRequest } from 'next/server';
import { capristoRedirect } from './lib/shop/capristo-retired';
import { directoryRedirect } from './lib/shop/directory-redirect';

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const target = capristoRedirect(pathname, searchParams) ?? directoryRedirect(pathname, searchParams);
  return target ? NextResponse.redirect(new URL(target, request.url), 308) : NextResponse.next();
}

export const config = {
  matcher: ['/products/:handle', '/vehicles/:make/:model/:version', '/shop', '/shop/novitec/ferrari/:path*', '/shop/novitec/lamborghini/:path*', '/shop/novitec/mclaren/:path*', '/shop/novitec/rolls-royce/:path*', '/shop/techart/:path*', '/shop/vehicles/:path*', '/shop/brands/:path*',
    '/shop/collectibles', '/shop/in-stock', '/partners/:path*', '/upgrades/:path*', '/brands/:path*'],
};
