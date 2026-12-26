import { IntentLink } from '@/components/intent-link';
import styles from './partner-breadcrumbs.module.css';

type Props = { partner: { slug: string; name: string }; marque?: string; model?: string };

export function PartnerBreadcrumbs({ partner, marque, model }: Props) {
  const items = [
    { name: 'BRANDS', href: '/brands' },
    { name: partner.name, href: `/brands/${partner.slug}` },
    ...(marque ? [{ name: marque, href: `/brands/${partner.slug}/${marque.toLowerCase().replaceAll(' ', '-')}` }] : []),
    ...(model ? [{ name: model, href: '' }] : []),
  ];
  return <nav className={styles.trail} aria-label="Breadcrumb">
    {items.map((item, index) => <span key={item.name} className={styles.item}>
      {index > 0 && <span aria-hidden="true">/</span>}
      {index === items.length - 1 ? <span aria-current="page">{item.name}</span> : <IntentLink href={item.href}>{item.name}</IntentLink>}
    </span>)}
  </nav>;
}
