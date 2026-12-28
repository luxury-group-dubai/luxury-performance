import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from '@/components/icons';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { zacoeBrandPath, zacoeKitImage, type ZacoeModel } from '@/lib/shop/zacoe-range';
import shared from '../novitec/catalogue.module.css';
import s from './vehicle-pages.module.css';

export function ZacoeVehicleCards({ makes, models, make }: {
  makes?: readonly {slug: string; name: string}[]; models: readonly ZacoeModel[]; make?: string;
}) {
  const entries = make
    ? models.filter(model => model.make === make).map(model => ({
        key: model.model, name: model.modelName, make: model.make, href: zacoeBrandPath(make, model.model),
        image: zacoeKitImage(model.kits[0].id), alt: model.makeName + ' ' + model.modelName,
      }))
    : (makes ?? []).flatMap(make => {
        const first = models.find(model => model.make === make.slug);
        return first ? [{key: make.slug, name: make.name, make: make.slug, href: zacoeBrandPath(make.slug),
          image: zacoeKitImage(first.kits[0].id), alt: first.makeName + ' ' + first.modelName}] : [];
      });
  const title = make ? 'Shop by model' : 'Shop by vehicle';
  return <section className={shared.group} aria-labelledby={make ? 'zacoe-models-heading' : 'zacoe-makes-heading'}>
    <h2 id={make ? 'zacoe-models-heading' : 'zacoe-makes-heading'}>{title}</h2>
    <nav id={make ? 'models' : 'vehicles'} className={shared.makes + ' ' + s.vehicleGrid} aria-label={title}>
      {entries.map(item => <Link key={item.key} href={item.href} prefetch={false}>
        <span className={shared.photo + ' ' + s.vehiclePhoto}>
          <Image src={item.image} alt={item.alt} width={1920} height={1200} quality={90}
            sizes="(max-width: 760px) 42vw, 22vw" />
        </span>
        <span className={shared.name + ' ' + s.vehicleCaption}><span className={s.cardLabel}>
          {!make && <span className={s.cardEmblem}><ManufacturerLogo make={item.make} name={item.name} preferEmblem paper emblemSizes="32px" /></span>}{item.name}
        </span><ArrowUpRight size={17} aria-hidden /></span>
      </Link>)}
    </nav>
  </section>;
}
