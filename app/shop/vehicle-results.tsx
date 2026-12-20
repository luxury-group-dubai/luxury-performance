'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from '@/components/icons';
import type { PorscheFitments } from '@/lib/shop/porsche-fitments';
import type { huracanApplications } from './huracan-applications';
import { ProductListing, type ListingProduct } from './product-listing';
import { VehicleHero, type VehicleIdentity } from './ferrari-hero';
import type { Availability } from '@/lib/shop/vehicle-parts';
import { VehicleFinder } from '../preview/finder/vehicle-form';
import type { VehicleChoices } from '../preview/shop/vehicle-navigation';
import shop from '../preview/novitec-shop/preview.module.css';
import s from './vehicle-results.module.css';

type Props = {
  porsche?: PorscheFitments;
  huracan?: Awaited<ReturnType<typeof huracanApplications>>;
  models: VehicleChoices;
  products: ListingProduct[];
  availability: Record<string, Availability>;
  profile?: string;
  vehicle: VehicleIdentity;
  children: ReactNode;
};

export function VehicleResults({ porsche, huracan, products, availability, profile, models, children, vehicle }: Props) {
  const currentVehicle = { make: vehicle.make, model: vehicle.model, body: vehicle.body };
  const finderId = useId();
  const [finderOpen, setFinderOpen] = useState(false);
  const [finderSession, setFinderSession] = useState(0);
  const finderPanel = useRef<HTMLDivElement>(null);
  const listing = useRef<HTMLElement>(null);

  async function showCurrentParts() {
    // Measure the listing once the mobile finder has finished collapsing.
    const transitions = finderPanel.current?.getAnimations() ?? [];
    if (transitions.length) {
      try {
        await Promise.all(transitions.map(transition => transition.finished));
      } catch {
        return; // The panel was reopened or the page changed.
      }
    }
    const target = listing.current;
    if (!target) return;
    // Align the toolbar under the header without adding the document's anchor padding twice.
    const headerHeight = parseFloat(getComputedStyle(target).scrollMarginTop);
    target.focus({ preventScroll: true });
    window.scrollBy({ top: target.getBoundingClientRect().top - headerHeight });
  }

  return <article className={shop.page}>
    <header className={s.hero}>
      <VehicleHero vehicle={vehicle} profile={profile} />
      <button type="button" className={s.changeCar} aria-expanded={finderOpen} aria-controls={finderId}
        onClick={() => {
          if (!finderOpen) setFinderSession(session => session + 1);
          setFinderOpen(!finderOpen);
        }}>
        {finderOpen ? 'Close' : 'Change car'} <ChevronDown size={15} aria-hidden />
      </button>
      <div ref={finderPanel} id={finderId} className={s.finderPanel}>
        <div className={s.finderContent}>
          <VehicleFinder key={finderSession} models={models} current={currentVehicle}
            onShowCurrent={() => {
              setFinderOpen(false);
              requestAnimationFrame(showCurrentParts);
            }} />
        </div>
      </div>
    </header>
    <ProductListing fitments={porsche} huracan={huracan} sectionRef={listing} products={products} availability={availability}
      programme={vehicle.makeName + ' ' + vehicle.name} />
    {children}
  </article>;
}
