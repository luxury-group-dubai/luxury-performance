'use client';

import { openDialog } from '@/lib/open-dialog';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, Menu, Search, ShoppingBag, X } from '@/components/icons';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { IntentLink } from '@/components/intent-link';
import { usePathname } from 'next/navigation';
import { lockOverlayScroll } from '@/lib/overlay-scroll-lock';
import { HomeLink } from './home-link';
import { LogoOnPaperFilter } from './logo-on-paper-filter';
import { hasPartnerHeroOverlay } from '@/lib/brand-hero-images';
import { useShopCart } from '@/components/shop/cart-provider';
import { CategoryMenu } from './category-menu';
import { ActionLabel } from './action-label';
import { WhatsAppIcon } from './whatsapp-icon';
import { SocialIcon } from './social-links';
import { contact, socialLinks } from '@/lib/content';
import { VehicleMenu } from './vehicle-menu';
import { DesktopBrandMenu, MobileBrandMenu } from './brand-menu';
import { HeaderSearch } from './header-search';
import { HeaderSearchDialog } from './header-search-dialog';
import type { VehicleChoices } from '@/app/preview/shop/vehicle-navigation';
import { StockMenu } from './stock-menu';
import s from './navigation.module.css';

const navigation = ['By Vehicle', 'By Brand', 'Categories', 'In Stock'];
const siteLinks = [
  {name: 'Shop', href: '/shop'}, {name: 'News', href: '/news'},
  {name: 'About', href: '/about'}, {name: 'Contact', href: '/contact'},
];

export function Header() {
  const pathname = usePathname();
  // Reset any open panel on navigation, including browser back and forward.
  return <Navigation key={pathname} pathname={pathname} />;
}

