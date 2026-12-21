import type { ReactNode } from 'react';
import { ChevronDown } from '@/components/icons';
import styles from './filter-accordion.module.css';

export function FilterAccordion({ title, children, collapsible = true }: { title: string; children: ReactNode; collapsible?: boolean }) {
  if (!collapsible) return <div className={styles.accordion}>
    <p className={styles.heading}>{title}</p>
    {children}
  </div>;

  return <details className={styles.accordion} open>
    <summary>
      <span>{title}</span>
      <ChevronDown size={14} aria-hidden="true" />
    </summary>
    {children}
  </details>;
}

export function PillFilter({ title, value, options, onChange, collapsible }: {
  title: string;
  value: string;
  options: readonly (readonly [string, string])[];
  collapsible?: boolean;
  onChange: (value: string) => void;
}) {
  return <FilterAccordion title={title} collapsible={collapsible}>
    <div className={styles.options}>
      {options.map(([key, label]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  </FilterAccordion>;
}
