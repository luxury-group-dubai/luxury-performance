import { openDialog } from '@/lib/open-dialog';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Check, ChevronDown, GridSolid, Search, SquareSolid, X } from '@/components/icons';
import { searchVehicleOptions, type VehicleOption } from '@/lib/shop/catalogue-fitments';
import { useCatalogueDropdown } from './use-catalogue-dropdown';
import s from './vehicle-filter-select.module.css';

export type FinderField = 'vehicle' | 'generation' | 'version' | 'upgrade';
type FieldsProps = {
  selection: Record<FinderField, string[]>;
  makes: VehicleOption[];
  models: VehicleOption[];
  versions: VehicleOption[];
  categories: VehicleOption[];
  onVehicleClose?: () => void;
  onVehicleOpen?: () => void;
  building: boolean;
  routed?: boolean;
  programmeSelector?: boolean;
  optionalVersion?: boolean;
  onApply?: () => void;
  onSelect: (field: FinderField, slug?: string) => void;
};

export const mobileCategoryNames: Record<string, string> = {
  'performance-and-exhausts': 'Exhausts',
  'body-kits-and-aero': 'Body kits',
  accessories: 'Accessories',
};

function useStickyPin(enabled = true) {
  const finder = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = finder.current;
    if (!enabled || !element) return;
    let observer: IntersectionObserver;
    function observe(bar: HTMLDivElement) {
      observer?.disconnect();
      const top = parseFloat(getComputedStyle(bar).top);
      if (!Number.isFinite(top)) return;
      // Exclude the first pixel of the pinned bar from the observation area.
      observer = new IntersectionObserver(([entry]) => {
        // Stay compact while the end of the catalogue pushes the bar behind the header.
        bar.toggleAttribute('data-pinned', entry.boundingClientRect.top < top + 1);
      }, { rootMargin: `-${top + 1}px 0px 0px`, threshold: [0, 1] });
      observer.observe(bar);
    }
    const resize = new ResizeObserver(() => observe(element));
    resize.observe(element);
    return () => {
      resize.disconnect();
      observer?.disconnect();
    };
  }, [enabled]);

  return finder;
}

export function StickyFilters({ openFilters, systemBoundary, ...props }: FieldsProps & {
  systemBoundary?: RefObject<HTMLElement | null>;
  openFilters: (mode: 'vehicle' | 'system') => void;
}) {
  const finder = useStickyPin();
  const [pastProducts, setPastProducts] = useState(false);
  useEffect(() => {
    const section = systemBoundary?.current;
    if (!section) return;
    let observer: IntersectionObserver;
    function observe(element: HTMLElement) {
      observer?.disconnect();
      const offset = parseFloat(getComputedStyle(element).scrollMarginTop) + 12;
      if (!Number.isFinite(offset)) return;
      observer = new IntersectionObserver(([entry]) => {
        setPastProducts(entry.boundingClientRect.bottom <= offset + 1);
      }, { rootMargin: '-' + offset + 'px 0px 0px' });
      observer.observe(element);
    }
    const resize = new ResizeObserver(() => observe(section));
    resize.observe(section);
    return () => { resize.disconnect(); observer?.disconnect(); };
  }, [systemBoundary]);
  const building = props.building || (!!systemBoundary && pastProducts);
  const make = props.makes.find(option => option.slug === props.selection.vehicle[0])?.name;
  const model = props.models.find(option => option.slug === props.selection.generation[0])?.name;
  const version = props.selection.version.length === 1
    ? props.versions.find(option => option.slug === props.selection.version[0])?.name : undefined;
  const detail = version && model && version.startsWith(model) ? version : [model, version].filter(Boolean).join(' ');
  const vehicle = [make, detail].filter(Boolean).join(' ');

  return <div ref={finder} className={s.sticky} role="region" aria-label="Catalogue filters">
    <div className={s.bar} data-sticky-finder="" data-building={building || undefined}>
      <VehicleFilterFields {...props} building={building} mobile={false} />
      <div className={s.mobileTools}>
        <button type="button" className={s.summary} aria-haspopup="dialog" onClick={() => openFilters(building && props.routed ? 'system' : 'vehicle')}
          aria-label={vehicle ? 'Find your vehicle, ' + vehicle : undefined}>
          <span key={vehicle}>{vehicle || 'Find your vehicle'}</span>
          <ChevronDown size={13} aria-hidden />
        </button>
      </div>
    </div>
  </div>;
}

