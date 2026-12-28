import { mcLarenSpofecSystem, resolveMcLarenSpofecParts } from '@/lib/shop/novitec-mclaren-spofec-system';
import { buildPhotos as rollsPhotos } from './rolls-royce/programmes';
import Link from 'next/link';
import Image from 'next/image';
import { getProduct } from '@/lib/shop/storefront';
import { ferrariSystems, programmeOptions, resolveFerrariParts } from '@/lib/shop/novitec-ferrari-system';
import type { CatalogProduct } from '@/lib/shop/types';
import { ProgrammeSystem } from '@/components/partners/novitec-programme-system';
import { NovitecSystem } from '@/components/partners/novitec-system';
import { exhaustOptions, exhaustRange } from '@/lib/shop/novitec-system';
import { lamborghiniSystems, lamborghiniOptions, resolveLamborghiniParts } from '@/lib/shop/novitec-lamborghini-system';
import { buildPhotos as lamborghiniPhotos, covers } from './lamborghini/programmes';
import { programmeNavigation } from './navigation';
import { buildPhotos } from './ferrari/programmes';
import s from './catalogue.module.css';

const routes = Object.keys(lamborghiniSystems);
function supported(route: string) {
  return routes.some(key => key === route || key.startsWith(route + '/'));
}

type Scope = { marque?: string; model?: string; body?: string };
export function supportsSystem({ marque, model, body }: Scope) {
  if (!model || !marque) return false;
  const route = [model, body].filter(Boolean).join('/');
  if (marque === 'Lamborghini') return supported(route);
  if (marque === 'McLaren' || marque === 'Rolls-Royce') {
    return !!mcLarenSpofecSystem(marque, route) || (marque === 'Rolls-Royce' && route === 'ghost');
  }
  return marque === 'Ferrari' && (model === '12cilindri' || Object.keys(ferrariSystems).some(key => key === route || key.startsWith(route + '/')));
}

async function SystemLinks({ marque, model, body }: Scope) {
  if (!model || !marque) return null;
  const navigation = await programmeNavigation();
  const lambo = marque === 'Lamborghini';
  const family = navigation.models.find(item => item.make === marque.toLowerCase() && item.slug === model);
  if (!family) return null;
  const links = family.versions.filter(v => v.builder !== false && (body ? v.slug.startsWith(body + '/') : !v.slug.includes('/')));
  if (!links.length) return null;
  const key = [model, body].filter(Boolean).join('-');
  const hero = lambo ? lamborghiniPhotos(covers[key] ?? 'revuelto')?.hero
    : marque === 'Rolls-Royce' ? rollsPhotos('ghost-ii-series-ii')?.hero
    : buildPhotos(model, links[0].slug)?.hero;
  return <section className={s.systemIntro} id="build-your-system" aria-labelledby="system-title">
    <Image src={hero || '/images/novitec-stories/12cilindri-original-5.jpg'} alt="" fill sizes="(max-width:700px) 100vw, 60vw" />
    <div>
      <h2 id="system-title">Build your system</h2>
      <p>Configure your NOVITEC exhaust for the {marque} {family.name}.</p>
      <nav aria-label={marque + ' exhaust configurations'}>
        {links.map(item => <Link prefetch={false} key={item.slug}
          href={item.href + '#build-your-system'}>{item.name}</Link>)}
      </nav>
    </div>
  </section>;
}

export async function System({ marque, model, body, products }: Scope & { products: CatalogProduct[] }) {
  const route = [model, body].filter(Boolean).join('/');
  const programme = marque && mcLarenSpofecSystem(marque, route);
  const ferrari = marque === 'Ferrari';
  if (ferrari && route === '12cilindri') {
    const eligible = exhaustRange.filter(item => products.some(p => p.handle === item.handle));
    const options = (await Promise.all(eligible.map(item => getProduct(item.handle).catch(() => null)))).flatMap(exhaustOptions);
    const hasTips = options.some(part => part.group === 'tips');
    if (options.some(part => part.group === 'rear' && (part.code === '70' || hasTips))) {
      return <NovitecSystem parts={options} />;
    }
    return <SystemLinks marque={marque} model={model} />;
  }
  const name = programme ? programme.model : ferrari ? ferrariSystems[route] : marque === 'Lamborghini' && lamborghiniSystems[route];
  if (!name) {
    return <SystemLinks marque={marque} model={model} body={body} />;
  }
  const handles = new Set(products.map(p => p.handle));
  const options = programme ? programme.options : ferrari ? programmeOptions(route) : lamborghiniOptions(route);
  const requested = new Set(options.map(p => p.handle).filter(handle => handles.has(handle)));
  const available = await Promise.all([...requested].map(handle => getProduct(handle).catch(() => null)));
  const parts = programme ? resolveMcLarenSpofecParts(programme, available)
    : ferrari ? resolveFerrariParts(route, available) : resolveLamborghiniParts(route, available);
  if (ferrari && !parts.some(part => part.group !== 'module' && part.group !== 'control')) {
    return <SystemLinks marque={marque} model={model} body={body} />;
  }
  if (!parts.length) return null;
  return <ProgrammeSystem key={route} model={programme ? programme.model : marque + ' ' + name} parts={parts} />;
}
