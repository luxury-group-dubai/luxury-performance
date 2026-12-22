'use client';

import { openDialog } from '@/lib/open-dialog';
import { useRef, useId } from 'react';
import { Check, ChevronDown, X } from '@/components/icons';
import { useCatalogueDropdown } from './use-catalogue-dropdown';
import s from './vehicle-results.module.css';

const sortOptions = [
  { value: '', name: 'Featured' },
  { value: 'price-up', name: 'Price — Low to High', short: 'Low Price' },
  { value: 'price-down', name: 'Price — High to Low', short: 'High Price' },
  { value: 'newest', name: 'Newest' },
  { value: 'oldest', name: 'Oldest' },
  { value: 'name', name: 'Name — A–Z', short: 'A–Z' },
];

export function VehicleSort({ sort, onSort, defaultLabel = 'Featured', fixedMobileLabel = false }: {
  defaultLabel?: string;
  fixedMobileLabel?: boolean;
  sort: string;
  onSort: (value: string) => void;
}) {
  const current = sortOptions.find(option => option.value === sort) ?? sortOptions[0];
  const dropdown = useRef<HTMLDivElement>(null);
  useCatalogueDropdown(dropdown);
  const trigger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const id = useId();

  function close() {
    if (sheet.current?.open) sheet.current.close();
    else dropdown.current?.hidePopover();
  }

  const choices = <div className={s.sortChoices} role="group" aria-label="Sort products">
    {sortOptions.map(option => <button key={option.value} type="button" aria-pressed={option === current}
      onClick={() => { close(); onSort(option.value); }}>
      {option.value ? option.name : defaultLabel}
      {option === current && <Check size={16} aria-hidden />}
    </button>)}
  </div>;

  return <div className={s.sortMenu}>
    <button type="button" className={`${s.sortTrigger} ${s.longSort}`} ref={trigger}
      popoverTarget={id}>
      {current.value ? current.name : 'Sort by'} <ChevronDown size={13} aria-hidden />
    </button>
    <button type="button" className={`${s.sortTrigger} ${s.shortSort}`} aria-haspopup="dialog"
      aria-describedby={fixedMobileLabel ? id + '-current' : undefined}
      onClick={() => openDialog(sheet.current)}>
      {fixedMobileLabel || !current.value ? 'Sort by' : current.short ?? current.name} <ChevronDown size={13} aria-hidden />
    </button>
    {fixedMobileLabel && <span id={id + '-current'} hidden>Current order is {current.value ? current.name : defaultLabel}</span>}
    <div id={id} ref={dropdown} className={s.dropdown} popover="auto"
      onBeforeToggle={event => {
        // Older browsers can show popovers but cannot anchor them to the sticky toolbar.
        if (event.newState !== 'open' || CSS.supports('top: anchor(bottom)') || !trigger.current) return;
        const bounds = trigger.current.getBoundingClientRect();
        event.currentTarget.style.top = (bounds.bottom + 2) + 'px';
        event.currentTarget.style.right = (document.documentElement.clientWidth - bounds.right) + 'px';
      }}>
      {choices}
    </div>
    <dialog ref={sheet} className={`${s.panel} ${s.sortSheet}`} aria-label="Sort by"
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={s.panelHead}>
        <h2>Sort by</h2>
        <button type="button" aria-label="Close sorting" onClick={close}><X size={20} /></button>
      </div>
      {choices}
    </dialog>
  </div>;
}
