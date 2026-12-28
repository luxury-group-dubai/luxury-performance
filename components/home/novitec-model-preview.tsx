'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import Image, { getImageProps, type ImageLoaderProps } from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from '@/components/icons';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import styles from './novitec-models.module.css';
import homeRail from './home-rail.module.css';

export type ModelPreviewImage = { image: string; label: string; alt: string; framing?: CSSProperties };

const imageSizes = '(max-width: 760px) min(74vw, 325px), (hover: none) and (pointer: coarse) min(74vw, 325px), (max-width: 1050px) 39vw, (min-width: 1800px) 460px, 26vw';

export function ModelCaption({ title, make, emblem }: { title: string; make?: string; emblem?: ReactNode }) {
  return <>
    {make && <span className={styles.emblem} aria-hidden="true">
      {emblem ?? <ManufacturerLogo make={make} name={title} preferEmblem emblemSizes="48px" />}
    </span>}
    <h3>{title}</h3>
    <span className={homeRail.action} aria-hidden="true"><ChevronRight size={20} strokeWidth={2.5} /></span>
  </>;
}

// Keep product cutouts intact. Only full-bleed photos need a portrait crop.
function shopifyProduct({ src, width }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set('width', String(width));
  return url.href;
}

function shopifyPortrait(props: ImageLoaderProps) {
  const url = new URL(shopifyProduct(props));
  const { width } = props;
  url.searchParams.set('height', String(Math.round(width * 1.25)));
  url.searchParams.set('crop', 'center');
  return url.href;
}

