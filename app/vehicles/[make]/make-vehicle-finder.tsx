'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { vehicleDirectory } from '@/app/preview/shop/vehicle-navigation';
import { CatalogueFilterPanel } from '@/app/shop/catalogue-filter-panel';
import { StickyFilters, VehicleFilterFields, type FinderField } from '@/app/shop/vehicle-filter-select';
import { openDialog } from '@/lib/open-dialog';
import { vehicleBrowseHref } from '@/lib/shop/routes';
import s from '@/app/shop/vehicle-results.module.css';

type Props = ReturnType<typeof vehicleDirectory> & { current: string; upgrade?: string };

export function MakeVehicleFinder({ current, upgrade, makes, models }: Props) {
  const router = useRouter();
  const panel = useRef<HTMLDialogElement>(null);
  const [make, setMake] = useState(current);
  const pendingMake = useRef(false);

  function navigate(destination?: string, model?: string) {
    // A native popover also fires its close event after a model was chosen.
    pendingMake.current = false;
    panel.current?.close();
    if (destination === current && !model) return;
    router.push(vehicleBrowseHref(destination, model, undefined, destination === current ? upgrade : undefined));
  }

  // Advance directly to Model. Dismissing it keeps the newly selected make.
  function select(field: FinderField, slug?: string) {
    if (field === 'vehicle' && slug) {
      pendingMake.current = true;
      setMake(slug);
      return;
    }
    if (field === 'vehicle') navigate();
    if (field === 'generation') navigate(make, slug);
  }

  const fields = {
    selection: { vehicle: [make], generation: [], version: [], body_style: [], upgrade: [], supplier: [] },
    makes, models: models[make] ?? [], categories: [], building: false, onSelect: select,
  };

  return <>
    <CatalogueFilterPanel panel={panel} title="Find your vehicle" dismiss={() => navigate(make)}>
      <div className={s.options} data-lenis-prevent>
        <VehicleFilterFields {...fields} mobile />
      </div>
    </CatalogueFilterPanel>
    <StickyFilters {...fields} openFilters={() => openDialog(panel.current)} onVehicleClose={() => {
      if (pendingMake.current) navigate(make);
    }} />
  </>;
}
