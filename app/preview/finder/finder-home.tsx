'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from '@/components/icons';
import { useFinderVisibility, VehicleFinder } from './vehicle-form';
import type { VehicleChoices } from '../shop/vehicle-navigation';
import s from './finder.module.css';

const slides = [
  { image: '/images/home/novitec-purosangue-esteso.jpg', label: 'NOVITEC Purosangue', brand: 'novitec' },
  { image: '/images/home/techart-gtstreet-r.webp', label: 'TECHART GTstreet R', brand: 'techart' },
  { image: '/images/partners/gintani/hero-cinematic.webp', label: 'Gintani Ferrari', brand: 'gintani' },
];
export function FinderHome({ models, children }: { models: VehicleChoices; children: ReactNode }) {
  const [slide, setSlide] = useState(0);
  const current = slides[slide];
  const contactGuard = useFinderVisibility();
  return <div className={s.home}>
    <section className={s.hero}>
      <div ref={contactGuard} className={s.contactGuard} data-in-view="" aria-hidden="true" />
      <div className={s.art}>
        <Image key={current.image} src={current.image} alt={current.label} className={s.photo} data-brand={current.brand} fill priority unoptimized/>
      </div>
      <div className={s.copy}>
        <div className={s.kicker}>Luxury Performance <span>/</span> Dubai</div>
        <h1>Performance<br/>Parts &amp; Upgrades</h1>
        <p>Exhausts, carbon fibre, wheels and suspension for the world’s most distinctive cars.</p>
      </div>
      <div className={s.controls}>
        <Link href={'/brands/' + current.brand}>{current.label} <ArrowUpRight size={14}/></Link>
        <button aria-label="Previous photo" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}><ChevronLeft size={18}/></button>
        <button aria-label="Next photo" onClick={()=>setSlide((slide+1)%slides.length)}><ChevronRight size={18}/></button>
      </div>
      <VehicleFinder models={models} />
    </section>
    {children}
  </div>;
}
