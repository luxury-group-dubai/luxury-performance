import { IntentLink } from '@/components/intent-link';
import { ChevronRight } from '@/components/icons';
import landing from '@/app/vehicles/[make]/brand.module.css';

export function TuningBreadcrumbs({ current }: { current?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={landing.trail}>
      <IntentLink href="/">Home</IntentLink>
      <ChevronRight size={12} aria-hidden />
      {current && <>
        <IntentLink href="/tuning">LXP Tuning</IntentLink>
        <ChevronRight size={12} aria-hidden />
      </>}
      <span aria-current="page">{current ?? 'LXP Tuning'}</span>
    </nav>
  );
}
