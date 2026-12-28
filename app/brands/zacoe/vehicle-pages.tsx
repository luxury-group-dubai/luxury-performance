import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { IntentLink } from '@/components/intent-link';
import { ArrowDown, ArrowUpRight, ChevronRight } from '@/components/icons';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { zacoeBrandPath, zacoeKitGallery, zacoeKitImage, type ZacoeModel } from '@/lib/shop/zacoe-range';
import { ZacoeFaq } from './faq';
import { ZacoeVehicleCards } from './vehicle-cards';
import { ZacoeLiveRange } from './page-content';
import { zacoeKitGuide, zacoeMakeContent, zacoeModelContent } from '@/lib/shop/zacoe-make-content';
import { VersionGallery } from '../novitec/version-gallery';
import version from '../novitec/version.module.css';
import shared from '../novitec/catalogue.module.css';
import multi from '../multi-make/catalogue.module.css';
import landing from '@/app/vehicles/[make]/brand.module.css';
import partner from '../partners.module.css';
import s from './vehicle-pages.module.css';

const photoRoot='/images/partners/zacoe/';
function VehicleHero({ vehicle, model = false }: { vehicle: ZacoeModel; model?: boolean }) {
  const {make, makeName, modelName} = vehicle;
  const name = model ? makeName + ' ' + modelName : makeName;
  const { hero: photo, intro } = model ? zacoeModelContent[vehicle.model] : zacoeMakeContent[make];
  const sizes = photo.split ? '(max-width:700px) 166vw, min(88vw, 1700px)' : '(max-width:700px) 100vw, min(53vw, 1020px)';
  const image = <Image src={photoRoot + photo.file} alt={photo.alt}
    style={{ objectPosition: photo.focus }} fill loading="eager" fetchPriority="high"
    quality={90} sizes={sizes} />;
  return <header className={landing.hero}>
    <div className={landing.heroVisual + ' ' + multi.finderSurface + ' ' + s.vehicleHero}>
      <div className={landing.heroCar + ' ' + s.vehicleHeroPhoto}>
        {photo.split ? <div className={s.firstPanel}>{image}</div> : image}
      </div>
      <nav aria-label="Breadcrumb" className={landing.trail + ' ' + s.trail}>
        <IntentLink href="/">Home</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands">Brands</IntentLink><ChevronRight size={12} aria-hidden />
        <IntentLink href="/brands/zacoe">ZACOE</IntentLink><ChevronRight size={12} aria-hidden />
        {model && <><IntentLink href={zacoeBrandPath(make)}>{makeName}</IntentLink><ChevronRight size={12} aria-hidden /></>}
        <span aria-current="page">{model ? modelName : makeName}</span>
      </nav>
      <div className={landing.heroCopy + ' ' + s.vehicleCopy}>
        <div className={landing.heroIdentity}>
          <div className={landing.badge} data-make={make}><ManufacturerLogo make={make} name={makeName} preferEmblem emblemSizes="64px" /></div>
          <h1>ZACOE {name}</h1>
        </div>
        <p>{intro}</p>
        <div className={s.heroLinks}>
          <a href={model ? '#parts' : '#models'}>{model ? 'Browse parts' : 'Shop by model'} <ArrowDown size={15} aria-hidden /></a>
          {model && <a href="#gallery">View gallery <ArrowDown size={15} aria-hidden /></a>}
        </div>
      </div>
    </div>
  </header>;
}

