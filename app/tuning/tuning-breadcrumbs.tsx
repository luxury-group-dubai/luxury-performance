import Link from 'next/link';
import { ChevronRight } from '@/components/icons';
import landing from '@/app/vehicles/[make]/brand.module.css';

export function TuningBreadcrumbs({ current }: { current?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={landing.trail}>
      <Link href="/">Home</Link>
      <ChevronRight size={12} aria-hidden />
      {current && <>
        <Link href="/tuning">LXP Tuning</Link>
        <ChevronRight size={12} aria-hidden />
      </>}
      <span aria-current="page">{current ?? 'LXP Tuning'}</span>
    </nav>
  );
}
