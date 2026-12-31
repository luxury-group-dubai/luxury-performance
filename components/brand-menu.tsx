import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { ArrowLeft, ArrowRight } from '@/components/icons';
import { type ReactNode, type Ref, useEffect, useRef, useState } from 'react';
import { brandMenu } from '@/lib/shop-navigation';
import tuningPhoto from '@/app/tuning/obd-killer-overview-cutout.webp';
import { ActionArrow } from './action-arrow';
import { ActionLabel } from './action-label';
import { BrandArtwork } from './brand-artwork';
import { MenuArtwork } from './menu-artwork';
import s from './navigation.module.css';

type Preview = {
  image: string | StaticImageData;
  description: string;
  action?: string;
  inHouse?: boolean;
};

const previews: Record<string, Preview> = {
  novitec: {
    image: '/images/partners/novitec-296-speciale-revuelto-ghost-ii.webp',
    description: 'Body kits, wheels and exhausts for Ferrari, Lamborghini, McLaren and Rolls-Royce.',
  },
  techart: {
    image: '/images/partners/techart-911-cayenne-lineup.webp',
    description: 'Body kits, forged wheels, exhausts and interior upgrades for the Porsche 911 and Cayenne.',
  },
  capristo: {
    image: '/images/partners/capristo-exhaust-trio.webp',
    description: 'Valved exhausts, carbon fibre engine covers and aerodynamic parts tailored to your car.',
  },
  valvetronic: {
    image: '/images/partners/valvetronic-exhaust-trio.webp',
    description: 'Switch between a quieter drive and an open exhaust note with titanium and stainless steel valved systems.',
    action: 'Explore Valvetronic',
  },
  gintani: {
    image: '/images/partners/gintani/gintani-ferrari-purosangue.webp',
    description: 'Hand-welded stainless steel exhausts for Ferrari, Lamborghini, McLaren and Porsche.',
  },
  'fi-exhaust': {
    image: '/images/partners/fi-exhaust-m-performance.webp',
    description: 'Explore valved exhaust systems and compare exhaust tip finishes for your model.',
  },
  zacoe: {
    image: '/images/partners/zacoe/temerario-m2-menu.webp',
    description: 'Carbon fibre soft kits and widebody programmes for Lamborghini, Ferrari, BMW and McLaren.',
  },
  'liberty-walk': {
    image: '/brand/liberty-walk-symbol.png',
    description: 'Planning a widebody build? Talk to our team about Liberty Walk kits and fitment for your car.',
  },
  voltrix: {
    image: '/brand/selectors/voltrix.webp',
    description: 'Try different paint protection film colours on a Ferrari or Lamborghini and compare them with the original paint.',
  },
  'lxp-tuning': {
    inHouse: true,
    image: tuningPhoto,
    description: 'Explore performance packages for your car and the OBD-Killer PRO from LXP Tuning.',
  },
  collectibles: {
    inHouse: true,
    image: '/images/partners/lxp-collectibles-jesko.webp',
    description: 'Scale models, miniature engines and automotive pieces for your collection.',
  },
  'lxp-used': {
    inHouse: true,
    image: '/images/home/featured/revuelto-oem-muffler.webp',
    description: 'Browse pre-owned original parts by vehicle and check the OEM part number before ordering.',
    action: 'Shop used parts',
  },
};

const entries = Object.entries(previews).map(([id, preview]) => {
  const brand = brandMenu.find(item => item.artwork === id)!;
  return {
    ...preview, id, name: brand.name, href: brand.href,
    action: preview.action ?? (brand.href.startsWith('/contact?') ? 'Enquire now' : 'Explore ' + brand.name),
  };
});

