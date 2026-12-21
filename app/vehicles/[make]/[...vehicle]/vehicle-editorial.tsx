import type { ReactNode } from 'react';
import Link from 'next/link';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import type { CatalogProduct } from '@/lib/shop/types';
import { supplierOf, suppliers } from '@/lib/shop/taxonomy';
import type { versionListings } from '../model-finder';
import { editorialNotes } from './editorial-notes';
import { editorialDetails } from './editorial-details';
import styles from './vehicle-editorial.module.css';

export function EditorialSection({ car, children }: { car: string; children: ReactNode }) {
  return <section className={styles.editorial} aria-labelledby="vehicle-editorial">
    <h2 id="vehicle-editorial">{car} Performance Upgrades in Dubai</h2>
    <div className={styles.copy}>{children}</div>
  </section>;
}

type Example = { product: CatalogProduct; label: string; kind: string };

// Only choose from items already assigned to this catalogue. The title tells us
// how to describe the link, never whether the part fits a different version.
function describe(product: CatalogProduct): Example | undefined {
  const title = product.title;
  const brand = /spofec/i.test(product.handle + ' ' + title) ? 'SPOFEC'
    : suppliers.find(item => item.slug === supplierOf(product))?.name;
  if (!brand) return;
  const part = (kind: string, description: string) => ({ product, kind, label: brand + ' ' + description });
  const wheel = /\b(NF\d+|NL\d+|MC\d+|SP\d+)\b/i.exec(title)?.[1];
  if (wheel && /wheel/i.test(title) && !/individual|spacers|bolts/i.test(title)) {
    return part('wheels', wheel + (/wheel and tyre/i.test(title) ? ' wheel and tyre set' : ' wheels'));
  }
  if (/hydraulic adjustment|diffuser-bars|without front camera|without catalysts|without oem catal/i.test(title)) return;
  if (/sport springs?|spring set/i.test(title) && !/lift/i.test(title)) return part('springs', 'sport springs');
  if (/widebody kit/i.test(title)) return part('aero', 'widebody kit');
  if (/rear ?spoiler/i.test(title)) return part('aero', 'rear spoiler');
  if (/front ?spoiler|front lip/i.test(title)) return part('aero', 'front spoiler');
  if (/diffus[oe]r/i.test(title) && !/fins|flaps|insert|attachment/i.test(title)) return part('aero', 'diffuser');
  if (/side air[- ]intakes?/i.test(title)) return part('aero', 'side air intakes');
  if (/engine (?:bay|bonnet) cover/i.test(title)) return part('aero', 'engine cover');
  if (/wheel spacers?/i.test(title)) return part('spacers', 'wheel spacers');
  if (/tailpipes?|exhaust tips/i.test(title) && !/system|muffler|silencer/i.test(title)) return part('tips', 'tailpipes');
  if (/cat(?:alyst)?[- ]replacement|catless|without cats|opf replacement|gpf replacement|race\b/i.test(title)) return;
  if (/downpipe/i.test(title)) return part('pipes', 'downpipes');
  if (/sports? catalytic converter/i.test(title) && !/exhaust system/i.test(title)) return part('converters', 'sports catalytic converters');
  if (/axle[- ]?back/i.test(title)) return part('axle', 'axle-back exhaust');
  if (/centre (?:muffler|silencer) replacement/i.test(title) && !/rear muffler|exhaust system/i.test(title)) return part('centre', 'centre pipes');
  if (/rear (?:muffler|silencer)/i.test(title) && !/exhaust system/i.test(title)) return part('rear', 'rear silencer');
  if (/x-pipe exhaust section/i.test(title)) return part('centre', 'X-pipe');
  if (/exhaust|muffler|silencer/i.test(title)) {
    if (/non[- ]valved|without (?:exhaust )?(?:valves|flap)|no valves/i.test(title)) return part('fixed', 'non-valved exhaust');
    if (/electr(?:onic|ic) (?:valves|flaps)/i.test(title)) return part('electronic', 'electronically valved exhaust');
    if (/vacuum[- ]operated/i.test(title)) return part('vacuum', 'vacuum-operated exhaust');
    if (/valved|with valves|with flap[- ]regulation/i.test(title)) return part('valved', 'valved exhaust');
    return part('system', 'exhaust system');
  }
}

function Part({ example }: { example: Example }) {
  return <ShopProductLink handle={example.product.handle} prefetch={false}>{example.label}</ShopProductLink>;
}

function examples(parts: CatalogProduct[], intro: string) {
  const options = parts.flatMap(p => describe(p) ?? []);
  const priority = [
    ...(/wheel|spoke|arch|tyre/i.test(intro) ? ['wheels', 'spacers'] : []),
    ...(/aero|carbon|intake|wing|roof scoop|bodywork|rear deck/i.test(intro) ? ['aero'] : []),
    ...(/ride height|suspension|lowering/i.test(intro) ? ['springs'] : []),
    ...(/outlet|tailpipe/i.test(intro) ? ['tips'] : []),
    'valved', 'electronic', 'vacuum', 'rear', 'axle', 'system', 'wheels', 'aero', 'springs', 'tips',
  ];
  const first = priority.map(kind => options.find(item => item.kind === kind)).find(Boolean) ?? options[0];
  if (!first) return {};
  const next = options.filter(item => item.product.handle !== first.product.handle && item.label !== first.label);
  const second = next.find(item => supplierOf(item.product) !== supplierOf(first.product))
    ?? next.find(item => ['wheels', 'springs', 'aero', 'tips', 'valved'].includes(item.kind) && item.kind !== first.kind);
  return { first, second };
}