export function MobileCatalogueTools({ revealWhenPinned = false, selectedCategories, openFilters, sortMenu, singleColumn, onColumnChange }: {
  revealWhenPinned?: boolean;
  selectedCategories: Pick<VehicleOption, 'slug' | 'name'>[] | null;
  openFilters: (mode: 'categories') => void;
  sortMenu: ReactNode;
  singleColumn: boolean;
  onColumnChange: (single: boolean) => void;
}) {
  const tools = useStickyPin(revealWhenPinned);
  const categoryLabel = !selectedCategories ? null : selectedCategories.length > 1
    ? `Categories (${selectedCategories.length})`
    : selectedCategories.length === 1
      ? mobileCategoryNames[selectedCategories[0].slug] ?? selectedCategories[0].name
      : 'Categories';
  const controls = <div className={s.productTools} role="group" aria-label="Product controls">
    {categoryLabel && <button type="button" className={s.categories} aria-haspopup="dialog" onClick={() => openFilters('categories')}>
      {categoryLabel} <ChevronDown size={13} aria-hidden />
    </button>}
    {sortMenu}
    <div className={s.columnPicker} role="group" aria-label="Product layout">
      <button type="button" aria-label="One column" aria-pressed={singleColumn} onClick={() => onColumnChange(true)}>
        <SquareSolid size={20} aria-hidden />
      </button>
      <button type="button" aria-label="Two columns" aria-pressed={!singleColumn} onClick={() => onColumnChange(false)}>
        <GridSolid size={20} aria-hidden />
      </button>
    </div>
  </div>;
  return revealWhenPinned ? <div ref={tools} className={s.revealTools}>{controls}</div> : controls;
}

