import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PartnerBreadcrumbs } from '@/components/partner-breadcrumbs';
import { NewVehicleBadge } from '@/components/shop/new-vehicle-badge';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import models from './[make]/models.module.css';
import styles from './ferrari/versions.module.css';

type Version = {
  name: string;
  image?: string;
  href: string;
  action: string;
  description?: string;
  isNew?: boolean;
};

export function NovitecVersionPicker({ marque, model, introduction, versions }: {
  marque: string;
  model: string;
  introduction: string;
  versions: readonly Version[];
}) {
  return <div className={models.page}><div className={models.inner}>
    <PartnerBreadcrumbs partner={{ slug: 'novitec', name: 'NOVITEC' }} marque={marque} model={model} />
    <header className={models.heading}>
      <div><h1>Choose your {model}.</h1><p>{introduction}</p></div>
    </header>
    <ul className={`${models.grid} ${styles.grid}`} aria-label={`${marque} ${model} versions`}>
      {versions.map(version => <li key={version.href}><Link className={models.card} href={version.href}>
        {version.isNew && <NewVehicleBadge />}
        <span className={models.picture}>{version.image && <SelectorCarCutout src={version.image} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw" />}</span>
        <span className={models.cardLabel}><span><small>{marque}</small><strong>{version.name}</strong></span><ArrowUpRight size={20} aria-hidden="true" /></span>
        {version.description && <p className={styles.description}>{version.description}</p>}
        <span className={styles.action}>{version.action}</span>
      </Link></li>)}
    </ul>
  </div></div>;
}
