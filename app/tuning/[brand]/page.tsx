import type { Metadata } from 'next';
import Link from 'next/link';
import { TuningBreadcrumbs } from '../tuning-breadcrumbs';
import { notFound } from 'next/navigation';
import { ActionLabel } from '@/components/action-label';
import { ArrowLeft } from '@/components/icons';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { defaultSocialImage } from '@/lib/social-images';
import profiles from '../../vehicles/model-profiles.json';
import catalogue from '../packages.json';
import { Emblem, BrandPackages } from '../package-finder';
import { tuningPath } from '../tuning-path';
import s from '../packages.module.css';

type Props = { params: Promise<{ brand: string }> };
const artwork: Record<string, string> = {
  'alfa-romeo': profiles['alfa-romeo/4c'],
  alpina: profiles['alpina/b3'],
  'aston-martin': profiles['aston-martin/vanquish'],
  audi: profiles['audi/rs6'],
  bentley: profiles['bentley/bentayga'],
  bmw: profiles['bmw/m4'],
  dodge: profiles['dodge/viper'],
  'land-rover': profiles['range-rover/sport'],
  maserati: profiles['maserati/granturismo'],
  'mercedes-amg': profiles['mercedes/g63'],
  porsche: profiles['porsche/911'],
  vw: profiles['volkswagen/gti'],
};
const novitec: Record<string, string> = {
  ferrari: '296-gtb-profile-v3',
  lamborghini: 'huracan-sto-profile-v3',
  mclaren: 'mclaren-720s-coupe-v2',
  'rolls-royce': 'ghost-profile-v3',
};

const introductions: Record<string, string> = {
  'alfa-romeo': 'Explore tuning for the 4C, Giulia and Stelvio, or match your 159 by engine and model year.',
  alpina: 'Compare petrol and diesel packages across the B and D ranges, including Touring and Gran Coupe models.',
  'aston-martin': 'Find power and torque figures for the V8 Vantage, DB11, DBS Superleggera, DBX and Vanquish.',
  audi: 'Compare tuning options across the Audi range, from the A4 Avant to the RS6. Use the generation and engine codes to narrow your search.',
  bentley: 'Compare engine options for the Bentayga, Flying Spur and Mulsanne, or select your Continental by body style.',
  bmw: 'Find your BMW by model and body style, then compare engine outputs and hardware for your generation.',
  bugatti: 'Compare the available Chiron and Veyron packages and speak to our Dubai team about your specific car.',
  cupra: 'Choose your Ateca, Formentor, Leon or Leon ST to compare packages by engine and factory power.',
  dodge: 'Explore tuning packages for the Viper Roadster, Caliber, Journey and Nitro. Match your engine and drivetrain to the package.',
  ferrari: 'Compare power, torque and hardware for your Ferrari, from the 296 GTB and GTS to the 12Cilindri and Spider.',
  fiat: 'Find a package for your Fiat, from the 124 Spider to the 500 and Panda. Match the engine and factory power to your car.',
  lamborghini: 'Compare tuning packages for the Huracán, Revuelto, Temerario and Urus, including the hardware each package calls for.',
  'land-rover': 'Explore engine tuning for Defender, Discovery and Range Rover models, including the Sport, Evoque and Velar.',
  maserati: 'Compare power and torque options for the Ghibli, GranTurismo and Quattroporte, including the Trofeo.',
  mclaren: 'Browse McLaren packages by model group. Our Dubai team will confirm which options apply to your car.',
  'mercedes-amg': 'Find your AMG by model, engine and chassis code, from the A 45 and C 63 to the G 63 and GT.',
  porsche: 'Match your 911, 718, Cayenne or Panamera by generation, then compare output figures and hardware options.',
  'rolls-royce': 'Explore packages for the Cullinan, Ghost and Phantom. Match the factory V12 output to your car.',
  vw: 'Compare tuning across Golf generations, or find your Polo, Tiguan or Touareg by engine and factory power.',
};

export function generateStaticParams() {
  return catalogue.map(make => ({ brand: make.slug }));
}

async function resolveBrand({ params }: Props) {
  const { brand } = await params;
  const make = catalogue.find(item => item.slug === brand);
  if (!make) notFound();
  return make;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const make = await resolveBrand(props);
  const title = 'Performance Packages for ' + make.name + ' in Dubai';
  const description = introductions[make.slug];
  const url = tuningPath({ make });
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', images: [defaultSocialImage] } };
}

export default async function TuningBrandPage(props: Props) {
  const make = await resolveBrand(props);
  const { name, slug } = make;
  const image = artwork[slug] ? '/images/brand-models/' + artwork[slug] + '.webp'
    : novitec[slug] ? '/images/novitec-models/shop-profiles/' + novitec[slug] + '.webp' : null;
  return <div className={s.page}>
    <header className={s.brandHero}>
      <div>
        <TuningBreadcrumbs current={name} />
        <h1>Performance Packages <span>for {name}</span></h1>
        <p>{introductions[slug]}</p>
        <Link href={tuningPath({})} className={s.secondary + ' ' + s.changeBrand}>
          <ArrowLeft size={17} aria-hidden="true" />
          <ActionLabel>Change brand</ActionLabel>
        </Link>
      </div>
      <div className={s.brandArt}>
        {image ? <SelectorCarCutout src={image} loading="eager" sizes="(max-width: 760px) 85vw, 45vw" />
          : <Emblem make={{ name, slug }} large />}
      </div>
    </header>
    <BrandPackages make={make} />
  </div>;
}

