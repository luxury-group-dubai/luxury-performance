'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from '@/components/icons';
import { PillFilter, FilterAccordion } from '@/components/filter-accordion';
import { PriceRangeControls } from './price-range';
import styles from './shop-sort-menu.module.css';

const sortOptions = [['', 'Default'], ['name', 'A–Z'], ['price-up', 'Low Price'], ['price-down', 'High Price'], ['newest', 'Newest'], ['oldest', 'Oldest']] as const;

export function ShopSortMenu({ floor, ceiling, sort, minPrice, maxPrice, onSort, onPrice, mobileFilters, activeCategory }: {
  floor: number;
  ceiling: number;
  sort: string;
  minPrice?: string;
  maxPrice?: string;
  mobileFilters?: ReactNode;
  activeCategory?: string;
  onSort: (value: string) => void;
  onPrice: (min?: string, max?: string) => void;
}) {
  const activeSort = sort ? sortOptions.find(([value]) => value === sort)?.[1] : undefined;
  const [open, setOpen] = useState<'category' | 'sort' | null>(null);
  const id = useId();
  const sortTrigger = useRef<HTMLButtonElement>(null);
  const categoryTrigger = useRef<HTMLButtonElement>(null);
  const min = Math.max(floor, Math.min(ceiling, Number(minPrice ?? floor) || floor));
  const max = Math.max(min, Math.min(ceiling, Number(maxPrice ?? ceiling) || ceiling));

  return <div className={styles.menu} data-mobile-category={mobileFilters !== undefined || undefined} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null);
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      setOpen(null);
      (open === 'category' ? categoryTrigger : sortTrigger).current?.focus();
    }
  }}>
    {mobileFilters !== undefined && <div className={styles.categoryGroup}>
      <button type="button" className={styles.trigger} ref={categoryTrigger}
        aria-label={activeCategory ? `Category: ${activeCategory}` : undefined} aria-expanded={open === 'category'} aria-controls={`${id}-category`} onClick={() => setOpen(open === 'category' ? null : 'category')}>
        <span>{activeCategory || 'Category'}</span> <ChevronDown className={styles.chevron} size={13} aria-hidden="true" />
      </button>
    </div>}
    <div className={styles.sortGroup}>
      <button type="button" className={styles.trigger} ref={sortTrigger} aria-expanded={open === 'sort'}
        aria-controls={`${id}-sort`} onClick={() => setOpen(open === 'sort' ? null : 'sort')}>
        <span>{activeSort ? `Sort by: ${activeSort}` : 'Sort by'}</span> <ChevronDown className={styles.chevron} size={13} aria-hidden="true" />
      </button>
    </div>
    {open === 'category' && <div className={`${styles.popover} ${styles.categoryPopover}`} id={`${id}-category`}>
      <div className={styles.scroll}>{mobileFilters}</div>
    </div>}
    {open === 'sort' && <div className={styles.popover} id={`${id}-sort`}>
      <div className={styles.scroll}>
        <PillFilter collapsible={false} title="SORT BY" value={sort} options={sortOptions} onChange={onSort} />
        {ceiling > floor && <FilterAccordion collapsible={false} title="PRICE RANGE">
          <PriceRangeControls key={`${floor}:${ceiling}:${min}:${max}`} floor={floor} ceiling={ceiling} min={min} max={max}
            onApply={(low, high) => onPrice(low > floor ? String(low) : undefined, high < ceiling ? String(high) : undefined)} />
        </FilterAccordion>}
      </div>
    </div>}
  </div>;
}