type Versions = ReturnType<typeof versionListings>;

function VersionComparison({ versions, intro }: { versions: Versions; intro: string }) {
  const choices = versions.filter(v => v.parts.length);
  const [first, ...others] = choices;
  if (!first) return null;
  const link = ({ option }: Versions[number]) => <Link href={option.href} prefetch={false}>{option.name}</Link>;
  const shared = first.parts.filter(p => others.every(version => version.parts.some(item => item.id === p.id)));
  const common = others.length > 0 && examples(shared, intro).first;
  if (common) return <p>
    You’ll find the <Part example={common} /> in the catalogues for both the {link(first)} and the {link(others[0])}.{' '}
    {common.kind === 'wheels' || common.kind === 'spacers'
      ? 'Even where the part number matches, check the wheel dimensions on each axle and note any changes to the original suspension.'
      : 'Compare the application notes for your body style and the options fitted to your car before choosing the final specification.'}
  </p>;
  const a = examples(first.parts, intro).first;
  const other = others.find(v => !v.parts.some(item => item.id === a?.product.id)) ?? others[0];
  const b = other && examples(other.parts.filter(p => p.handle !== a?.product.handle), intro).first;
  return <p>
    {a ? <>For the {link(first)}, take a look at the <Part example={a} />. </> : <>Explore the {link(first)} catalogue. </>}
    {other && b && <>The {link(other)} selection includes the <Part example={b} />. </>}
    {a && b && a.label === b.label
      ? 'These listings carry different part numbers. Choose the reference for your edition even if the product photographs look identical.'
      : 'Check the individual part number for your version before choosing a finish, particularly if the car already has aftermarket equipment.'}
  </p>;
}

function ProductNotes({ products, name, intro }: { products: CatalogProduct[]; name: string; intro: string }) {
  const { first, second } = examples(products, intro);
  if (!first) return <p>Send our <Link href="/contact">Al Quoz team</Link> the {name} listing you’re considering and your car’s build date. We can check the intended application, what comes in the package and whether the manufacturer specifies any additional components.</p>;
  const link = <Part example={first} />;
  if (second) return <p>
    {first.kind === 'wheels' ? <>Compare the {link} with the wheels on your {name}. Check the sizes for both axles and whether the quoted set includes tyres. </> :
      first.kind === 'aero' ? <>Look at the {link} alongside the original panels on your {name}. Check whether the piece replaces a factory panel or sits over it. </> :
      first.kind === 'springs' ? <>Before choosing the {link}, check the suspension options on your {name} and the clearance you need for everyday driving. </> :
      first.kind === 'tips' ? <>For the {name}, check the {link} against the openings in the rear trim and the connections on the current silencer. </> :
      <>For the {name}, start with the {link}. Compare the components supplied with the sections of the original exhaust you plan to keep. </>}
    You can also explore the <Part example={second} />. Our Dubai team can check the exact specification against your car before you order.
  </p>;
  return <p>
    {first.kind === 'axle' ? <>The {link} focuses on the section behind the rear axle. For your {name}, compare the inlet connection and the position of the tips with your existing setup.</> :
      first.kind === 'vacuum' ? <>With the {link}, check the controller and connecting hardware supplied for your {name}. If you want to keep the original cabin controls, ask our Dubai team which functions carry over.</> :
      first.kind === 'electronic' ? <>With the {link}, the key detail for your {name} is how the valves connect to the car. Check whether the kit uses the factory actuators or supplies separate hardware.</> :
      first.kind === 'valved' ? <>With the {link}, check how the valves are operated and which sections of the factory exhaust remain on your {name}. These details help you compare the system with a car you’ve heard in person.</> :
      <>For the {name}, review the {link} with the original parts list for your car. Our Al Quoz team can check the application, the contents of the package and any additional fittings before you order.</>}
  </p>;
}

type Props = { make: string; makeName: string; model: string; name: string; body?: string } &
  ({ versions: Versions; products?: never } | { products: CatalogProduct[]; versions?: never });

export function VehicleEditorial({ make, makeName, model, name, body, products, versions }: Props) {
  const key = [make, model, body].filter(Boolean).join('/');
  const intro = editorialNotes[key];
  if (!intro) return null;
  const detail = editorialDetails[key];
  const paragraph = versions ? <VersionComparison versions={versions} intro={intro} />
    : detail ? <p>{detail((handle, label) => products.some(product => product.handle === handle)
      ? <ShopProductLink handle={handle} prefetch={false}>{label}</ShopProductLink> : label)}</p>
    : <ProductNotes products={products} name={name} intro={intro} />;
  return <EditorialSection car={makeName + ' ' + name}>
    <p>{intro}</p>
    {paragraph}
  </EditorialSection>;
}

