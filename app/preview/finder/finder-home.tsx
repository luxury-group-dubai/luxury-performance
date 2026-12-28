'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from '@/components/icons';
import { VehicleFinder } from './vehicle-form';
import type { VehicleChoices } from '../shop/vehicle-navigation';
import rail from '@/components/home/home-rail.module.css';
import s from './finder.module.css';

const slides = [
  { image: '/images/home/novitec-purosangue-esteso.jpg', label: 'NOVITEC Purosangue', brand: 'novitec' },
  { image: '/images/home/techart-gtstreet-r.webp', label: 'TECHART GTstreet R', brand: 'techart' },
  { image: '/images/partners/gintani/hero-cinematic.webp', label: 'Gintani Ferrari', brand: 'gintani' },
];
export function FinderHome({ models, children }: { models: VehicleChoices; children: ReactNode }) {
  const [slide, setSlide] = useState(0);
  const current = slides[slide];
  return <div className={s.home}>
    <section className={s.hero}>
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
        <div className={rail.controls}>
          <button type="button" aria-label="Previous photo" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}><ChevronLeft size={20} strokeWidth={2.5} aria-hidden /></button>
          <button type="button" aria-label="Next photo" onClick={()=>setSlide((slide+1)%slides.length)}><ChevronRight size={20} strokeWidth={2.5} aria-hidden /></button>
        </div>
      </div>
    </section>
    <section id="shop-by-vehicle" aria-label="Shop by vehicle" className={s.vehicleSection}>
      <VehicleFinder models={models} />
    </section>
    {children}
  </div>;
}
