import Image from 'next/image';
import { SelectorCarCutout } from './shop/selector-car-cutout';
import Link from 'next/link';
import { IntentLink } from '@/components/intent-link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from '@/components/icons';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { label } from '@/lib/shop/taxonomy';
import { vehicleMenu } from '@/lib/shop-navigation';
import { carBrandPath, shopPathFilters } from '@/lib/shop/routes';
import { vehicleChoiceHref, vehicleManufacturers, type VehicleChoices } from '@/app/preview/shop/vehicle-navigation';
import s from './vehicle-menu.module.css';

const featured = vehicleMenu.map(item => item.make);
const featuredModels: Record<string, string[]> = {
  ferrari: ['12cilindri', '296', 'purosangue', 'sf90', '812', 'f8', '488', '458', 'roma', '849_testarossa', 'amalfi', 'daytona_sp3', 'f12', 'gtc4_lusso', 'portofino', 'california'],
  lamborghini: ['revuelto', 'urus', 'huracan', 'aventador', 'temerario'],
  porsche: ['911', 'cayenne', '718', 'panamera', 'macan'],
  rolls_royce: ['cullinan', 'ghost', 'spectre', 'phantom'],
  mclaren: ['750s', '720s', '765lt', 'artura', '600lt', '570s'],
  bmw: ['m2', 'm3', 'm4', 'm5', 'm8', 'xm', 'x5_m', 'x6_m', 'm340i', 'm440i'],
  audi: ['r8', 'rs_q8', 'rs6', 'rs7', 'rs3', 'rs5', 'tt_rs'],
  mercedes: ['g63', 'g_class', 'gt', 'gt63', 'c63', 'e63s', 's63', 'gls63', 'gle63', 'a45'],
};
const pageSize = 16;

function rank(order: string[], slug: string) {
  const index = order.indexOf(slug);
  return index < 0 ? order.length : index;
}

type Props = {
  models: VehicleChoices | null;
  pathname: string;
  paper: boolean;
  onBack?: () => void;
};

// Use the real row grid so the dropdown doesn't resize when the catalogue arrives.
function PendingRows({ makes = false, mobile }: { makes?: boolean; mobile: boolean }) {
  const count = mobile ? 20 : makes ? pageSize / 2 : pageSize;
  return <div className={`${makes ? s.makes : s.models} ${s.pending}`} aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <div key={index} className={s.pendingRow}>
      {makes && <span className={s.badge} />}
      <span className={s.line} />
      {(makes || mobile) && <ChevronRight size={14} />}
    </div>)}
  </div>;
}

function CarPhoto({ src }: { src?: string }) {
  const [ready, setReady] = useState(false);
  return <div className={s.photo} aria-hidden="true">
    {!ready && <svg className={s.pending} viewBox="0 0 360 108" fill="currentColor">
      <path d="M6 78l6-18q17-15 95-23l53-24q16-6 41-6 32 0 53 8l53 20 38 2-2 8 7 7-3 10 7 13-5 9-34 5a29 29 0 1 0-56 2H101a29 29 0 1 0-56-2L5 85Z"/>
      <circle cx="73" cy="82" r="24"/><circle cx="287" cy="82" r="24"/>
    </svg>}
    {src && <Image src={src} alt="" width={480} height={185} loading="eager" unoptimized
      data-ready={ready} onLoad={() => setReady(true)} />}
  </div>;
}

