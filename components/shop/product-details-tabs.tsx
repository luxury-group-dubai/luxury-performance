'use client';

import { useId, useState, type ReactNode } from 'react';
import styles from './product-details-tabs.module.css';

export type DetailTab = { key: string; label: string; content: ReactNode };

export function ProductDetailsTabs({ label, tabs, className }: {
  label: string;
  tabs: readonly [DetailTab, ...DetailTab[]];
  className?: string;
}) {
  const prefix = useId();
  const [active, setActive] = useState(tabs[0].key);

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className={styles.tabList}>
        {tabs.map((tab, index) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`${prefix}-tab-${tab.key}`}
            aria-controls={`${prefix}-panel-${tab.key}`}
            aria-selected={active === tab.key}
            tabIndex={active === tab.key ? 0 : -1}
            onFocus={() => setActive(tab.key)}
            onClick={() => setActive(tab.key)}
            onKeyDown={event => {
              let next = index;
              if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
              else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
              else if (event.key === 'Home') next = 0;
              else if (event.key === 'End') next = tabs.length - 1;
              else return;
              event.preventDefault();
              document.getElementById(`${prefix}-tab-${tabs[next].key}`)?.focus();
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {tabs.map(tab => (
        <div
          key={tab.key}
          className={styles.panel}
          id={`${prefix}-panel-${tab.key}`}
          role="tabpanel"
          aria-labelledby={`${prefix}-tab-${tab.key}`}
          hidden={active !== tab.key}
          tabIndex={0}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
