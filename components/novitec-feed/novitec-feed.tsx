'use client';
/* eslint-disable @next/next/no-img-element */
import { ActionLabel } from '@/components/action-label';
import { ActionArrow } from '@/components/action-arrow';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from '@/components/icons';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import type { CatalogProduct } from '@/lib/shop/types';
import { MoneyAmount } from '@/components/shop/money-amount';
import styles from './novitec-feed.module.css';

type FeedPart = Pick<CatalogProduct, 'id' | 'handle' | 'title' | 'featuredImage' | 'priceRange'> & { reference?: string };
type FeedLook = {
  name: string;
  model: string;
  image: string;
  gallery: string[];
  imageRatios: number[];
  products: FeedPart[];
  fallback: string;
};

function lookPhotos(look: FeedLook) {
  return [...new Set([look.image, ...look.gallery])];
}

export function NovitecFeed({ looks }: { looks: FeedLook[] }) {
  const [selected, setSelected] = useState<FeedLook | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const builds = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const track = builds.current;
    if (!track) return;
    function update() {
      if (!track) return;
      const start = track.scrollLeft < 2;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end });
    }
    const resize = new ResizeObserver(update);
    resize.observe(track);
    track.addEventListener('scroll', update, { passive: true });
    return () => {
      resize.disconnect();
      track.removeEventListener('scroll', update);
    };
  }, []);

  function moveBuild(direction: number) {
    const track = builds.current;
    if (!track || track.children.length < 2) return;
    const step = track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
    track.scrollBy({ left: direction * step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  const dialog = useRef<HTMLDialogElement>(null);
  const photos = useRef<HTMLDivElement>(null);
  const photoWidth = useRef(0);
  const closeButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const initialView = useRef<{ photo: number; scroll: number; trigger?: HTMLButtonElement }>({ photo: 0, scroll: 0 });
  const images = selected ? lookPhotos(selected) : [];
  // Use a stable frame while swiping between slightly different aspect ratios.
  const imageRatio = selected?.imageRatios[0] ?? 3 / 4;

  useEffect(() => {
    if (!selected) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    closeButton.current?.focus({ preventScroll: true });
    if (list.current) list.current.scrollTop = initialView.current.scroll;
    const track = photos.current;
    // Align every slide with physical pixels so fractional widths cannot reveal an edge.
    const resize = new ResizeObserver(([entry]) => {
      const pixels = window.devicePixelRatio || 1;
      const width = Math.ceil(entry.contentRect.width * pixels) / pixels;
      if (!track || width <= 0 || width === photoWidth.current) return;
      const index = photoWidth.current ? Math.round(track.scrollLeft / photoWidth.current) : initialView.current.photo;
      photoWidth.current = width;
      track.style.setProperty('--photo-slide-width', `${width}px`);
      track.scrollLeft = index * width;
    });
    if (track) resize.observe(track);

    // The catalogue above the feed can finish loading after a product return.
    const trigger = initialView.current.trigger;
    const position = trigger && new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && dialog.current?.open) {
        trigger.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      }
    });
    if (trigger) position?.observe(trigger);
    return () => {
      resize.disconnect();
      position?.disconnect();
      root.style.overflow = previous;
    };
  }, [selected]);

  function open(look: FeedLook, photo = 0, scroll = 0, trigger?: HTMLButtonElement) {
    initialView.current = { photo, scroll, trigger };
    setPhotoIndex(photo);
    photoWidth.current = 0;
    setSelected(look);
    dialog.current?.showModal();
  }

  async function dismiss() {
    const modal = dialog.current;
    if (!modal?.open || modal.hasAttribute('data-closing')) return;
    // Keep the photo, backdrop and scroll lock in place until the exit finishes.
    modal.setAttribute('data-closing', '');
    await Promise.allSettled(modal.getAnimations().map(animation => animation.finished));
    modal.close();
    modal.removeAttribute('data-closing');
  }

  // The product BACK link and browser history both return to this fragment.
  // Consume it once so a fresh visit doesn't reopen a dismissed build.
  useEffect(() => {
    const match = /^#build-([a-z0-9]+)-(\d+)-(\d+)$/.exec(window.location.hash);
    if (!match) return;
    const index = looks.findIndex(look => look.model === match[1]);
    const look = looks[index];
    const photo = Number(match[2]) - 1;
    if (!look || photo < 0 || photo >= lookPhotos(look).length) return;
    const frame = requestAnimationFrame(() => {
      const trigger = builds.current?.children[index]?.querySelector('button');
      trigger?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      trigger?.focus({ preventScroll: true });
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      open(look, photo, Number(match[3]), trigger ?? undefined);
    });
    return () => cancelAnimationFrame(frame);
  }, [looks]);

  function showPhoto(index: number) {
    const track = photos.current;
    if (!track) return;
    track.scrollTo({ left: index * (photoWidth.current || track.clientWidth), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return <section id="novitec-feed" className={styles.section} aria-labelledby="feed-title">
    <div className={styles.heading}>
      <h2 id="feed-title">Shop the build</h2>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous build" disabled={edges.start} onClick={() => moveBuild(-1)}><ArrowLeft size={19} /></button>
        <button type="button" aria-label="Next build" disabled={edges.end} onClick={() => moveBuild(1)}><ArrowRight size={19} /></button>
      </div>
    </div>
    <ul className={styles.grid} ref={builds}>{looks.map(look => <li key={look.name}>
      <button type="button" className={styles.card} onClick={() => open(look)}
        aria-label={'Shop the ' + look.name + ' build'} aria-haspopup="dialog" aria-controls="novitec-look-dialog">
        <Image src={look.image} alt="" fill sizes="(max-width: 700px) 76vw, (max-width: 1050px) 35vw, 24vw" />
        <span className={styles.cardText}>{look.name}<ArrowUpRight size={19} aria-hidden /></span>
      </button>
    </li>)}</ul>
    <dialog id="novitec-look-dialog" ref={dialog} className={styles.dialog} style={{ '--look-ratio': imageRatio } as CSSProperties} aria-labelledby="look-title"
      onClose={() => { if (!dialog.current?.open) setSelected(null); }}
      onCancel={event => { event.preventDefault(); void dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) void dismiss(); }}>
      {selected && <>
        <button ref={closeButton} type="button" className={styles.close} onClick={dismiss} aria-label="Close"><X size={20} /></button>
        <div className={styles.dialogContent}>
          <div className={styles.gallery} role="region" aria-roledescription="carousel" aria-label={`${selected.name} photos`}>
            <div ref={photos} className={styles.photos} data-lenis-prevent tabIndex={0} aria-label="Photos. Swipe or use the left and right arrow keys." onScroll={event => { const track = event.currentTarget; const width = photoWidth.current || track.clientWidth; if (width) setPhotoIndex(Math.max(0, Math.min(images.length - 1, Math.round(track.scrollLeft / width)))); }} onKeyDown={event => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
              event.preventDefault();
              showPhoto(Math.max(0, Math.min(images.length - 1, photoIndex + (event.key === 'ArrowRight' ? 1 : -1))));
            }}>
              {/* Inside the scroll track so gestures on either half still swipe natively. */}
              {images.length > 1 && <div className={styles.photoControls}>
                <button type="button" className={styles.photoArrow} aria-label="Previous photo" disabled={photoIndex === 0} onClick={() => showPhoto(photoIndex - 1)}>
                  <ChevronLeft size={26} aria-hidden />
                </button>
                <button type="button" className={styles.photoArrow} aria-label="Next photo" disabled={photoIndex === images.length - 1} onClick={() => showPhoto(photoIndex + 1)}>
                  <ChevronRight size={26} aria-hidden />
                </button>
              </div>}
              {images.map((src, index) => <div key={src} className={styles.slide} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${images.length}`} aria-hidden={index !== photoIndex}>
                {Math.abs(index - photoIndex) <= 1 && <Image src={src} alt={`${selected.name} with NOVITEC upgrades, photo ${index + 1}`} fill sizes="(max-width: 700px) 100vw, (max-width: 1200px) 55vw, 600px" draggable={false} />}
              </div>)}
            </div>
            {images.length > 1 && <>
              <div className={styles.photoDots} aria-hidden="true">{images.map((src, index) => <span key={src} data-active={index === photoIndex} />)}</div>
            </>}
            <span className="sr-only" role="status">Photo {photoIndex + 1} of {images.length}</span>
          </div>
          <div className={styles.details} data-lenis-prevent>
            <div className={styles.dialogHead}><span className={styles.label}>Related NOVITEC parts</span><h3 id="look-title">{selected.name}</h3></div>
            <div ref={list} className={styles.productList} data-lenis-prevent>
              {selected.products.map(product => (
                <ShopProductLink handle={product.handle} className={styles.product} key={product.id}
                  onClick={event => {
                    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                    // ShopProductLink records the current URL in onNavigate, after this click.
                    const scroll = Math.max(0, Math.round(list.current?.scrollTop ?? 0));
                    window.history.replaceState(window.history.state, '', '#build-' + selected.model + '-' + (photoIndex + 1) + '-' + scroll);
                    void dismiss();
                  }}>
                  <span className={styles.productImage}>
                    {product.featuredImage && <img src={product.featuredImage.url + (product.featuredImage.url.includes('?') ? '&' : '?') + 'width=240'} alt="" loading="lazy" />}
                  </span>
                  <span>
                    <span className={styles.productName}>{product.title}</span>
                    {product.reference && <span className={styles.reference}>{product.reference}</span>}
                    <span className={styles.price}><span>From</span> <MoneyAmount price={product.priceRange.minVariantPrice} /></span>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </ShopProductLink>
              ))}
              {!selected.products.length && <p className={styles.empty}>Explore the available NOVITEC parts for this car.</p>}
            </div>
            <div className={styles.lookLinks}>
              <Link href={selected.fallback} className={'button-primary ' + styles.more} aria-label={'View all parts for ' + selected.name} onNavigate={dismiss}>
                <ActionLabel>View all parts</ActionLabel>
                <ActionArrow size={16} />
              </Link>
            </div>
          </div>
        </div>
      </>}
    </dialog>
  </section>;
}