export function VehicleMenu({ models, pathname, paper, onBack }: Props) {
  const mobile = !!onBack;
  const route = shopPathFilters(pathname);
  const makes = vehicleManufacturers(models ?? {}).sort((a,b) => rank(featured, a.key) - rank(featured, b.key));
  const initial = makes.find(item => item.key === route.make);
  const [chosen, setChosen] = useState<typeof initial>();
  const [modelStep, setModelStep] = useState<boolean>();
  const showModels = modelStep ?? Boolean(models ? initial : route.make);
  const active = chosen ?? initial ?? makes[0];
  const make = active?.key ?? route.make ?? featured[0];
  const makeName = active?.name ?? label(make);
  const order = featuredModels[make] ?? [];
  const cars = [...(models?.[make] ?? [])].sort((a,b) => rank(order,a.slug) - rank(order,b.slug));
  const [selected, setSelected] = useState(route.model);
  const [chosenPage, setPage] = useState<number>();
  const page = chosenPage ?? Math.max(0, Math.floor(cars.findIndex(car => car.slug === route.model) / pageSize));
  const pages = Math.ceil(cars.length / pageSize);
  const visible = mobile ? cars : cars.slice(page * pageSize, (page + 1) * pageSize);
  const current = visible.find(car => car.slug === selected) ?? visible[0];
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const makeList = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const savedScroll = useRef(0);
  const returning = useRef(false);

  useEffect(() => () => clearTimeout(pending.current), []);
  useLayoutEffect(() => {
    if (mobile || !models) return;
    const list = makeList.current;
    const row = list?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (list && row && row.offsetTop + row.offsetHeight > list.clientHeight) {
      list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
    }
  }, [mobile, models]);

  useLayoutEffect(() => {
    if (!mobile) return;
    const drawer = back.current?.closest('dialog');
    if (!drawer) return;
    drawer.scrollTop = showModels ? 0 : savedScroll.current;
    const previous = makeList.current?.querySelector<HTMLButtonElement>('[data-active=true]');
    const focus = returning.current && previous ? previous : back.current;
    focus?.focus({preventScroll:true});
    if (returning.current && previous && previous.getBoundingClientRect().bottom > drawer.clientHeight) {
      previous.scrollIntoView({block:'center'});
    }
  }, [mobile, showModels]);

  function choose(item: typeof active) {
    clearTimeout(pending.current);
    if (mobile) {
      savedScroll.current = makeList.current?.closest('dialog')?.scrollTop ?? 0;
      returning.current = false;
      setModelStep(true);
    }
    if (item.key === make) return;
    setChosen(item);
    setSelected(undefined);
    setPage(0);
  }
  function preview(action: () => void, delay: number) {
    if (mobile || !matchMedia('(hover:hover)').matches) return;
    clearTimeout(pending.current);
    pending.current = setTimeout(action, delay);
  }

  const status = !models && <span role="status" className="sr-only">Loading vehicles…</span>;
  const manufacturers = !models ? <PendingRows makes mobile={mobile}/> : <div className={s.makes} ref={makeList} data-lenis-prevent>
    {makes.map(item => <button key={item.key} aria-pressed={mobile ? undefined : item.key === make} data-active={item.key === make}
      onMouseEnter={() => preview(() => choose(item), 140)}
      onMouseLeave={() => clearTimeout(pending.current)}
      onClick={() => choose(item)}>
      <span className={s.badge} aria-hidden="true"><ManufacturerLogo make={item.key} name={item.name} preferEmblem paper={paper} emblemSizes="48px" /></span>
      {item.name}<ChevronRight size={14}/>
    </button>)}
  </div>;
  const modelLinks = !models ? <PendingRows mobile={mobile}/> : <div className={s.models}>
    {visible.map(car => <Link key={car.slug} prefetch={false} href={vehicleChoiceHref(make,car)}
      data-selected={car === current && !mobile || undefined}
      onMouseEnter={() => preview(() => setSelected(car.slug), 90)}
      onMouseLeave={() => clearTimeout(pending.current)}
      onFocus={() => {clearTimeout(pending.current); setSelected(car.slug);}}>
      {car.name}<ChevronRight size={14}/>
    </Link>)}
  </div>;
  const directory = <IntentLink className={s.all} href="/vehicles">View all vehicles <ArrowRight size={15}/></IntentLink>;
  const allModels = <IntentLink className={s.all} href={carBrandPath(make)}>View all {makeName} <ArrowRight size={15}/></IntentLink>;

  if (mobile) return <div className={s.mobile}>
    {status}
    <div className={s.top}>
      <button ref={back} onClick={() => {
        if (!showModels) return onBack();
        returning.current = true;
        setModelStep(false);
      }}><ArrowLeft size={18}/>{showModels ? 'All makes' : 'Menu'}</button>
      {showModels ? allModels : directory}
    </div>
    <div key={showModels ? 'models' : 'makes'} className={showModels ? s.forward : s.reverse}>
      <h2>{showModels ? makeName : 'By vehicle'}</h2>
      {showModels ? modelLinks : manufacturers}
    </div>
  </div>;

  return <div className={s.desktop}>
    {status}
    <div className={s.column}>
      <h2>Make</h2>
      {manufacturers}
      {directory}
    </div>
    <div className={s.column}>
      <div className={s.modelHeader}>
        <h2>Model</h2>
        {pages > 1 && <div className={s.pager}>
          <button aria-label="Previous models" onClick={() => setPage((page + pages - 1) % pages)}><ChevronLeft size={15}/></button>
          <span aria-live="polite">{page + 1} / {pages}</span>
          <button aria-label="Next models" onClick={() => setPage((page + 1) % pages)}><ChevronRight size={15}/></button>
        </div>}
      </div>
      {modelLinks}
      {allModels}
    </div>
    {!models ? <div className={s.preview} aria-hidden="true">
      <CarPhoto/>
      <strong className={s.pending}><span className={s.line} /></strong>
      <span className={`${s.all} ${s.pending}`}><span className={s.line} /></span>
    </div> : current && <Link className={s.preview} href={vehicleChoiceHref(make,current)} prefetch={false}>
      {current.profile && make !== 'porsche'
        ? <CarPhoto key={current.profile} src={current.profile} />
        : <div className={s.photo}>{current.profile && <SelectorCarCutout key={current.profile} src={current.profile}
            sizes="(max-width: 1400px) 30vw, 420px" loading="eager" />}</div>}
      <strong>{makeName} {current.name}</strong>
      <span className={s.all}>Explore model <ArrowRight size={15}/></span>
    </Link>}
  </div>;
}
