'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { preload } from 'react-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight } from '@/components/icons';
import rail from '@/components/home/home-rail.module.css';
import s from './finder.module.css';

const slides = [
  { image: '/images/home/novitec-purosangue-esteso.jpg', label: 'NOVITEC Purosangue', brand: 'novitec' },
  { image: '/images/home/techart-gtstreet-r.webp', label: 'TECHART GTstreet R', brand: 'techart' },
  { image: '/images/partners/gintani/hero-cinematic.webp', label: 'Gintani Ferrari', brand: 'gintani' },
];

// Density descriptors keep preload and picture in sync before the mobile
// browser finishes measuring the viewport height.
const portraitPhoto = '/images/home/novitec-purosangue-esteso-portrait';
const portraitHero = {
  media: '(max-width: 760px) and (max-aspect-ratio: 7/12)',
  srcSet: `${portraitPhoto}-864.avif 1.75x, ${portraitPhoto}-1080.avif 2x, ${portraitPhoto}-1440.avif 2.625x, ${portraitPhoto}-1717.avif 3x`,
};
const wideMobileHero = [1280, 1920, 2560]
  .map(width => `/images/home/novitec-purosangue-esteso-mobile-${width}.avif ${width}w`).join(', ');

export function FinderHero() {
  const [slide, setSlide] = useState(0);
  const current = slides[slide];
  if (slide === 0) {
    preload(`${portraitPhoto}-864.avif`, {
      as: 'image', type: 'image/avif', fetchPriority: 'high',
      media: portraitHero.media, imageSrcSet: portraitHero.srcSet,
    });
  }
  return <section className={s.hero}>
    <div className={s.art}>
      <picture key={current.image}>
        {slide === 0 && <>
          <source type="image/avif" {...portraitHero} />
          <source type="image/avif" media="(max-width: 760px)" sizes="max(100vw, 87.3svh)" srcSet={wideMobileHero} />
        </>}
        <Image src={current.image} alt={current.label} className={s.photo} data-brand={current.brand} fill loading="eager" fetchPriority="high" unoptimized/>
      </picture>
    </div>
    <div className={s.copy}>
      <div className={s.kicker}>Luxury Performance <span>/</span> Dubai</div>
      <h1>Performance<br/>Parts &amp; Upgrades</h1>
      <p>Exhausts, carbon fibre, wheels and suspension for the world’s most distinctive cars.</p>
    </div>
    <div className={s.controls}>
      <Link href={'/brands/' + current.brand}>{current.label} <ArrowUpRight size={14}/></Link>
      <div className={rail.controls}>
        <button type="button" aria-label="Previous photo" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}><ChevronLeft size={20} strokeWidth={2.5} aria-hidden /></button>
        <button type="button" aria-label="Next photo" onClick={()=>setSlide((slide+1)%slides.length)}><ChevronRight size={20} strokeWidth={2.5} aria-hidden /></button>
      </div>
    </div>
  </section>;
}