export function DesktopBrandMenu({ pathname }: { pathname: string }) {
  const [active, setActive] = useState(() => entries.find(item =>
    [item.href, '/shop/' + item.id].some(href => {
      const path = href.split('#')[0];
      return pathname === path || pathname.startsWith(path + '/');
    })) ?? entries[0]);
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const primary = useRef<HTMLAnchorElement>(null);
  const logos = useRef<HTMLDivElement>(null);
  function cancelPreview() { clearTimeout(pending.current); }
  useEffect(() => cancelPreview, []);

  function logo(item: typeof active) {
    function schedulePreview(delay: number) {
      cancelPreview();
      if (item !== active) pending.current = setTimeout(() => setActive(item), delay);
    }

    return <Link key={item.id} href={item.href} prefetch={false} aria-label={item.name}
      data-active={item.id === active.id || undefined}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse') schedulePreview(155);
      }}
      onPointerMove={event => {
        // Let the pointer cross other logos on its way to the preview links.
        if (event.pointerType === 'mouse' && event.movementX > 0) schedulePreview(260);
      }}
      onPointerLeave={cancelPreview}
      onFocus={() => { cancelPreview(); setActive(item); }}
      onKeyDown={event => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          primary.current?.focus();
        }
      }}>
      <MenuArtwork className={s.brandLogo} fallback={item.name}>
        <BrandArtwork brand={item.id} labelled={false} variant="selector"/>
      </MenuArtwork>
    </Link>;
  }

  return <>
    <div className={s.brandMenu}>
      <BrandGroups logo={logo} groupRef={logos}/>
      <BrandPreview active={active} primary={primary} logos={logos}/>
    </div>
    <BrandDirectoryLink/>
  </>;
}

function BrandDirectoryLink() {
  return <IntentLink className={s.directory} href="/brands">View all brands <ArrowRight size={15}/></IntentLink>;
}

type Brand = typeof entries[number];

function BrandGroups({ logo, groupRef }: {
  logo: (item: Brand) => ReactNode;
  groupRef?: Ref<HTMLDivElement>;
}) {
  return (
    <div className={s.brandGroups} ref={groupRef}>
      <h2>Upgrade brands</h2>
      <div className={s.brands}>
        {entries.filter(item => !item.inHouse).map(logo)}
      </div>
      <h2>Luxury Performance</h2>
      <div className={s.brands}>{entries.filter(item => item.inHouse).map(logo)}</div>
    </div>
  );
}

function BrandPreview({ active, primary, logos }: {
  active: Brand;
  primary: Ref<HTMLAnchorElement>;
  logos: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className={s.brandPreview} data-brand={active.id}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          logos.current?.querySelector<HTMLAnchorElement>('a[data-active]')?.focus();
        }
      }}>
      <MenuArtwork key={active.id + '-image'} className={s.brandImage}>
        <Image src={active.image} alt="" fill loading="eager" sizes="(max-width: 1800px) 35vw, 620px" />
      </MenuArtwork>
      <div className={s.brandCopy} key={active.id}>
        <h2>{active.name}</h2>
        <p>{active.description}</p>
      </div>
      <Link ref={primary} href={active.href} prefetch={false} className={`button-primary ${s.brandAction}`}>
        <ActionLabel>{active.action}</ActionLabel><ActionArrow/>
      </Link>
    </div>
  );
}

export function MobileBrandMenu({ onBack, backRef }: { onBack: () => void; backRef?: Ref<HTMLButtonElement> }) {
  function logo(item: Brand) {
    return <Link key={item.id} href={item.href} prefetch={false} aria-label={item.name}>
      <MenuArtwork className={s.brandLogo} fallback={item.name}>
        <BrandArtwork brand={item.id} labelled={false} variant="selector"/>
      </MenuArtwork>
    </Link>;
  }

  return <nav className={s.mobileBrands} aria-label="By Brand">
    <div className={s.backRow}>
      <button ref={backRef} type="button" onClick={onBack}><ArrowLeft size={18}/>Menu</button>
      <BrandDirectoryLink/>
    </div>
    <BrandGroups logo={logo}/>
  </nav>;
}
