import Link from 'next/link';
import { NewVehicleBadge } from '@/components/shop/new-vehicle-badge';
import { VehicleModelPicture } from '@/components/shop/vehicle-model-cards';
import s from './model-finder.module.css';

export type VersionOption = { label: string; name: string; href: string; profile?: string; count: number; versionCount?: number; isNew?: boolean };

type Props = {
  make: string;
  makeName: string;
  model: string;
  versions: VersionOption[];
  showImages?: boolean;
  onNavigate?: () => void;
};

export function VersionCards({ make, makeName, model, versions, showImages = true, onNavigate }: Props) {
  return <div className={s.versions}>
    {versions.map(version => {
      const count = version.versionCount ? version.versionCount + ' versions' : version.count + (version.count === 1 ? ' part' : ' parts');
      return <Link key={version.href} href={version.href} aria-label={version.name} aria-description={count}
        prefetch={false} onNavigate={onNavigate}>
        {showImages && <VehicleModelPicture paper make={make} makeName={makeName} model={model} profile={version.profile} />}
        <span className={s.versionName}>{version.label}</span>
        <span className={s.partCount}>{count}</span>
        {version.isNew && <NewVehicleBadge />}
      </Link>;
    })}
  </div>;
}
