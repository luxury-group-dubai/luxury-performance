"use client";
import { LogoOnPaperFilter } from './logo-on-paper-filter';
import { ActionLabel } from '@/components/action-label';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ActionArrow } from '@/components/action-arrow';
import Link from 'next/link';
import { HeaderSearch } from './header-search';
import { CartButton } from './shop/cart-provider';
import { HomeLink } from './home-link';
import { BrandLogo } from './brand-logo';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { inStockShopPath } from '@/lib/shop/taxonomy';
import { brandMenu, limitedStock, usedParts } from '@/lib/shop-navigation';
import styles from './header-menus.module.css';
import { MenuCards, MenuLogo } from './shop-menu-cards';
import dynamic from 'next/dynamic';
import { SocialLinks } from './social-links';
import { contact, showHomeScrollFeatures } from '@/lib/content';
import { hasPartnerHeroOverlay } from '@/lib/brand-hero-images';
import { lockOverlayScroll } from '@/lib/overlay-scroll-lock';
import type { PreviewShopTab } from '@/app/preview/shop/navigation';

import { PreviewShopMenu } from './preview-shop-menu';

const VehicleMenu = dynamic(() => import('./vehicle-menu').then(module => module.VehicleMenu), { loading: () => <p role="status">Loading vehicles…</p> });