function Navigation({ pathname }: { pathname: string }) {
  const partner = /^\/brands\/([^/]+)$/.exec(pathname)?.[1];
  const overlay = ['/', '/preview/finder', '/about', '/novitec-12cilindri-n-largo'].includes(pathname)
    || Boolean(partner && hasPartnerHeroOverlay(partner));
  const news = pathname === '/news' || pathname.startsWith('/news/');
  const [models, setModels] = useState<VehicleChoices | null>(null);
  const cart = useShopCart();
  const [panel, setPanel] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const delay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const header = useRef<HTMLElement>(null);
  const sectionButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const menuBack = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = drawer.current;
    if (!mobile || !dialog) return;
    const unlock = lockOverlayScroll();
    openDialog(dialog);
    dialog.scrollTop = 0;
    return () => {
      dialog.close();
      unlock();
    };
  }, [mobile]);
  function close() { clearTimeout(delay.current); setPanel(''); setMobile(false); }
  const needsModels = panel === 'By Vehicle';
  useEffect(() => {
    if (!needsModels || models) return;
    const controller = new AbortController();
    fetch('/api/shop-navigation?finder=4', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Vehicle list unavailable');
        return response.json();
      })
      .then(data => { if (!controller.signal.aborted) setModels(data); })
      .catch(() => { if (!controller.signal.aborted) setModels({}); });
    return () => controller.abort();
  }, [needsModels, models]);

  useLayoutEffect(() => {
    const nav = header.current;
    const main = document.getElementById('main');
    if (!nav || !main) return;
    // On compact layouts, clear the header before the footer wordmark reaches it.
    // Recalculate the boundary on rotation and browser toolbar changes.
    const compact = matchMedia('(max-width: 1050px)');
    let observer: IntersectionObserver;
    let boundary = 0;
    const observeFooter = () => {
      const top = Math.max(nav.offsetHeight, compact.matches ? Math.round(window.innerHeight / 3) : 0);
      if (top === boundary) return;
      boundary = top;
      observer?.disconnect();
      observer = new IntersectionObserver(([entry]) => {
        nav.toggleAttribute('data-at-footer', !entry.isIntersecting && entry.boundingClientRect.top < 0);
      }, { rootMargin: `-${top}px 0px 0px` });
      observer.observe(main);
    };
    observeFooter();
    window.addEventListener('resize', observeFooter);
    const syncHeader = () => nav.toggleAttribute('data-scrolled', window.scrollY > 0);
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observeFooter);
      window.removeEventListener('scroll', syncHeader);
    };
  }, []);
  useEffect(() => {
    function outside(event: PointerEvent) { if (!header.current?.contains(event.target as Node)) close(); }
    const compact = matchMedia('(max-width:1050px)');
    compact.addEventListener('change', close);
    document.addEventListener('pointerdown', outside);
    return () => {
      clearTimeout(delay.current);
      compact.removeEventListener('change', close);
      document.removeEventListener('pointerdown', outside);
    };
  }, []);
  function openSearch() {
    clearTimeout(delay.current);
    if (!mobile) setPanel('');
    setSearchOpen(true);
  }
  function toggle(value: string) {clearTimeout(delay.current); setPanel(panel === value ? '' : value);}
  const directoryLink = panel === 'Categories'
    ? <IntentLink className={s.directory} href="/categories">View all categories <ArrowRight size={15}/></IntentLink>
    : null;

  useLayoutEffect(() => {
    if (!mobile || !drawer.current) return;
    drawer.current.scrollTop = 0;
    menuBack.current?.focus({preventScroll:true});
  }, [mobile, panel]);

  function backToMenu() {
    setPanel('Menu');
    requestAnimationFrame(() => sectionButtons.current[panel]?.focus({preventScroll:true}));
  }
  const contents = panel && panel !== 'Menu' && <>
    {panel === 'By Vehicle' ? (models && Object.keys(models).length
      ? <VehicleMenu models={models} pathname={pathname} paper={news} onBack={mobile ? backToMenu : undefined}/>
      : <div className={s.vehicleStatus}>
          {mobile && <button ref={menuBack} onClick={backToMenu}>Back to menu</button>}
          <p role="status">{models ? 'Vehicle list unavailable' : 'Loading vehicles…'}</p>
          <IntentLink href="/vehicles">View all vehicles <ArrowRight size={15}/></IntentLink>
        </div>)
      : panel === 'By Brand' ? (mobile ? <MobileBrandMenu onBack={backToMenu} backRef={menuBack}/> : <DesktopBrandMenu pathname={pathname}/>)
      : panel === 'Categories' ? <CategoryMenu/>
      : panel === 'In Stock' ? <StockMenu/> : null}
    {!mobile && panel === 'Categories' && directoryLink}
  </>;
  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <header ref={header}
      className={`site-header ${s.header} ${panel ? 'menu-is-open' : ''}`}
      data-overlay={overlay || undefined} data-news-theme={news ? '' : undefined}
      onClick={event => { if ((event.target as Element).closest('a')) close(); }}
      onSubmit={close}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={event => {
        if (searchOpen || mobile || event.key !== 'Escape' || !panel) return;
        header.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
        close();
      }}
      onMouseLeave={() => { clearTimeout(delay.current); if (navigation.includes(panel) && !mobile) close(); }}>
      {news && <LogoOnPaperFilter id="news-logo-on-paper" />}
      <div className={s.bar}>
        <button className={s.menuToggle} aria-label="Menu" aria-haspopup="dialog" aria-controls="mobile-navigation"
          aria-expanded={mobile} onClick={() => { setMobile(true); setPanel('Menu'); }}>
          <Menu size={23} />
        </button>
        <HomeLink aria-label="Luxury Performance home">
          <Image className={`${s.wing} company-emblem`} src="/brand/lxp-winged-white.svg" width={126} height={50} alt="Luxury Performance"/>
        </HomeLink>
        <nav aria-label="Main" className={s.nav}>
          {navigation.map(title => <button key={title} aria-expanded={panel === title}
            onMouseEnter={e => {if (searchOpen || e.buttons || !matchMedia('(hover:hover)').matches) return; clearTimeout(delay.current); delay.current=setTimeout(()=>setPanel(title),165);}}
            onMouseLeave={()=>clearTimeout(delay.current)} onClick={()=>toggle(title)}>{title} <ChevronDown size={14}/></button>)}
          <IntentLink href="/news" onMouseEnter={close}>News</IntentLink>
          <IntentLink href="/about" onMouseEnter={close}>About</IntentLink>
        </nav>
        <div className={s.actions}>
          <HeaderSearch open={searchOpen} onOpen={openSearch} onClose={() => setSearchOpen(false)} />
          <button aria-label={'Cart, ' + cart.count + ' items'} onClick={()=>{close(); cart.open();}}><ShoppingBag/>{cart.count > 0 && <b>{cart.count}</b>}</button>
          <IntentLink href="/contact">Contact <ArrowUpRight size={15}/></IntentLink>
        </div>
      </div>
      {panel && !mobile && <div className={s.drop} data-lenis-prevent>{contents}</div>}
      <dialog ref={drawer} id="mobile-navigation" className={s.drawer} aria-label="Menu" data-lenis-prevent
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className={s.drawerInner}>
          <div className={s.drawerTop}>
            <button aria-label="Close menu" onClick={close}><X size={23}/></button>
            <HomeLink aria-label="Luxury Performance home">
              <Image className={s.wing} src="/brand/lxp-winged-white.svg" width={126} height={50} alt="Luxury Performance"/>
            </HomeLink>
          </div>
          {mobile && (panel === 'By Vehicle' || panel === 'By Brand') ? contents : mobile && panel !== 'Menu' ? (
            <div className={s.submenu} key={panel}>
              <div className={s.backRow}>
                <button ref={menuBack} onClick={backToMenu}><ArrowLeft size={18}/>Menu</button>
                {directoryLink}
              </div>
              <nav aria-label={panel}>
                <h2>{panel}</h2>
                {contents}
              </nav>
            </div>
          ) : (
            <div className={s.menuHome}>
              <button className={s.drawerSearch} onClick={openSearch} aria-haspopup="dialog">
                <Search size={19}/>Search a brand, car or part…
              </button>
              <nav aria-label="Shop by" className={s.mobileNav}>
                {navigation.map(title => (
                  <button key={title} className={s.sectionToggle} ref={button => { sectionButtons.current[title] = button; }}
                    onClick={() => setPanel(title)}>
                    {title}<ChevronRight size={19}/>
                  </button>
                ))}
              </nav>
              <nav aria-label="Quick links" className={s.quickLinks}>
                {siteLinks.map(item => <IntentLink key={item.href} href={item.href}>{item.name}<ArrowUpRight size={16}/></IntentLink>)}
              </nav>
              <div className={s.mobileContact}>
                <a className={`button-primary ${s.whatsapp}`} href={contact.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp us (opens in a new tab)">
                  <ActionLabel>WhatsApp us</ActionLabel><WhatsAppIcon size={17}/>
                </a>
                {socialLinks.filter(link => link.icon !== 'whatsapp').map(link => (
                  <a key={link.icon} className={s.social} href={link.href} target="_blank" rel="noopener noreferrer"
                    aria-label={`${link.name} (opens in a new tab)`}><SocialIcon type={link.icon}/></a>
                ))}
              </div>
            </div>
          )}
        </div>
      </dialog>
      {searchOpen && <HeaderSearchDialog onClose={() => setSearchOpen(false)} onNavigate={() => { setSearchOpen(false); close(); }} />}
    </header>
  </>;
}
