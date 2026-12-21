import type { Metadata } from 'next';
import hero from './novitec-296-speciale-engine.jpg';
import Image from 'next/image';
import Link from 'next/link';
import { TuningBreadcrumbs } from './tuning-breadcrumbs';
import { redirect } from 'next/navigation';
import catalogue from './packages.json';
import { modelAnchor, resolveTuningModel, tuningPath } from './tuning-path';
import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { BrandArtwork } from '@/components/brand-artwork';
import { defaultSocialImage } from '@/lib/social-images';
import obdKillerPhoto from './obd-killer-overview-cutout.webp';
import { PackageFinder } from './package-finder';
import s from './packages.module.css';

const title = 'LXP Tuning | Performance Packages & OBD-Killer PRO in Dubai';
const description = 'Explore LXP Tuning packages by make, model and engine. Compare prices, power and torque in Dubai or explore OBD-Killer PRO.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/tuning' },
  openGraph: { title, description, url: '/tuning', type: 'website', images: [defaultSocialImage] },
};

export default async function TuningPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Preserve saved links from the original single-page finder.
  const params = await searchParams;
  const make = catalogue.find(item => item.slug === params.make);
  if (make) {
    const hash = typeof params.model === 'string' ? modelAnchor({ name: params.model }) : undefined;
    const { model, engine: previous } = resolveTuningModel(make, hash);
    const engine = model?.engines.find(item => item.name === params.engine) ?? previous;
    redirect(tuningPath({ make, model, engine }, typeof params.generation === 'string' ? params.generation : undefined));
  }
  return (
    <div className={s.page}>
      <header className={s.hero}>
        <div className={s.photo}>
          <Image src={hero} alt="" fill quality={90} sizes="(max-width: 760px) 100vw, (max-width: 980px) 690px, 72vw" fetchPriority="high" loading="eager" />
        </div>
        <TuningBreadcrumbs />
        <div className={s.intro}>
          <BrandArtwork brand="lxp-tuning" className={s.logo} />
          <h1><span className="sr-only">LXP Tuning </span>Performance<br />packages</h1>
          <p>Compare power, torque and hardware options for your car with our tuning team in Dubai.</p>
          <div className={s.actions}>
            <a className={s.primary + ' button-primary'} href="#packages"><ActionLabel>Find packages</ActionLabel><ActionArrow size={16} /></a>
            <Link href="/tuning/obd-killer" className={s.secondary}><ActionLabel>OBD-Killer PRO</ActionLabel><ActionArrow size={16} /></Link>
          </div>
        </div>
      </header>
      <PackageFinder makes={catalogue} />
      <section className={s.obd} aria-labelledby="obd-killer">
        <div>
          <h2 id="obd-killer">OBD-Killer PRO</h2>
          <p>A plug-in module for recurring catalyst and OPF/GPF fault codes on compatible track and motorsport cars.</p>
          <Link href="/tuning/obd-killer" className={s.primary + ' button-primary'}>
            <ActionLabel>Explore OBD Killer</ActionLabel><ActionArrow size={17} />
          </Link>
        </div>
        <Image src={obdKillerPhoto} alt="OBD-Killer PRO circuit board in its clear housing" sizes="(max-width: 740px) 75vw, 400px" quality={90} />
      </section>
    </div>
  );
}
