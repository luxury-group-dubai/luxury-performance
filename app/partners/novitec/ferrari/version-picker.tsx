import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PartnerBreadcrumbs } from '@/components/partner-breadcrumbs';
import { NewVehicleBadge } from '@/components/shop/new-vehicle-badge';
import models from '../[make]/models.module.css';
import styles from './versions.module.css';

type Version = {
  name: string;
  image?: string;
  href: string;
  action: string;
  description?: string;
  isNew?: boolean;
};

export function FerrariVersionPicker({ model, introduction, versions }: {
  model: string;
  introduction: string;
  versions: readonly Version[];
}) {
  return <div className={models.page}><div className={models.inner}>
    <PartnerBreadcrumbs partner={{ slug: 'novitec', name: 'NOVITEC' }} marque="Ferrari" model={model} />
    <header className={models.heading}>
      <div><h1>Choose your {model}.</h1><p>{introduction}</p></div>
    </header>
    <ul className={`${models.grid} ${styles.grid}`} aria-label={`Ferrari ${model} versions`}>
      {versions.map(version => <li key={version.href}><Link className={models.card} href={version.href}>
        {version.isNew && <NewVehicleBadge />}
        <span className={models.picture}>{version.image && <Image src={version.image} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 45vw, 30vw" quality={90} className={models.image} />}</span>
        <span className={models.cardLabel}><span><small>Ferrari</small><strong>{version.name}</strong></span><ArrowUpRight size={20} aria-hidden="true" /></span>
        {version.description && <p className={styles.description}>{version.description}</p>}
        <span className={styles.action}>{version.action}</span>
      </Link></li>)}
    </ul>
  </div></div>;
}
