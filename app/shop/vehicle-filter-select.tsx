import { useId, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Check, ChevronDown, Search, X } from '@/components/icons';
import { searchVehicleOptions, type VehicleOption } from '@/lib/shop/catalogue-fitments';
import { useCatalogueDropdown } from './use-catalogue-dropdown';
import s from './vehicle-filter-select.module.css';

type Field = 'vehicle' | 'generation' | 'version';
type FieldsProps = {
  mobile: boolean;
  selection: Record<Field, string[]>;
  makes: VehicleOption[];
  models: VehicleOption[];
  versions: VehicleOption[];
  onSelect: (field: Field, slug?: string) => void;
};

export function VehicleFilterFields({ mobile, selection, makes, models, versions, onSelect }: FieldsProps) {
  const make = useRef<HTMLButtonElement>(null);
  const model = useRef<HTMLButtonElement>(null);
  const version = useRef<HTMLButtonElement>(null);

  function advance(field: Field) {
    const next = field === 'vehicle' ? model.current : version.current;
    const available = field === 'vehicle' ? models : versions;
    if (!next || available.filter(option => option.count > 0).length < (field === 'vehicle' ? 1 : 2)) return;
    if (!mobile && next.getBoundingClientRect().bottom > window.innerHeight - 12) {
      next.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    next.focus({ preventScroll: true });
    next.click();
  }

  function field(key: Field, title: string, plural: string, options: VehicleOption[], trigger: Props['trigger']) {
    return <VehicleFilterSelect title={title} plural={plural} options={options} selected={selection[key]}
      mobile={mobile} trigger={trigger} onSelect={slug => onSelect(key, slug)}
      onAdvance={key === 'version' ? undefined : () => advance(key)} />;
  }
  return <div className={s.fields}>
    {field('vehicle', 'Vehicle make', 'makes', makes, make)}
    {!selection.vehicle.includes('universal') && <>
      {field('generation', 'Model', 'models', models, model)}
      {field('version', 'Version', 'versions', versions, version)}
    </>}
  </div>;
}

type Props = {
  title: string;
  plural: string;
  options: VehicleOption[];
  selected: string[];
  mobile: boolean;
  trigger: RefObject<HTMLButtonElement | null>;
  onAdvance?: () => void;
  onSelect: (slug?: string) => void;
};

function VehicleFilterSelect({ title, plural, options, selected, mobile, trigger, onAdvance, onSelect }: Props) {
  const id = useId();
  const anchor = '--vehicle-' + plural;
  const dropdown = useRef<HTMLDivElement>(null);
  useCatalogueDropdown(dropdown);
  const pending = useRef<string | null>(null);
  const multiple = !onAdvance;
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
    if (!multiple) {
      if (selected.includes(slug)) return close();
      pending.current = slug;
    }
    onSelect(slug);
  }

  const content = <>
    <div className={s.header}>
      <strong tabIndex={mobile ? -1 : undefined}>{title}</strong>
      <button type="button" disabled={!chosen.length} onClick={() => onSelect()}>Clear</button>
      {mobile && !multiple && <button type="button" aria-label={'Close ' + title} onClick={close}><X size={18} /></button>}
    </div>
    <label className={s.search}>
      <Search size={16} aria-hidden />
      <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={query}
        onChange={event => setQuery(event.target.value)} />
    </label>
    <div className={s.list} key={query} role="group" aria-label={title}>
      {!filtered.length && <p role="status">No matching {plural}</p>}
      {filtered.map(({ slug, name, group, count }, index) => {
        const checked = selected.includes(slug);
        return <div key={slug}>
          {group && group !== filtered[index - 1]?.group && <strong>{group}</strong>}
          <button type="button" className={s.row} disabled={!checked && !count} onClick={() => choose(slug)}
            aria-current={multiple ? undefined : checked} aria-pressed={multiple ? checked : undefined}>
            {name}
            <span aria-hidden>{count}</span>
            {multiple && <Check size={16} aria-hidden />}
          </button>
        </div>;
      })}
    </div>
  </>;

  return <div className={s.field}>
    <span id={id + '-label'}>{title}</span>
    <button type="button" className={s.trigger} ref={trigger} disabled={!options.length}
      aria-labelledby={id + '-label ' + id + '-value'} title={names.join(', ')}
      style={mobile ? undefined : { anchorName: anchor }}
      popoverTarget={mobile ? undefined : id} aria-haspopup={mobile ? 'dialog' : undefined}
      onClick={mobile ? () => sheet.current?.showModal() : undefined}>
      <span id={id + '-value'}>{summary}</span>
      {names.length > 2 && <b>+{names.length - 2}</b>}
      <ChevronDown size={15} aria-hidden />
    </button>
    {mobile ? <dialog ref={sheet} aria-label={title} className={s.sheet} onClose={() => setQuery('')}
      onClick={event => { if (event.target === event.currentTarget) sheet.current?.close(); }}>
      <div className={s.contents}>
        {content}
        {multiple && <button type="button" className={s.done} onClick={close}>Done</button>}
      </div>
    </dialog> : <div ref={dropdown} id={id} className={s.dropdown} popover="auto" style={{ positionAnchor: anchor }}
      onBeforeToggle={event => {
        if (event.newState !== 'open' || !trigger.current) return;
        const rect = trigger.current.getBoundingClientRect();
        const style = event.currentTarget.style;
        style.left = rect.left + 'px';
        style.width = Math.max(280, rect.width) + 'px';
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
        }
      }}>
      {content}
    </div>}
  </div>;
}