function ZacoeMakeGuide({make,models}: {make:{slug:string;name:string};models:readonly ZacoeModel[]}) {
  const content=zacoeMakeContent[make.slug];
  if (!content) return null;
  const id='zacoe-'+make.slug+'-guide';
  return <section className={shared.guide + ' ' + s.makeGuide} id="discover" aria-labelledby={id}>
    <div>
      <h2 id={id}>ZACOE {make.name} in the UAE &amp; GCC</h2>
      {content.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <nav className={s.makeGuideLinks} aria-label={'Explore ZACOE '+make.name+' models'}>
        {models.map(model => <Link key={model.model} href={zacoeBrandPath(model.make,model.model)} prefetch={false}>
          {model.makeName} {model.modelName} <ArrowUpRight size={15} aria-hidden />
        </Link>)}
      </nav>
    </div>
    <div className={s.makeGuidePhotos}>
      {content.photos.map(photo => <Link key={photo.file} href={zacoeBrandPath(make.slug, photo.model)} prefetch={false}>
        <Image src={photoRoot + photo.file} alt={photo.alt} fill quality={90} className={photo.leftPanel ? s.firstSpread : undefined}
          style={{ objectPosition: photo.focus }}
          sizes={photo.model === '296-gtb' ? '(max-width:700px) 77vw, 39vw' : '(max-width:700px) 46vw, 23vw'} />
      </Link>)}
    </div>
  </section>;
}

export function ZacoeMakePage({make,models}: {make:{slug:string;name:string};models:readonly ZacoeModel[]}) {
  const first=models[0];
  return <article className={landing.page} data-partner="zacoe">
    <VehicleHero vehicle={first} />
    <Suspense fallback={<div className={s.loading} aria-busy="true" />}>
      <ZacoeLiveRange make={make.slug} makeName={make.name}
        beforeProducts={<ZacoeVehicleCards make={make.slug} models={models} />} />
    </Suspense>
    <div className={partner.page}>
      <ZacoeMakeGuide make={make} models={models} />
      <Suspense fallback={null}><ZacoeFaq make={make} /></Suspense>
    </div>
  </article>;
}
export function ZacoeModelPage({ vehicle }: {vehicle:ZacoeModel}) {
  return <article className={landing.page + ' ' + version.version} data-partner="zacoe">
    <VehicleHero vehicle={vehicle} model />
    <Suspense fallback={<div className={s.loading} aria-busy="true" />}>
      <ZacoeLiveRange make={vehicle.make} modelTag={vehicle.tag} makeName={vehicle.makeName} modelName={vehicle.modelName}
        beforeProducts={vehicle.kits.length > 1 && <section className={shared.group} aria-labelledby="zacoe-programme">
        <h2 id="zacoe-programme">Choose your programme</h2>
        <nav className={shared.makes + ' ' + s.vehicleGrid} aria-label="Available kit programmes">
          {vehicle.kits.map(kit => <Link href={'?version='+kit.type+'#parts'} key={kit.id} prefetch={false}>
            <span className={shared.photo + ' ' + s.vehiclePhoto}>
              <Image src={zacoeKitImage(kit.id)} alt={kit.title} width={1920} height={1200} quality={90} sizes="(max-width:760px) 42vw, 22vw" />
            </span>
            <span className={shared.name + ' ' + s.vehicleCaption}><span className={s.cardLabel}>
              {kit.type==='widebody'?'Widebody Kit':'Soft Kit'}
            </span><ArrowUpRight size={17} aria-hidden /></span>
          </Link>)}
        </nav>
      </section>} />
    </Suspense>
    <div className={partner.page + ' ' + s.modelGallery}>
      {vehicle.kits.map((kit,index) => {
        const photos=zacoeKitGallery(kit);
        const galleryName='ZACOE '+kit.title;
        const angles=['Front three-quarter view','Rear three-quarter view','Side profile','Front detail','Rear detail'];
        return <section className={version.feature + ' ' + s.modelFeature} aria-labelledby={'zacoe-'+kit.id} key={kit.id}>
          <h2 id={'zacoe-'+kit.id}>{galleryName}</h2>
          <div className={version.notes}>
            {zacoeKitGuide[kit.id].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <Link className={version.textAction} href={'?version='+kit.type+'#parts'}>{'Shop '+(kit.type==='widebody'?'widebody':'soft-kit')+' parts'} <ArrowUpRight size={15} aria-hidden /></Link>
          </div>
          <VersionGallery photos={photos} detail={photos[0]} name={galleryName}
            detailAlt={galleryName+' front view'} galleryId={index===0?'gallery':'gallery-'+kit.type}
            productNames={photos.map((_,i)=>galleryName+' — '+angles[i])} quality={90}>
            <div className={version.links}>
              <a className={version.textAction} href="#parts">Back to parts <ArrowUpRight size={15} aria-hidden /></a>
              <Link className={version.textAction} href={zacoeBrandPath(vehicle.make)}>All ZACOE {vehicle.makeName} models <ArrowUpRight size={15} aria-hidden /></Link>
            </div>
          </VersionGallery>
        </section>;
      })}
      <Suspense fallback={null}><ZacoeFaq vehicle={vehicle} /></Suspense>
    </div>
  </article>;
}
