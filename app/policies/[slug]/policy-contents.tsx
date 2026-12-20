'use client';

import { ChevronDown } from '@/components/icons';
import { useEffect, useState } from 'react';
import styles from './policy.module.css';

export function PolicyContents({ sections }: { sections: { id: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id)).filter(el => el !== null);
    // Update only when a heading crosses the reading line below the site header.
    const line = 160;
    const observer = new IntersectionObserver(() => {
      const current = headings.findLast(heading => heading.getBoundingClientRect().top <= line);
      setActive(current?.id ?? '');
    }, { rootMargin: `-${line}px 0px 0px`, threshold: 1 });
    headings.forEach(heading => observer.observe(heading));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav className={styles.contents} aria-label="Policy contents">
      <span className={styles.label}>Contents</span>
      <button type="button" aria-expanded={open} aria-controls="policy-sections" onClick={() => setOpen(!open)}>
        Contents <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id="policy-sections" className={styles.links}>
        {sections.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
