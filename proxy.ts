import { NextResponse, type NextRequest } from 'next/server';
import { techartRedirect } from './lib/shop/techart-routes';
import { vehicleBrowseHref } from './lib/shop/routes';
import { lxpCategoryScope } from './lib/shop/lxp-categories';

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === '/partners/urban' || pathname === '/upgrades/urban') {
    return NextResponse.redirect(new URL('/shop/in-stock?stock_group=urban', request.url), 308);
  }
  const target = techartRedirect(pathname, searchParams);
  if (target) return NextResponse.redirect(new URL(target, request.url), 308);

  const category = lxpCategoryScope(pathname);
  if (category) {
    const destination = request.nextUrl.clone();
    const model = searchParams.get('model');
    destination.pathname = vehicleBrowseHref(category.make, model && /^[a-z0-9_-]+$/.test(model) ? model : undefined);
    destination.searchParams.delete('model');
    destination.searchParams.set('upgrade', category.category.slug);
    return NextResponse.redirect(destination, 308);
  }

  if (pathname === '/shop/vehicles' || pathname.startsWith('/shop/vehicles/')) {
    const destination = request.nextUrl.clone();
    destination.pathname = '/shop/brands' + pathname.slice('/shop/vehicles'.length);
    return NextResponse.redirect(destination, 308);
  }

  // The old NOVITEC story routes already redirect directly to their news articles.
  if ((pathname === '/partners' || pathname.startsWith('/partners/')) && !pathname.startsWith('/partners/novitec/stories/')) {
    const destination = request.nextUrl.clone();
    destination.pathname = '/upgrades' + pathname.slice('/partners'.length);
    return NextResponse.redirect(destination, 308);
  }

  return NextResponse.next();
}

export const config = { matcher: ['/shop', '/shop/techart/:path*', '/shop/vehicles/:path*', '/shop/brands/:make/upgrades/:category', '/partners/:path*', '/upgrades/techart', '/upgrades/urban'] };