export function DeferredModelImage({ framing, enabled, src, alt, fallback = false, productCard = false }: { framing?: CSSProperties; productCard?: boolean; enabled: boolean; src: string; alt: string; fallback?: boolean }) {
  const resize = productCard ? shopifyProduct : shopifyPortrait;
  const loader = src.startsWith('https://cdn.shopify.com/') ? resize : undefined;
  // The BRZ landscape photos show about a third of the source width in the portrait crop.
  const sizes = src.startsWith('/images/home/fi-details/subaru-brz-') ? '(max-width: 760px) min(230vw, 1000px), (max-width: 1050px) 125vw, min(85vw, 1470px)' : imageSizes;
  const props = { src, alt, style: framing, loader, fill: true, quality: 90, sizes, draggable: false } as const;
  return <>
    {enabled && <Image {...props} alt={alt} loading="eager"/>}
    {/* Keep the cover available when scripting is disabled, without starting hidden gallery requests. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {fallback && <noscript><img {...getImageProps(props).props} alt={alt}/></noscript>}
  </>;
}

type Props = { productCard?: boolean; href: string; onNavigate?: () => void; linkLabel: string; name: string; make: string; emblem?: ReactNode; images: readonly ModelPreviewImage[]; effect?: 'slide' | 'fade'; mediaReady: boolean; onMediaIntent: () => void; hintId: string };

export function ModelPreviewCard({ productCard, href, onNavigate, linkLabel, name, make, emblem, images, effect = 'slide', mediaReady, onMediaIntent, hintId }: Props) {
  const card = useRef<HTMLElement>(null);
  const [preview, setPreview] = useState({ active: 0, previous: 0, hover: 1 });
  const [requested, setRequested] = useState(0);
  const requestedPhoto = useRef(0);
  const [hoverEnabled, setHoverEnabled] = useState(false);
  const { active } = preview;
  const slideDuration = preview.previous !== 0 ? '450ms' : '0ms';
  const [announcement, setAnnouncement] = useState('');
  const mouseDown = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  function request(index: number) {
    if (requestedPhoto.current === index) return;
    onMediaIntent();
    if (index !== 0) setHoverEnabled(true);
    requestedPhoto.current = index;
    setRequested(index);
  }

  useEffect(() => {
    if (requested === active) return;
    const image = card.current?.querySelector<HTMLImageElement>(`[data-preview-photo="${requested}"] img`);
    if (!image) return;
    let cancelled = false;
    const reveal = () => {
      if (!image.naturalWidth) return;
      const decoded = typeof image.decode === 'function' ? image.decode().catch(() => undefined) : Promise.resolve();
      void decoded.then(() => {
        if (!cancelled && requestedPhoto.current === requested) setPreview(previous => previous.active === requested ? previous : { active: requested, previous: previous.active, hover: requested || previous.hover });
      });
    };
    image.addEventListener('load', reveal);
    if (image.complete) reveal();
    return () => { cancelled = true; image.removeEventListener('load', reveal); };
  }, [requested, active, mediaReady, hoverEnabled]);

  function show(index: number, announce = false) {
    const next = (index + images.length) % images.length;
    request(next);
    if (announce) setAnnouncement(`${images[next].label}, image ${next + 1} of ${images.length}.`);
  }

  // Keep both sides of the crossfade mounted until the requested photo decodes.
  function needsPhoto(index: number) {
    if (index === 0) return mediaReady || hoverEnabled;
    return index === requested || index === active || index === preview.previous;
  }

  function previewAt(event: PointerEvent<HTMLElement>) {
    // Touch gestures stay available to the surrounding model carousel.
    if (event.pointerType !== 'mouse' || (event.target instanceof Element && event.target.closest('button'))) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width) return;
    if (mouseDown.current && Math.hypot(event.clientX - mouseDown.current.x, event.clientY - mouseDown.current.y) > 6) dragged.current = true;
    const hoverCount = images.length - 1;
    const index = 1 + Math.max(0, Math.min(hoverCount - 1, Math.floor((event.clientX - bounds.left) / bounds.width * hoverCount)));
    request(index);
  }

  function previewKey(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(requested + (event.key === 'ArrowRight' ? 1 : -1), true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      show(0, true);
    }
  }

  if (images.length === 1) return <Link className={styles.card} href={href} onNavigate={onNavigate} prefetch={false} aria-label={linkLabel}
    onPointerEnter={onMediaIntent} onFocus={onMediaIntent}>
    <div className={styles.image}><DeferredModelImage productCard={productCard} enabled={mediaReady} src={images[0].image} alt={images[0].alt} framing={images[0].framing} fallback /></div>
    <div className={styles.caption}><ModelCaption title={name} make={make} emblem={emblem} /></div>
  </Link>;

  return <article
    ref={card}
    className={styles.card}
    aria-label={`${name} photo preview`}
    data-preview-index={active}
    data-preview-effect={effect}
    onFocusCapture={onMediaIntent}
    onPointerMove={previewAt}
    onPointerLeave={event => { if (event.pointerType === 'mouse') { mouseDown.current = null; request(0); } }}
    onPointerDown={event => { dragged.current = false; mouseDown.current = event.pointerType === 'mouse' ? { x: event.clientX, y: event.clientY } : null; }}
    onPointerUp={() => { mouseDown.current = null; }}
    onPointerCancel={() => { mouseDown.current = null; dragged.current = false; }}
    onClickCapture={event => { if (dragged.current) { event.preventDefault(); dragged.current = false; } }}
    onDragStart={event => event.preventDefault()}
  >
    <div className={`${styles.image} ${styles.previewImage}`}>
      <Link href={href} onNavigate={onNavigate} className={styles.previewLink} prefetch={false} aria-label={linkLabel} aria-describedby={hintId} onKeyDown={previewKey}>
        <span className="sr-only">{linkLabel}</span>
        {effect === 'fade' ? (hoverEnabled ? images : images.slice(0, 1)).map((photo, index) => <span key={photo.image} className={styles.previewFadeFrame} data-preview-photo={index} data-active={active === index} aria-hidden={active !== index}>
          <DeferredModelImage productCard={productCard} enabled={needsPhoto(index)} src={photo.image} alt={photo.alt} framing={photo.framing} fallback={index === 0}/>
        </span>) : <>
          <span className={styles.previewTrack} style={{ transform: `translateX(${-(preview.hover - 1) * 100}%)`, transitionDuration: slideDuration }}>
            {hoverEnabled && images.slice(1).map((photo, index) => <span key={photo.image} className={styles.previewFrame} data-preview-photo={index + 1} aria-hidden={active !== index + 1}>
              <DeferredModelImage enabled={hoverEnabled} src={photo.image} alt={photo.alt}/>
            </span>)}
          </span>
          <span className={styles.previewCover} data-preview-photo={0} data-active={active === 0} aria-hidden={active !== 0}>
            <DeferredModelImage enabled={mediaReady || hoverEnabled} src={images[0].image} alt={images[0].alt} fallback/>
          </span>
        </>}
      </Link>
      <button type="button" className={`${styles.previewControl} ${styles.previewPrevious}`} aria-label={`Previous ${name} photo`} onClick={() => show(requested - 1, true)}><ChevronLeft size={24} strokeWidth={2.5} aria-hidden="true"/></button>
      <button type="button" className={`${styles.previewControl} ${styles.previewNext}`} aria-label={`Next ${name} photo`} onClick={() => show(requested + 1, true)}><ChevronRight size={24} strokeWidth={2.5} aria-hidden="true"/></button>
    </div>
    <span className="sr-only" role="status" aria-live="polite">{announcement}</span>
    <div className={styles.caption}><ModelCaption title={name} make={make} emblem={emblem} /></div>
  </article>;
}