export function VehicleFilterFields({ mobile, selection, makes, models, versions, categories, onSelect, onVehicleClose, onVehicleOpen, building, routed, programmeSelector, optionalVersion, onApply }: FieldsProps & { mobile: boolean }) {
  const fields = useRef<HTMLDivElement>(null);
  const make = useRef<HTMLButtonElement>(null);
  const model = useRef<HTMLButtonElement>(null);
  const version = useRef<HTMLButtonElement>(null);
  const category = useRef<HTMLButtonElement>(null);

  function advance(field: FinderField) {
    const next = field === 'vehicle' ? model.current : version.current;
    const available = field === 'vehicle' ? models : versions;
    const count = building ? available.length : available.filter(option => option.count > 0).length;
    // The updated selection has rendered. Finish here for makes without
    // models (Universal) and models with no further choice to make.
    if (!next || (field === 'generation' && optionalVersion) || count < (field === 'vehicle' ? 1 : 2)) {
      onApply?.();
      return;
    }
    if (!mobile && next.getBoundingClientRect().bottom > window.innerHeight - 12) {
      next.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    next.focus({ preventScroll: true });
    next.click();
  }

  function field(key: FinderField, title: string, plural: string, options: VehicleOption[], trigger: Props['trigger']) {
    return <VehicleFilterSelect title={title} plural={plural} options={options} selected={selection[key]}
      mobile={mobile} trigger={trigger} immediate={routed && key !== 'upgrade' && (!mobile || key === 'version')} onSelect={slug => onSelect(key, slug)}
      building={building} onDone={onApply}
      onDismiss={() => {
        if (!fields.current?.querySelector(':popover-open')) onVehicleClose?.();
      }}
      onOpen={onVehicleOpen}
      searchable={key !== 'upgrade'} onAdvance={key === 'vehicle' || key === 'generation' ? () => {
        // A conditional Programme field only gets its ref after the Model field's layout effect.
        if (programmeSelector && key === 'generation') queueMicrotask(() => advance(key));
        else advance(key);
      } : undefined} />;
  }
  return <div ref={fields} className={s.fields}>
    {field('vehicle', 'Make', 'makes', makes, make)}
    {!selection.vehicle.includes('universal') && <>
      {field('generation', 'Model', 'models', models, model)}
      {programmeSelector
        ? versions.length > 1 && field('version', 'Programme', 'programmes', versions, version)
        : field('version', 'Version', 'versions', versions, version)}
    </>}
    {!mobile && (building || categories.length > 0) && field('upgrade', 'Category', 'categories', categories, category)}
  </div>;
}

type Props = {
  immediate?: boolean;
  title: string;
  plural: string;
  options: VehicleOption[];
  selected: string[];
  mobile: boolean;
  searchable: boolean;
  building: boolean;
  trigger: RefObject<HTMLButtonElement | null>;
  onAdvance?: () => void;
  onDone?: () => void;
  onDismiss?: () => void;
  onOpen?: () => void;
  onSelect: (slug?: string) => void;
};

function VehicleFilterSelect({ immediate, title, plural, options, selected, mobile, searchable, building, trigger, onAdvance, onDone, onDismiss, onOpen, onSelect }: Props) {
  const id = useId();
  const anchor = '--vehicle-' + plural;
  const dropdown = useRef<HTMLDivElement>(null);
  useCatalogueDropdown(dropdown);
  const pending = useRef<string | null>(null);
  const multiple = !immediate && !onAdvance;
  const sheet = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const chosen = options.filter(option => selected.includes(option.slug));
  const names = chosen.map(option => option.name);
  const summary = names.length ? names.slice(0, 2).join(', ') : 'All ' + plural;
  const filtered = searchVehicleOptions(options, query);
  const searchLabel = 'Search ' + plural;

  // Wait for the URL update to populate the next field. Restoring a link or
  // removing a choice should never open a menu.
  useLayoutEffect(() => {
    if (!pending.current || !selected.includes(pending.current)) return;
    pending.current = null;
    if (!sheet.current?.open && !dropdown.current?.matches(':popover-open')) return;
    close();
    onAdvance?.();
  }, [selected, onAdvance]);

  function close() {
    sheet.current?.close();
    dropdown.current?.hidePopover();
  }

  function choose(slug: string) {
    if (immediate) {
      close();
      onSelect(slug);
      return;
    }
    if (!multiple) {
      if (selected.includes(slug)) {
        close();
        if (mobile) onAdvance?.();
        return;
      }
      pending.current = slug;
    }
    onSelect(slug);
  }

  const content = <>
    <div className={s.header}>
      <strong tabIndex={mobile ? -1 : undefined}>{title}</strong>
      {(!building || multiple) && <button type="button" disabled={!chosen.length && !(mobile && plural === 'models')}
        onClick={() => {
          if (immediate || (mobile && !multiple)) close();
          onSelect();
        }}>{mobile && plural === 'models' ? 'All models' : 'Clear'}</button>}
      {mobile && !multiple && <button type="button" aria-label={'Close ' + title} onClick={close}><X size={18} /></button>}
    </div>
    {searchable && <label className={s.search}>
      <Search size={16} aria-hidden />
      <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={query}
        onChange={event => setQuery(event.target.value)} />
    </label>}
    <div className={s.list} data-lenis-prevent key={query} role="group" aria-label={title}>
      {!filtered.length && <p role="status">No matching {plural}</p>}
      {filtered.map(({ slug, name, group, count }, index) => {
        const checked = selected.includes(slug);
        return <div key={slug}>
          {group && group !== filtered[index - 1]?.group && <strong>{group}</strong>}
          <button type="button" className={s.row} disabled={!building && !checked && !count} onClick={() => choose(slug)}
            aria-current={multiple ? undefined : checked} aria-pressed={multiple ? checked : undefined}>
            {name}
            {!building && <span aria-hidden>{count}</span>}
            {multiple && <Check size={16} aria-hidden />}
          </button>
        </div>;
      })}
    </div>
  </>;

  return <div className={s.field} inert={building && plural === 'categories'}>
    <span id={id + '-label'}>{title}</span>
    <button type="button" className={s.trigger} ref={trigger} disabled={!options.length}
      aria-labelledby={id + '-label ' + id + '-value'} title={names.join(', ')}
      style={mobile ? undefined : { anchorName: anchor }}
      popoverTarget={mobile ? undefined : id} aria-haspopup={mobile ? 'dialog' : undefined}
      onClick={mobile ? () => openDialog(sheet.current) : undefined}>
      <span id={id + '-value'}>{summary}</span>
      {names.length > 2 && <b>+{names.length - 2}</b>}
      <ChevronDown size={15} aria-hidden />
    </button>
    {mobile ? <dialog ref={sheet} aria-label={title} className={s.sheet} onClose={() => setQuery('')}
      onClick={event => { if (event.target === event.currentTarget) sheet.current?.close(); }}>
      <div className={s.contents}>
        {content}
        {multiple && <button type="button" className={s.done} onClick={() => {
          close();
          onDone?.();
        }}>Done</button>}
      </div>
    </dialog> : <div ref={dropdown} id={id} className={s.dropdown} popover="auto" style={{ positionAnchor: anchor }}
      onBeforeToggle={event => {
        if (event.newState !== 'open' || !trigger.current) return;
        onOpen?.();
        const rect = trigger.current.getBoundingClientRect();
        const style = event.currentTarget.style;
        const width = Math.max(280, rect.width);
        style.left = Math.min(rect.left, window.innerWidth - width - 12) + 'px';
        style.width = width + 'px';
        const below = window.innerHeight - rect.bottom;
        const above = below < 300 && rect.top - 90 > below;
        style.maxHeight = Math.min(402, above ? rect.top - 102 : below - 14) + 'px';
        event.currentTarget.dataset.above = String(above);
        if (!CSS.supports('position-anchor: --vehicle')) {
          style.top = above ? 'auto' : rect.bottom + 6 + 'px';
          style.bottom = above ? window.innerHeight - rect.top + 6 + 'px' : 'auto';
        }
      }}
      onToggle={event => {
        if (event.newState === 'open') event.currentTarget.querySelector('input')?.focus({ preventScroll: true });
        else {
          pending.current = null;
          setQuery('');
          onDismiss?.();
        }
      }}>
      {content}
    </div>}
  </div>;
}
