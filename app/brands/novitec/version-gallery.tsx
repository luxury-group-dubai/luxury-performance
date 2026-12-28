'use client';

import { openDialog } from '@/lib/open-dialog';
import Image from 'next/image';
import { type ReactNode, useRef, useState } from 'react';
import { ChevronRight, X } from '@/components/icons';
import grid from '@/app/news/[slug]/story.module.css';
import s from './version.module.css';

// Reserve the frame before the larger file loads, even for a cold gallery.
const portraits = new Set([
  '/images/novitec-stories/12cilindri-original-4.jpg',
  '/images/novitec-stories/12cilindri-original-8.jpg',
  '/images/novitec-stories/12cilindri-spider-gallery-4.jpg',
  '/images/novitec-stories/12cilindri-spider-gallery-11.jpg',
]);

type Props = {
  photos: readonly string[];
  name: string;
  detail: string;
  detailAlt: string;
  children: ReactNode;
  portraitPhotos?: readonly string[];
  productNames?: readonly string[];
  galleryId?: string;
  quality?: number;
};

export function VersionGallery({ photos, name, detail, detailAlt, children, portraitPhotos, productNames, galleryId = "gallery", quality }: Props) {
  // Use the visible reading order for thumbnails, the counter and keyboard navigation.
  const slides = photos.map((src, index) => ({ src, alt: productNames?.[index] }));
  const featured = photos.indexOf(detail);
  if (featured > 0) slides.unshift(...slides.splice(featured, 1));
  const viewer = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const active = current === null ? undefined : slides[current];
  const portrait = active && (portraitPhotos?.includes(active.src) ?? portraits.has(active.src));
  function move(step: number) {
    setCurrent(index => ((index ?? 0) + step + slides.length) % slides.length);
  }
  function thumbnail(index: number) {
    const { src, alt } = slides[index];
    const large = featured >= 0 && index === 0;
    return <button key={src} className={large ? s.detailPhoto : grid.galleryFrame}
      aria-label={`Enlarge ${name} photo ${index + 1}`} aria-haspopup="dialog"
      onClick={() => { setCurrent(index); openDialog(viewer.current); }}>
      <Image src={src} fill quality={quality} data-product={productNames ? true : undefined}
        alt={alt ?? (large ? detailAlt : `${name}, view ${index + 1}`)}
        sizes={large ? '(max-width: 760px) 100vw, 42vw' : '(max-width: 700px) 66vw, 25vw'} />
    </button>;
  }
  return <>
    {featured >= 0 && thumbnail(0)}
    <section id={galleryId} className={s.gallery} aria-label={name + ' gallery'}>
      {slides.length > 1 && <div className={grid.galleryGrid} data-count={slides.length - (featured >= 0 ? 1 : 0)}>
        {slides.map((_, index) => (featured < 0 || index > 0) && thumbnail(index))}
      </div>}
      {children}
    </section>
    <dialog ref={viewer} className={s.viewer} aria-label={name + ' gallery'} data-lenis-prevent
      onClose={() => setCurrent(null)}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
      onClick={event => { if (event.target === event.currentTarget) viewer.current?.close(); }}>
      <div className={s.frame}>
        <button className={s.close} aria-label="Close gallery" onClick={() => viewer.current?.close()}><X size={20} aria-hidden /></button>
        {current !== null && active && <Image key={active.src} src={active.src} quality={quality} alt={active.alt ?? `${name}, view ${current + 1}`}
          width={portrait ? 960 : 1440} height={portrait ? 1440 : 960} data-portrait={portrait || undefined}
          sizes={portrait ? 'min(90vw, 45.33dvh, 480px)' : '(max-width: 760px) 90vw, min(76vw, 960px)'} loading="eager" />}
        <div className={s.controls}>
          <button aria-label="Previous photo" onClick={() => move(-1)}><ChevronRight size={22} aria-hidden /></button>
          <span aria-live="polite" aria-atomic="true">{current !== null && current + 1} / {slides.length}</span>
          <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight size={22} aria-hidden /></button>
        </div>
      </div>
    </dialog>
  </>;
}