type ShopMenu = PreviewShopTab;
const SHOP_HOVER_OPEN_DELAY = 160;
const menus = [{ key: 'brands' as const, label: 'Upgrades' }, { key: 'vehicles' as const, label: 'Brands' }];
const primaryLinks = [
  { name: 'UPGRADES', href: '/upgrades' },
  { name: 'BRANDS', href: '/brands' },
  { name: 'ABOUT', href: '/about' },
  { name: 'NEWS', href: '/news' },
];
const fullMenuLinks = [
  { name: 'HOME', href: '/' },
  ...primaryLinks,
  { name: 'CONTACT', href: '/contact' },
];
function BrandMenu({ close }: { close: () => void }) {
  return <>
    <MenuCards items={brandMenu} close={close} logoOnly />
    <div className={styles.stockArea}>
      <span className={styles.stockLabel}>From our stock</span>
      <div className={styles.stockChoices}>{[usedParts, limitedStock].map(item => <Link key={item.name} href={item.href} onClick={close} className={styles.stockLink}>
        <span className={styles.stockMark}><MenuLogo item={item}/></span>
        <span>{item.name}<small>{item.note}</small></span><ArrowUpRight size={16}/>
      </Link>)}</div>
    </div>
  </>;
}
function ShopContents({ selected, select, prefix, close, dismiss, label }: { selected: ShopMenu; select: (value: ShopMenu) => void; prefix: string; close: () => void; dismiss?: () => void; label?: string }) {
  return <>
    <div className={styles.shopToolbar}>
      <div className={styles.shopBrowse}>
      {label && <span className={styles.shopLabel}>{label}</span>}
      <div className={styles.shopTabs} role="tablist" aria-label="Browse parts">
        {menus.map((menu, index) => <button key={menu.key} className={styles.shopTab} role="tab" id={`${prefix}-tab-${menu.key}`} aria-controls={`${prefix}-panel-${menu.key}`} aria-selected={selected === menu.key} tabIndex={selected === menu.key ? 0 : -1} onClick={() => select(menu.key)} onKeyDown={event => {
          let next = index;
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = 1 - index;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = menus.length - 1;
          else return;
          event.preventDefault(); select(menus[next].key);
          document.getElementById(`${prefix}-tab-${menus[next].key}`)?.focus();
        }}>{menu.label}</button>)}
      </div>
      </div>
      <div className={styles.shopActions}>
        <Link className={`${styles.shopAll} action-secondary`} href={inStockShopPath} onClick={close}>All in stock <ActionArrow/></Link>
        <Link className={`${styles.shopAll} action-secondary`} href="/shop" onClick={close}>View all parts <ActionArrow/></Link>
        {dismiss && <button className={styles.close} aria-label="Close shop" onClick={dismiss}><X size={19}/></button>}
      </div>
    </div>
    {menus.map(menu => <div key={menu.key} id={`${prefix}-panel-${menu.key}`} role="tabpanel" aria-labelledby={`${prefix}-tab-${menu.key}`} hidden={selected !== menu.key} data-shop-category={menu.key}>
      {selected === menu.key && (menu.key === 'brands' ? <BrandMenu close={close}/> : <VehicleMenu close={close}/>)}
    </div>)}
  </>;
}
export function Header() {
  const [open, setOpen] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);
  const [shopMenu, setShopMenu] = useState<ShopMenu | null>(null);
  const [shopClosing, setShopClosing] = useState(false);
  const [glassHandoff, setGlassHandoff] = useState(false);
  const [mobileSection, setMobileSection] = useState<ShopMenu>('brands');
  const pathname = usePathname();
  const previewNavigation = true;
  const isShopRoute = pathname === '/shop' || pathname.startsWith('/shop/');
  const isShop = isShopRoute || pathname === '/studio/capristo';
  const isNews = pathname === '/news' || pathname.startsWith('/news/');
  const pinUntilFooter = isShopRoute || isNews || pathname.startsWith('/products/');
  const partnerSlug = /^\/upgrades\/([^/]+)$/.exec(pathname)?.[1];
  const overlaysHero = pathname === '/' || pathname === '/about' || pathname === '/novitec-12cilindri-n-largo' || Boolean(partnerSlug && hasPartnerHeroOverlay(partnerSlug));
  const isContact = pathname === '/contact';
  const solidSurface = !overlaysHero && !isContact;
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);
  const shopGlass = useRef<HTMLDivElement>(null);
  const shopTrigger = useRef<HTMLButtonElement>(null);
  const shopPinned = useRef(false);
  const shopMenuRef = useRef(shopMenu);
  useLayoutEffect(() => { shopMenuRef.current = shopMenu; }, [shopMenu]);
  const hoverOpen = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverClose = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelHoverOpen = useCallback(() => {
    if (hoverOpen.current === null) return;
    clearTimeout(hoverOpen.current);
    hoverOpen.current = null;
  }, []);
  const cancelHoverClose = useCallback(() => {
    if (hoverClose.current === null) return;
    clearTimeout(hoverClose.current);
    hoverClose.current = null;
  }, []);
  const closeShop = useCallback(() => {
    cancelHoverOpen();
    cancelHoverClose();
    shopPinned.current = false;
    if (!shopMenuRef.current) { setShopClosing(false); return; }
    if (header.current?.classList.contains('is-scrolled')) setGlassHandoff(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setShopMenu(null);
    else setShopClosing(true);
  }, [cancelHoverOpen, cancelHoverClose]);
  useEffect(() => { if (!shopClosing) return; const timer = window.setTimeout(() => { setShopMenu(null); setShopClosing(false); }, 440); return () => window.clearTimeout(timer); }, [shopClosing]);
  const close = () => { setOpen(false); setMenuClosing(false); closeShop(); };
  const dismissMenu = () => {
    if (header.current?.classList.contains('is-scrolled')) setGlassHandoff(true);
    setOpen(false);
    setMenuClosing(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  useEffect(() => { if (!glassHandoff || menuClosing || shopClosing) return; const timer = window.setTimeout(() => setGlassHandoff(false), 80); return () => window.clearTimeout(timer); }, [glassHandoff, menuClosing, shopClosing]);
  useEffect(() => { if (!menuClosing) return; const timer = window.setTimeout(() => setMenuClosing(false), 440); return () => window.clearTimeout(timer); }, [menuClosing]);

  function openShopOnHover(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || open) return;
    cancelHoverClose();
    if (shopMenuRef.current) {
      setShopClosing(false);
      return;
    }
    cancelHoverOpen();
    hoverOpen.current = setTimeout(() => {
      hoverOpen.current = null;
      setShopMenu(current => current ?? 'brands');
    }, SHOP_HOVER_OPEN_DELAY);
  }

  function scheduleShopClose(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    cancelHoverOpen();
    if (shopPinned.current) return;
    const next = event.relatedTarget;
    if (next instanceof Node && (shopTrigger.current?.contains(next) || dropdown.current?.contains(next))) return;
    cancelHoverClose();
    // Give the pointer time to cross the space between the trigger and panel.
    hoverClose.current = setTimeout(() => {
      hoverClose.current = null;
      if (!shopPinned.current && !dropdown.current?.contains(document.activeElement)) closeShop();
    }, 180);
  }

  function toggleShop() {
    if (shopMenu && shopPinned.current) {
      closeShop();
      return;
    }
    cancelHoverOpen();
    cancelHoverClose();
    shopPinned.current = true;
    setShopClosing(false);
    setShopMenu(current => current ?? 'brands');
  }

  useEffect(() => cancelHoverOpen, [pathname, cancelHoverOpen]);
  useEffect(() => cancelHoverClose, [cancelHoverClose]);
  // Share the footer boundary with the floating Back to top link on every page.
  useLayoutEffect(() => {
    const nav = header.current;
    const main = document.getElementById('main');
    if (!nav || !main) return;

    const observer = new IntersectionObserver(([entry]) => {
      nav.toggleAttribute('data-at-footer', !entry.isIntersecting);
    }, { rootMargin: `-${nav.offsetHeight}px 0px 0px` });
    observer.observe(main);
    return () => {
      observer.disconnect();
      nav.removeAttribute('data-at-footer');
    };
  }, []);

  // React rewrites className when a menu changes; restore the scroll state before paint.
  useLayoutEffect(() => {
    const nav = header.current;
    if (!nav) return;
    if (nav.dataset.compact) nav.classList.toggle('is-scrolled', nav.dataset.compact === 'true');
    if (nav.dataset.pastHero) nav.classList.toggle('is-past-hero', nav.dataset.pastHero === 'true');
    if (nav.dataset.partnerBrowsing) nav.classList.toggle('is-over-partner-browsing', nav.dataset.partnerBrowsing === 'true');
  });
  useLayoutEffect(() => {
    let frame = 0;
    let directionAnchor = window.scrollY;
    const filmMotion = showHomeScrollFeatures && pathname === '/' ? window.matchMedia('(prefers-reduced-motion: no-preference)') : null;
    let purosangueStage: HTMLElement | null = null;
    let exhaustStage: HTMLElement | null = null;
    const nav = header.current;
    if (!nav) return;
    const update = () => {
      frame = 0;
      // Read layout before changing classes or custom properties.
      const y = window.scrollY;
      const hero = overlaysHero ? document.querySelector('[data-header-hero], [data-home-hero]') : null;
      // A pinned hero ends where the following section covers it.
      const edge = hero?.getAttribute('data-header-hero') === 'end' ? 'top' : 'bottom';
      const heroBottom = hero?.getBoundingClientRect()[edge] ?? 0;
      const headerHeight = nav.offsetHeight;
      const partnerBrowsing = pathname === '/upgrades/capristo' || pathname === '/upgrades/gintani'
        ? document.querySelector('[data-partner-browsing]')?.getBoundingClientRect()
        : undefined;
      let filmPinned = false;
      if (filmMotion?.matches) {
        if (!purosangueStage?.isConnected) purosangueStage = document.querySelector('#purosangue [data-film-stage]');
        if (!exhaustStage?.isConnected) exhaustStage = document.querySelector('#valvetronic-exhaust [data-film-stage]');
        // The car pins below the header. The exhaust pins at the viewport edge.
        filmPinned = (!!purosangueStage && Math.abs(purosangueStage.getBoundingClientRect().top - headerHeight) < 1)
          || (!!exhaustStage && Math.abs(exhaustStage.getBoundingClientRect().top) < 1);
      }
      const heroFade = Math.min(1, Math.max(0, (heroBottom - headerHeight) / 180));
      const hidden = nav.classList.contains('is-scroll-hidden');
      nav.toggleAttribute('data-over-film', filmPinned);
      if (pinUntilFooter || filmPinned || y <= Math.max(headerHeight * 2, 160)) {
        nav.classList.remove('is-scroll-hidden');
        directionAnchor = y;
      } else if (hidden) {
        directionAnchor = Math.max(directionAnchor, y);
        if (directionAnchor - y >= 24) {
          nav.classList.remove('is-scroll-hidden');
          directionAnchor = y;
        }
      } else {
        directionAnchor = Math.min(directionAnchor, y);
        if (y - directionAnchor >= 100) {
          nav.classList.add('is-scroll-hidden');
          directionAnchor = y;
        }
      }
      nav.style.setProperty('--glass-progress', String(Math.min(1, Math.max(0, y / 160))));
      const scrolled = y > 32;
      nav.dataset.compact = String(scrolled);
      nav.classList.toggle('is-scrolled', scrolled);
      const pastHero = overlaysHero && y > 32 && hero !== null && heroBottom <= headerHeight;
      const overPartnerBrowsing = !!partnerBrowsing && partnerBrowsing.top <= headerHeight && partnerBrowsing.bottom > headerHeight;
      nav.dataset.pastHero = String(pastHero);
      nav.dataset.partnerBrowsing = String(overPartnerBrowsing);
      nav.classList.toggle('is-past-hero', pastHero);
      nav.classList.toggle('is-over-partner-browsing', overPartnerBrowsing);
      nav.style.setProperty('--hero-fade-opacity', String(heroFade));
      nav.style.setProperty('--hero-glass-progress', String(1 - heroFade));
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    filmMotion?.addEventListener('change', scroll);
    // The homepage CSS already describes the unscrolled header. Restored positions
    // and other routes still need their current geometry applied immediately.
    if (pathname !== '/' || window.scrollY > 0) update();
    else {
      header.current?.style.setProperty('--glass-progress', '0');
      header.current?.style.setProperty('--hero-fade-opacity', '1');
      header.current?.style.setProperty('--hero-glass-progress', '0');
      nav.dataset.compact = 'false';
      nav.dataset.pastHero = 'false';
      nav.dataset.partnerBrowsing = 'false';
      nav.classList.remove('is-scrolled', 'is-past-hero', 'is-over-partner-browsing');
    }
    window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', scroll);
    return () => {
      cancelAnimationFrame(frame);
      filmMotion?.removeEventListener('change', scroll);
      nav.removeAttribute('data-over-film');
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      nav.classList.remove('is-scroll-hidden');
    };
  }, [pathname, overlaysHero, pinUntilFooter]);
  useLayoutEffect(() => {
    const nav = header.current;
    const content = dropdown.current;
    if (!shopMenu || !nav || !content) return;
    const measure = () => {
      if (shopGlass.current) shopGlass.current.style.height = `${nav.offsetHeight + content.offsetHeight}px`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [shopMenu]);
  useEffect(() => {
    if (!shopMenu) return;
    const outside = (event: PointerEvent) => { if (!header.current?.contains(event.target as Node)) closeShop(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { closeShop(); shopTrigger.current?.focus(); } };
    const focus = (event: FocusEvent) => { if (!header.current?.contains(event.target as Node)) closeShop(); };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', key); document.addEventListener('focusin', focus);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key); document.removeEventListener('focusin', focus); };
  }, [shopMenu, closeShop]);
  useEffect(() => {
    const mq = matchMedia('(min-width: 1101px)');
    const change = () => { setOpen(false); closeShop(); };
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, [closeShop]);
  useEffect(() => {
    if (!open) return;
    // Closing an overlay must not restore a previously hidden header.
    header.current?.classList.remove('is-scroll-hidden');
    const unlockScroll = lockOverlayScroll();
    const background = Array.from(document.querySelectorAll<HTMLElement>('#main, footer'));
    const previousInert = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    Array.from(panel.current?.querySelectorAll<HTMLElement>('a,button,summary') ?? []).find(element => element.getClientRects().length)?.focus({ preventScroll: true });
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { dismissMenu(); toggle.current?.focus({ preventScroll: true }); }
      if (event.key === 'Tab') {
        const controls = Array.from(panel.current?.querySelectorAll<HTMLElement>('a,button,summary') ?? []).filter(el => el.getClientRects().length);
        const elements = [toggle.current, ...controls].filter(Boolean) as HTMLElement[];
        const first = elements[0], last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => { unlockScroll(); background.forEach((element, index) => { element.inert = previousInert[index]; }); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <header ref={header} data-news-theme={isNews ? '' : undefined} className={`site-header ${isShop ? 'shop-site-header' : ''} ${overlaysHero ? 'hero-header' : ''} ${isContact ? 'contact-header' : ''} ${isNews ? styles.newsHeader : ''} ${styles.header} ${solidSurface ? `solid-header ${styles.previewHeader}` : ''} ${open || menuClosing || shopMenu ? 'menu-is-open' : ''} ${open || menuClosing ? 'full-menu-is-open' : shopMenu ? 'shop-menu-is-open' : ''} ${menuClosing ? 'full-menu-is-closing' : ''} ${glassHandoff ? 'glass-handoff' : ''}`}>
      <button ref={toggle} className={`menu-toggle ${styles.burger}`} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="full-navigation" onClick={() => {
        if (open) dismissMenu();
        else {
          setMenuClosing(false);
          setOpen(true);
        }
        setShopMenu(null);
        setShopClosing(false);
        cancelHoverOpen();
        cancelHoverClose();
        shopPinned.current = false;
        setMobileSection('brands');
      }}><span aria-hidden="true"><i/><i/></span></button>
      <nav aria-label="Main navigation" inert={open || menuClosing} className={`desktop-nav ${styles.desktop}`}>
        <div className={styles.menuGroup}>
          {previewNavigation ? <span className={styles.previewShopTrigger} onPointerEnter={openShopOnHover} onPointerLeave={scheduleShopClose}>
            <Link href="/shop" onClick={close} aria-current={isShopRoute ? 'page' : undefined}>SHOP</Link>
            <button ref={shopTrigger} className={styles.trigger} aria-label="Open shop shortcuts" aria-expanded={Boolean(shopMenu)} aria-controls="shop-menu" onClick={toggleShop} onKeyDown={event => {
              if (event.key !== 'ArrowDown') return;
              event.preventDefault(); cancelHoverOpen(); cancelHoverClose(); shopPinned.current = true;
              setShopMenu(current => current ?? 'brands');
              requestAnimationFrame(() => dropdown.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
            }}><ChevronDown size={12} /></button>
          </span> : <button ref={shopTrigger} className={styles.trigger} aria-expanded={Boolean(shopMenu)} aria-controls="shop-menu"
            onPointerEnter={openShopOnHover} onPointerLeave={scheduleShopClose} onClick={toggleShop}
            onKeyDown={event => {
              if (event.key !== 'ArrowDown') return;
              event.preventDefault();
              cancelHoverOpen();
              cancelHoverClose();
              shopPinned.current = true;
              setShopMenu(current => current ?? 'brands');
              requestAnimationFrame(() => dropdown.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
            }}>SHOP<ChevronDown size={12}/></button>}
          {shopMenu && <div inert={shopClosing} aria-hidden={shopClosing || undefined} className={`${styles.dropdown} ${shopClosing ? "shop-dropdown-closing" : ""} ${previewNavigation ? styles.previewDropdown : ''}`} id="shop-menu" ref={dropdown} onPointerEnter={cancelHoverClose} onPointerLeave={scheduleShopClose}>
            {previewNavigation ? <PreviewShopMenu paper={isNews} selected={shopMenu} select={setShopMenu} close={close} dismiss={() => { closeShop(); shopTrigger.current?.focus(); }} /> : <ShopContents selected={shopMenu === 'stock' ? 'brands' : shopMenu} select={setShopMenu} prefix="desktop-shop" close={close} dismiss={() => { closeShop(); shopTrigger.current?.focus(); }}/> }
            <div className={styles.menuFooter}>
              <Link className="action-secondary" href="/upgrades" onClick={close}>Explore upgrade brands <ActionArrow size={15}/></Link>
              <Link className="action-secondary" href="/contact" onClick={close}>Need help with fitment? <ActionArrow size={15}/></Link>
            </div>
          </div>}
        </div>
        {primaryLinks.map(link => <Link key={link.href} href={link.href} onClick={close} aria-current={pathname === link.href ? 'page' : undefined}>{link.name}</Link>)}
      </nav>
      <HomeLink inert={open} className="brand" onClick={close} aria-label="Luxury Performance home">
        <BrandLogo loading="eager" wordmark={false} tone={isNews ? 'black' : 'white'} />
      </HomeLink>
      <div inert={open || menuClosing} className={`header-shop-actions ${styles.actions}`}>
        <div className={styles.utilityActions}>
          <HeaderSearch onOpen={close} preview={previewNavigation}/>
          <span onClick={close}><CartButton/></span>
        </div>
        <Link className="header-contact" href="/contact" onClick={close}><ActionLabel>CONTACT</ActionLabel> <ActionArrow/></Link>
      </div>
      {isNews && <LogoOnPaperFilter id="news-logo-on-paper" />}
    </header>
    {shopMenu && <div ref={shopGlass} className={`navigation-glass-surface navigation-shop-glass ${shopClosing ? "shop-glass-closing" : ""} ${styles.shopGlass}`} aria-hidden="true" />}
    {(open || menuClosing) && <div className={`navigation-glass-surface navigation-full-glass ${menuClosing ? "navigation-glass-closing" : ""}`} aria-hidden="true" />}
    {(open || menuClosing) && <div inert={menuClosing} aria-hidden={menuClosing || undefined} ref={panel} className={`mobile-menu ${menuClosing ? "navigation-menu-closing" : ""} ${styles.mobile} ${previewNavigation ? styles.previewMobile : ''}`} id="full-navigation"><nav aria-label="Full navigation"><div className={styles.fullShop}>
      {previewNavigation ? <PreviewShopMenu paper={isNews} selected={mobileSection} select={setMobileSection} close={close} fullNavigation /> : <ShopContents selected={mobileSection === 'stock' ? 'brands' : mobileSection} select={setMobileSection} prefix="full-shop" close={close} label="SHOP"/>}
      </div><div className={styles.mobileLinks}>{!previewNavigation && <span className={styles.sectionLabel}>Explore Luxury Performance</span>}{fullMenuLinks.map(link => <Link key={link.href} href={link.href} onClick={close} aria-current={pathname === link.href ? 'page' : undefined}>{link.name}<ArrowUpRight size={20}/></Link>)}
      </div>
    </nav><div className={styles.menuDetails}>
      <p className={styles.menuMotto}>BEYOND ORDINARY.</p>
      <a className={`${styles.menuAddress} action-secondary`} href={contact.maps} target="_blank" rel="noopener noreferrer">4th Street, Al Quoz Industrial 3<br/>Dubai, United Arab Emirates <ActionArrow size={12} /><span className="sr-only"> (opens in a new tab)</span></a>
      <SocialLinks/>
    </div></div>}
  </>;
}
