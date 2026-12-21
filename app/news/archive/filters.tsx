'use client';

import { useOptimistic, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from '@/components/icons';
import { PillFilter } from '@/components/filter-accordion';
import styles from '../news.module.css';

type ArchiveFilter = {
  key: string;
  label: string;
  options: readonly { id: string; label: string }[];
  value: string;
};

export function ArchiveFilters({ filters, query }: { filters: readonly ArchiveFilter[]; query: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useOptimistic<Record<string, string>>({ ...Object.fromEntries(filters.map(({ key, value }) => [key, value])), q: query });

  function navigate(selection: Record<string, string>, replace = false) {
    const query = new URLSearchParams(Object.entries(selection).filter(([, value]) => value)).toString();
    startTransition(() => {
      setValues(selection);
      const href = query ? `/news/archive?${query}` : '/news/archive';
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    });
  }

  return <aside className={styles.archiveFilters} aria-label="Filter stories" aria-busy={pending}>
    <label className={styles.archiveSearch}>
      Search news
      <span>
        <Search size={16} aria-hidden />
        <input type="search" name="q" value={values.q ?? ''} maxLength={120} placeholder="Search articles"
          aria-label="Search news" onChange={event => navigate({ ...values, q: event.target.value }, true)} />
      </span>
    </label>
    {filters.map(({ key, label, options }) => (
      <PillFilter key={key} title={label.toUpperCase()} value={values[key] ?? ''}
        options={[["", "All"], ...options.map(option => [option.id, option.label] as const)]}
        onChange={value => navigate({ ...values, [key]: value })} />
    ))}
    {Object.values(values).some(Boolean) && <button className={styles.archiveClear} type="button" onClick={() => navigate({})}>Clear filters</button>}
  </aside>;
}
