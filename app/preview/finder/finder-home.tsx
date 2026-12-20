'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from '@/components/icons';
import { VehicleFinder } from './vehicle-form';
import type { VehicleChoices } from '../shop/vehicle-navigation';
import s from './finder.module.css';

const slides = [
  { image: '/images/home/techart-gtstreet-r.webp', label: 'TECHART GTstreet R', href: '/brands/techart' },
  { image: '/images/home/novitec-purosangue-esteso.jpg', label: 'NOVITEC Purosangue', href: '/brands/novitec' },
  { image: '/images/partners/gintani/hero-cinematic.webp', label: 'Gintani Ferrari', href: '/brands/gintani' },
];
export function FinderHome({ models, children }: { models: VehicleChoices; children: ReactNode }) {
  const [slide, setSlide] = useState(0);
  const current = slides[slide];
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = hero.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute('data-in-view', entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div className={s.home}>
    <section ref={hero} className={s.hero}>
      <div className={s.art}>
        <Image key={current.image} src={current.image} alt={current.label} className={s.photo} data-slide={slide} fill priority unoptimized/>
      </div>
      <div className={s.copy}>
        <div className={s.kicker}>Luxury Performance <span>/</span> Dubai</div>
        <h1>Performance<br/>Parts &amp; Upgrades</h1>
        <p>Exhausts, carbon fibre, wheels and suspension for the world’s most distinctive cars.</p>
      </div>
      <div className={s.controls}>
        <Link href={current.href}>{current.label} <ArrowUpRight size={14}/></Link>
        <button aria-label="Previous photo" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}><ChevronLeft size={18}/></button>
        <button aria-label="Next photo" onClick={()=>setSlide((slide+1)%slides.length)}><ChevronRight size={18}/></button>
      </div>
      <VehicleFinder models={models} />
    </section>
    {children}
  </div>;
}
