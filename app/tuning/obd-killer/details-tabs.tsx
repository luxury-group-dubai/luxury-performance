'use client';

import { useId, useState, type ReactNode } from 'react';
import styles from '../tuning.module.css';

const tabs = [
  { key: 'description', label: 'Description' },
  { key: 'compatibility', label: 'Compatibility & Fault Codes' },
  { key: 'installation', label: 'Installation & FAQ' },
] as const;

type TabKey = typeof tabs[number]['key'];

export function ObdDetailsTabs({ panels }: { panels: Record<TabKey, ReactNode> }) {
  const prefix = useId();
  const [active, setActive] = useState<TabKey>('description');

  return (
    <div className={styles.detailsTabs}>
      <div role="tablist" aria-label="OBD-Killer PRO details" className={styles.detailTabList}>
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
          className={styles.detailPanel}
          id={`${prefix}-panel-${tab.key}`}
          role="tabpanel"
          aria-labelledby={`${prefix}-tab-${tab.key}`}
          hidden={active !== tab.key}
          tabIndex={0}
        >
          {panels[tab.key]}
        </div>
      ))}
    </div>
  );
}
