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

const availabilityOptions = [
  { value: '', name: 'All availability' },
  { value: 'stock', name: 'In Stock' },
  { value: 'order', name: 'Special Order' },
];

export function VehicleSort({ sort, onSort, defaultLabel = 'Featured', availability = false }: {
  availability?: boolean;
  defaultLabel?: string;
  sort: string;
  onSort: (value: string) => void;
}) {
  const options: typeof sortOptions = availability ? availabilityOptions : sortOptions;
  const title = availability ? 'Availability' : 'Sort by';
  const current = options.find(option => option.value === sort) ?? options[0];
  const label = current.value || availability ? current.name : defaultLabel;
  const dropdown = useRef<HTMLDivElement>(null);
  useCatalogueDropdown(dropdown);
  const trigger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const id = useId();

  function close() {
    if (sheet.current?.open) sheet.current.close();
    else dropdown.current?.hidePopover();
  }

  const choices = <div className={s.sortChoices} role="group" aria-label={availability ? title : 'Sort products'}>
    {options.map(option => <button key={option.value} type="button" aria-pressed={option === current}
      onClick={() => { close(); onSort(option.value); }}>
      {option.value || availability ? option.name : defaultLabel}
      {option === current && <Check size={16} aria-hidden />}
    </button>)}
  </div>;

  return <div className={s.sortMenu} data-availability={availability || undefined}>
    <button type="button" className={`${s.sortTrigger} ${s.longSort}`} ref={trigger}
      popoverTarget={id}>
      {current.value ? current.name : title} <ChevronDown size={13} aria-hidden />
    </button>
    <button type="button" className={`${s.sortTrigger} ${s.shortSort}`} aria-haspopup="dialog"
      aria-describedby={id + '-current'}
      onClick={() => openDialog(sheet.current)}>
      {current.value ? current.short ?? current.name : title} <ChevronDown size={13} aria-hidden />
    </button>
    <span id={id + '-current'} hidden>{availability ? 'Availability' : 'Current order is'} {label}</span>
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
    <dialog ref={sheet} className={`${s.panel} ${s.sortSheet}`} aria-label={title}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={s.panelHead}>
        <h2>{title}</h2>
        <button type="button" aria-label={availability ? 'Close availability' : 'Close sorting'} onClick={close}><X size={20} /></button>
      </div>
      {choices}
    </dialog>
  </div>;
}
