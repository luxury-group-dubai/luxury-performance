'use client';
import { rememberProductReturn } from '@/components/shop/product-navigation';
import { useShopParams as useSearchParams } from '@/components/shop/use-shop-params';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { SearchDestinationLabel, SearchResultPhoto, VehicleSearchResultLabel } from '@/components/shop/search-destination-label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Search, X, RotateCcw } from 'lucide-react';
import { BrandArtwork } from '@/components/brand-artwork';
import { BrandPartnerLink } from '@/components/shop/brand-partner-link';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { ProductImagePlaceholder } from '@/components/shop/product-image-placeholder';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { VehicleModelCardContent } from '@/components/shop/vehicle-model-cards';
import modelCards from '@/components/shop/vehicle-model-cards.module.css';
import { vehicleModelProfile } from '../shop/model-profile';
import cardSelection from '@/components/shop/logo-selection.module.css';
import { CatalogChoice } from '@/components/shop/catalog-choice';
import { catalogPriceBounds } from '@/lib/shop/types';
import { PillFilter } from '@/components/filter-accordion';
import { ShopSortMenu } from '@/components/shop/shop-sort-menu';
import { TechartGenerationLinks, TechartModelRange } from '@/components/shop/techart-model-overview';
import { TechartStepPicker, techartStepHeading } from '@/components/shop/techart-step-picker';
import { filterBodyProducts, techartSelection, vehicleBodyMatch, vehicleImage, vehicleName, vehicleOptions } from '@/lib/shop/techart-fitment';
import { cayenneImage, cayenneName, cayenneOptions } from '@/lib/shop/techart-cayenne';
import { money, type CatalogProduct } from '@/lib/shop/types';
import { categoryOf, filterProducts, suppliers, tagsFor, techartGeneration, type Filters } from '@/lib/shop/taxonomy';
import { novitecModelCover, novitecShopProfile } from '@/lib/shop/novitec-models';
import { brandMakes, brandVehicleName } from '../shop/brand-catalogue';
import { techartUpgradeOptions } from '@/lib/shop/techart-steps';
import { lxpCategoryBySlug } from '@/lib/shop/lxp-categories';
import { productHref, shopBrandHref } from '@/lib/shop/routes';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import styles from '../novitec-shop/preview.module.css';
import { ModelGroundShadow } from '@/components/shop/model-ground-shadow';
import own from './shop-preview.module.css';
import { VehicleVersionPicker } from './vehicle-version-picker';
import { capristoFitmentOptions } from '@/lib/shop/capristo-fitment';
import { valvetronicFitmentOptions } from '@/lib/shop/valvetronic-fitment';

type Car = { make: string; marque: string; model: string; name: string; count: number; fit?: string; body?: string };
const matches = (value: string, query: string) => query.toLowerCase().trim().split(/\s+/).every(word => value.toLowerCase().includes(word));


export function BrandShopPreview({ brand, products }: { brand: string; products: CatalogProduct[] }) {
  const supplier = suppliers.find(item => item.slug === brand)!;
  const router = useRouter();
  const params = useSearchParams();
  const upgradeCategory = lxpCategoryBySlug(params.get('upgrade'));
  const upgrade = upgradeCategory?.slug;
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const makes = useMemo(() => brandMakes(products), [products]);
  const cars = useMemo(() => makes.flatMap(make => {
    const inventory = products.filter(product => tagsFor(product, 'make').includes(make.key));
    return [...new Set(inventory.flatMap(product => tagsFor(product, 'model')))].map(model => ({ make: make.key, marque: make.name, model, name: brandVehicleName(model), count: filterProducts(inventory, { make: make.key, model }).length }));
  }).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })), [makes, products]);
  const requestedMake = brand === 'valvetronic' && params.get('make') === 'corvette' ? 'chevrolet' : params.get('make');
  const make = makes.find(item => item.key === requestedMake) ?? (makes.length === 1 ? makes[0] : undefined);
  const models = cars.filter(car => car.make === make?.key);
  const choosing = params.get('choose') === '1';
  const selected = models.find(car => car.model === params.get('model')) ?? (!params.get('model') && models.length === 1 ? models[0] : undefined);
  const jaguarFType = brand === 'capristo' && make?.key === 'jaguar' && selected?.model === 'f_type';
  const techart = brand === 'techart';
  const capristoR8 = brand === 'capristo' && make?.key === 'audi' && selected?.model === 'r8';
  const supportsVehicleFitment = brand === 'capristo' || brand === 'valvetronic';
  const modelProducts = supportsVehicleFitment && make && selected ? filterProducts(products, { brand, make: make.key, model: selected.model }) : [];
  const singleCapristoProduct = brand === 'capristo' && modelProducts.length === 1;
  const hasVehicleFitments = supportsVehicleFitment && !jaguarFType && !singleCapristoProduct;
  const requestedFit = params.get('fit') || undefined;
  const fit = jaguarFType || capristoR8 || singleCapristoProduct ? undefined : requestedFit;
  const porscheGeneration = techart ? params.get('generation') || techartGeneration(fit) : undefined;
  const body = params.get('body') || undefined;
  const fitmentOptions = make && selected ? brand === 'capristo' ? capristoFitmentOptions(modelProducts, make.key, selected.model)
    : brand === 'valvetronic' ? valvetronicFitmentOptions(modelProducts, make.key, selected.model) : [] : [];
  const selectedFitment = fitmentOptions.find(option => option.key === fit);
  const legacyR8Generation = capristoR8 ? fitmentOptions.find(option => option.key === requestedFit)?.generation : undefined;
  const vehicleGeneration = hasVehicleFitments ? params.get('generation') || selectedFitment?.generation || legacyR8Generation : undefined;
  const generations = [...new Map(fitmentOptions.filter(option => option.generation).map(option => [option.generation!, capristoR8 ? `Type ${option.generation!.toUpperCase()}` : option.generationLabel!])).entries()];
  if (capristoR8) generations.sort(([left], [right]) => left.localeCompare(right, 'en'));
  const generationLabel = generations.find(([key]) => key === vehicleGeneration)?.[1];
  const porscheOptions = useMemo(() => techart ? {
    '911': techartUpgradeOptions(vehicleOptions(filterProducts(products, { brand, make: 'porsche', model: '911' })), upgrade),
    cayenne: techartUpgradeOptions(cayenneOptions(filterProducts(products, { brand, make: 'porsche', model: 'cayenne' })), upgrade),
  } : undefined, [techart, brand, products, upgrade]);
  const porscheModel = techart && (selected?.model === '911' || selected?.model === 'cayenne') ? selected.model : undefined;
  const modelLanding = !!porscheModel && !porscheGeneration && params.get('view') !== 'accessories';
  const selection = techartSelection({ brand, model: porscheModel, fit, body });
  const porscheTrim = porscheModel ? porscheOptions?.[porscheModel].flatMap(generation => generation.bodies.filter(style => body === 'targa' ? style.key === 'targa' : style.key !== 'targa').flatMap(style => style.choices)).find(choice => choice.fit === fit)?.name : undefined;
  const validPorsche = porscheModel && porscheOptions?.[porscheModel].some(generation => generation.bodies.some(style => style.key === body && style.choices.some(choice => choice.fit === fit)));
  const active = !choosing && (!techart || validPorsche) ? selected : undefined;
  const activeName = active && selection?.body ? selection.model === '911' ? vehicleName(selection.fit, selection.body) : cayenneName(selection.fit, selection.body) : active && hasVehicleFitments ? [active.name, generationLabel, selectedFitment?.version].filter(Boolean).join(' / ') : active?.name;
  const accessories = params.get('view') === 'accessories';
  const unassigned = products.filter(product => !tagsFor(product, 'make').length);
  const category = singleCapristoProduct && !accessories ? undefined : params.get('category') || undefined;
  const sort = params.get('sort') || undefined;
  const min_price = params.get('min_price') || undefined;
  const max_price = params.get('max_price') || undefined;
  const filters: Filters = { brand, ...(active ? { make: active.make, model: active.model, body, ...(techart ? { fit, generation: techartGeneration(fit) } : hasVehicleFitments ? { fit, generation: vehicleGeneration } : {}) } : {}), category, sort, upgrade, min_price, max_price };
  const candidates = accessories ? unassigned : active ? filterProducts(products, { ...filters, category: undefined, sort: undefined, min_price: undefined, max_price: undefined }) : [];
  const scoped = filterBodyProducts(candidates, techart ? selection : undefined);
  const review = techart && selection?.body ? candidates.filter(product => vehicleBodyMatch(product, selection) === 'review') : [];
  const categories = [...new Set(scoped.map(categoryOf))].sort((a, b) => {
    const rank = (name: string) => { const index = supplier.categories.indexOf(name); return index < 0 ? 99 : index; };
    return rank(a) - rank(b) || a.localeCompare(b);
  });
  const shown = filterProducts(scoped, accessories ? { category, sort, min_price, max_price } : filters);
  const browsing = !!active || accessories;
  const generationTabs = hasVehicleFitments && !!active && !accessories && generations.length > 0;
  function clearSearch() {
    setSearch('');
    setSearchOpen(false);
  }
  function go(values: Filters & { choose?: string; view?: string }) {
    const query = shopBrandHref(brand, { ...values, upgrade });
    clearSearch();
    router.push(query, { scroll: ['make', 'model', 'generation', 'fit', 'body', 'choose', 'view'].some(key => (params.get(key) || undefined) !== values[key as keyof typeof values]) });
  }
  function carDestination(car: Car, category?: string, fromModelPicker = false) {
    const scope = { make: car.make, model: car.model, fit: car.fit, body: car.body, category };
    if (brand === 'capristo' && car.count === 1) {
      const [product] = filterProducts(products, { brand, ...scope });
      if (product) {
        const source = fromModelPicker ? { make: car.make, choose: '1' } : scope;
        const from = shopBrandHref(brand, { ...source, upgrade });
        return { href: productHref(product.handle, from), product: { handle: product.handle, from } };
      }
    }
    return { href: shopBrandHref(brand, { ...scope, upgrade }) };
  }
  function preparePickerNavigation(destination: ReturnType<typeof carDestination>) {
    clearSearch();
    if (destination.product) rememberProductReturn(destination.product.handle, destination.product.from);
  }
  function navigatePicker(event: { preventDefault(): void }, destination: ReturnType<typeof carDestination>) {
    preparePickerNavigation(destination);
    if (destination.product) {
      event.preventDefault();
      router.push(destination.href);
    }
  }
  function chooseCar(car: Car, category?: string) {
    const destination = carDestination(car, category);
    if (destination.product) {
      preparePickerNavigation(destination);
      router.push(destination.href);
    } else {
      go({ make: car.make, model: car.model, fit: car.fit, body: car.body, category });
    }
  }
  function makeDestination(key: string) {
    const options = cars.filter(car => car.make === key);
    return options.length === 1 ? carDestination(options[0]) : { href: shopBrandHref(brand, { make: key, upgrade }) };
  }
  const searchCars: Car[] = useMemo(() => porscheOptions ? Object.entries(porscheOptions).flatMap(([model, generations]) => generations.flatMap(generation => generation.bodies.flatMap(style => style.choices.map(choice => ({ make: 'porsche', marque: 'Porsche', model, name: model === '911' ? vehicleName(choice.fit, style.key === 'suv' ? undefined : style.key) : cayenneName(choice.fit, style.key === 'coupe' ? 'coupe' : 'suv'), count: choice.count, fit: choice.fit, body: style.key }))))) : cars, [porscheOptions, cars]);
  const collections = useMemo(() => searchCars.flatMap(car => {
    const scope = { brand, make: car.make, model: car.model, fit: car.fit, body: car.body };
    return [...new Set(filterBodyProducts(filterProducts(products, scope), techartSelection(scope)).map(categoryOf))].map(name => ({ car, name }));
  }), [searchCars, products, brand]);
  const carResults = search.trim() ? searchCars.filter(car => matches(`${car.marque} ${car.name}`, search)).slice(0, 5) : [];
  const collectionResults = search.trim() ? collections.filter(item => matches(`${item.car.marque} ${item.car.name} ${item.name}`, search)).slice(0, 5) : [];
  const partResults = search.trim() ? products.filter(product => matches(product.title, search)).slice(0, 4) : [];
  const porscheProfile = active && selection?.body ? selection.model === '911' ? vehicleImage(selection.fit, selection.body) : cayenneImage(selection.fit, selection.body) : undefined;
  const landingProfile = modelLanding ? porscheModel === '911' ? vehicleImage('992_2_carrera', 'coupe') : cayenneImage('e3_2_cayenne', 'suv') : undefined;
  const profile = porscheProfile ?? (active ? novitecShopProfile(active.model, body) : undefined);
  const cover = active && !techart ? novitecModelCover(body ? `${active.model}_${body}` : active.model) : undefined;

  return <div className={`${styles.page} ${own.page}`}>
    <header className={`${styles.hero}${browsing ? ` ${styles.heroWithToolbar}` : ''}`}>
      <div className={styles.topline}>
        <BrandPartnerLink brand={brand}><BrandArtwork brand={brand} className={own.wordmark} sizes="180px" /></BrandPartnerLink>
        <div className={styles.searchWrap} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
          <div className={styles.searchField}><Search size={18} aria-hidden="true" /><input aria-label={`Search ${supplier.name} cars, collections and parts`} placeholder="Search a car, collection or part…" value={search} onChange={event => { setSearch(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={event => { if (event.key === 'Escape') setSearchOpen(false); }} aria-controls="brand-preview-search" />{search && <button aria-label="Clear search" onClick={() => setSearch('')}><X size={17} /></button>}</div>
          {searchOpen && search.trim() && <div className={styles.suggestions} id="brand-preview-search">
            <div className={styles.suggestionScroll}>
              {!!carResults.length && <section><h2>Cars</h2>{carResults.map(car => <button key={`${car.make}-${car.model}-${car.fit}-${car.body}`} onClick={() => chooseCar(car)}><VehicleSearchResultLabel make={car.make} name={car.marque}>{car.marque} {car.name}<small>{car.count} parts</small></VehicleSearchResultLabel><ArrowUpRight size={15} /></button>)}</section>}
              {!!collectionResults.length && <section><h2>Collections</h2>{collectionResults.map(({ car, name }) => <button key={`${car.make}-${car.model}-${car.fit}-${car.body}-${name}`} onClick={() => chooseCar(car, name)}><SearchDestinationLabel item={{ name: `${car.marque} ${car.name}`, note: name, artwork: brand, logoName: supplier.name, href: shopBrandHref(brand) }} /><ArrowUpRight size={15} /></button>)}</section>}
              {!!partResults.length && <section><h2>Parts</h2>{partResults.map(product => <ShopProductLink key={product.id} handle={product.handle} from={shopBrandHref(brand, filters)}><SearchResultPhoto src={product.featuredImage?.url} product>{product.title}<small>{product.vendor.toUpperCase()}</small></SearchResultPhoto><ArrowUpRight size={15} /></ShopProductLink>)}</section>}
              {!carResults.length && !collectionResults.length && !partResults.length && <p>No matches. Try a model or article number.</p>}
            </div>
          </div>}
        </div>
      </div>
      {techart ? <nav className={styles.breadcrumbs} aria-label="Vehicle selection">
        <Link href="/shop">SHOP</Link><span aria-hidden="true">/</span><Link href={shopBrandHref('techart', { upgrade })}>TECHART</Link>
        {porscheModel && <><span aria-hidden="true">/</span>{!porscheGeneration ? <span aria-current="page">Porsche {selected?.name}</span> : <Link href={shopBrandHref(brand, { make: 'porsche', model: porscheModel, upgrade })}>Porsche {selected?.name}</Link>}</>}
        {porscheGeneration && <><span aria-hidden="true">/</span>{!fit ? <span aria-current="page">{porscheGeneration.replaceAll('_', '.').toUpperCase()}</span> : <Link href={shopBrandHref(brand, { make: 'porsche', model: porscheModel, generation: porscheGeneration, upgrade })}>{porscheGeneration.replaceAll('_', '.').toUpperCase()}</Link>}</>}
        {fit && <><span aria-hidden="true">/</span>{!body || body === 'targa' ? <span aria-current="page">{porscheTrim || activeName}</span> : <Link href={shopBrandHref(brand, { make: 'porsche', model: porscheModel, generation: porscheGeneration, fit, upgrade })}>{porscheTrim || activeName}</Link>}</>}
        {body && body !== 'targa' && <><span aria-hidden="true">/</span><span aria-current="page">{body === 'coupe' ? 'Coupé' : body === 'suv' ? 'SUV' : 'Cabriolet'}</span></>}
      </nav> : <nav className={styles.breadcrumbs} aria-label="Vehicle selection">
        <Link href="/shop">SHOP</Link><span aria-hidden="true">/</span>
        <Link href={shopBrandHref(brand, { upgrade })} prefetch={false} onNavigate={clearSearch}>{supplier.name}</Link>
        {!accessories && make && <><span aria-hidden="true">/</span><Link href={shopBrandHref(brand, { make: make.key, choose: models.length === 1 ? '1' : undefined, upgrade })} prefetch={false} onNavigate={clearSearch}>{make.name}</Link></>}
        {active && !accessories && <><span aria-hidden="true">/</span><span aria-current="page">{activeName}</span></>}
        {accessories && <><span aria-hidden="true">/</span><span aria-current="page">Accessories &amp; controls</span></>}
      </nav>}
      <div className={styles.heroContent}><div><h1>{accessories ? 'Accessories & controls.' : active ? <><span className={styles.vehicleMarque}>{active.marque}</span><span>{activeName}</span></> : modelLanding ? <><span className={styles.vehicleMarque}>Porsche</span><span>{porscheModel === '911' ? '911' : 'Cayenne'}</span></> : techart ? techartStepHeading({ model: porscheModel, generation: porscheGeneration, body, fit }) : make ? `Choose your ${make.name}.` : 'Start with your car.'}</h1>{!browsing && <p>{modelLanding ? `TECHART carbon fibre parts, body kits, wheels and exhausts for your Porsche ${porscheModel === '911' ? '911' : 'Cayenne'}. Choose your generation to find parts for your exact variant.` : techart ? porscheModel ? 'Select the next step to find parts for your exact Porsche.' : 'Start with your Porsche model.' : 'Find the parts and possibilities for your model.'}</p>}{upgradeCategory && <p className={styles.upgradeScope}>{upgradeCategory.name} · <Link href={shopBrandHref(brand, { ...Object.fromEntries(params), category: undefined, upgrade: undefined })}>Show all categories</Link></p>}{modelLanding && porscheModel && porscheOptions && <TechartGenerationLinks model={porscheModel} options={porscheOptions[porscheModel]} upgrade={upgrade} />}
      </div>
        {landingProfile && <div className={`${styles.selectedCar} ${own.modelLandingCar}`}>
          <div className={styles.selectedArtwork} data-tall={porscheModel === 'cayenne' ? 'true' : undefined}><Image className={styles.selectedImage} data-facing="left" src={landingProfile.src} alt={`Porsche ${porscheModel === '911' ? '911 Coupé' : 'Cayenne SUV'} model illustration`} width={landingProfile.width} height={landingProfile.height} sizes="(max-width:700px) 85vw, (max-width:1100px) 40vw, 495px" loading="eager" /></div>
        </div>}
        {active && !accessories && <div className={profile ? styles.selectedCar : own.changeOnly}>
          {profile && <div className={styles.selectedArtwork} data-tall={['urus', 'cullinan', 'purosangue', 'cayenne'].includes(active.model) ? 'true' : undefined}>
            {cover && <ModelGroundShadow cover={cover} />}
            <Image className={styles.selectedImage} data-facing={porscheProfile ? "left" : undefined} src={profile.src} alt={`${active.marque} ${activeName}`} width={porscheProfile?.width ?? 1116} height={porscheProfile?.height ?? 598} sizes="(max-width:700px) 85vw, 40vw" />
          </div>}
          <button className={styles.change} onClick={() => go(techart ? { make: active.make, model: active.model } : { make: active.make, choose: '1' })}><RotateCcw size={15} />Change car</button>
        </div>}
      </div>
    </header>
    {browsing && (accessories || (!singleCapristoProduct && !jaguarFType)) && <div className={styles.toolbar}>
        {generationTabs && active ? <nav className={`${styles.categories} ${own.generationTabs}`} aria-label="Vehicle generation">
          <button aria-pressed={!vehicleGeneration} onClick={() => go({ make: active.make, model: active.model, sort })}>All generations</button>
          {generations.map(([key, name]) => <button key={key} aria-pressed={vehicleGeneration === key}
            onClick={() => go({ make: active.make, model: active.model, generation: key, sort })}>{name}</button>)}
        </nav> : categories.length > 1 ? <nav className={styles.categories} aria-label="Product categories">
          <button aria-pressed={!category} onClick={() => go({ ...filters, view: accessories ? 'accessories' : undefined, category: undefined })}>ALL</button>
          {categories.map(name => <button key={name} aria-pressed={category === name} onClick={() => go({ ...filters, view: accessories ? 'accessories' : undefined, category: name })}>{name}</button>)}
        </nav> : null}
        <div className={`${styles.sortControl} ${own.toolbarChoices}`}>
          {generationTabs && categories.length > 1 && <CatalogChoice variant="filter" label="Product category" value={category || ''}
            options={[['', 'All'], ...categories.map(name => [name, name] as const)]}
            onChange={value => go({ ...filters, category: value || undefined })}><span>{category || 'All'}</span></CatalogChoice>}
          <ShopSortMenu {...catalogPriceBounds(scoped)} sort={sort || ''} minPrice={min_price} maxPrice={max_price}
            activeCategory={category}
            mobileFilters={generationTabs || categories.length > 1 ? <>
              {generationTabs && active && <PillFilter collapsible={false} title="GENERATION" value={vehicleGeneration || ''} options={[["", "All"], ...generations]}
                onChange={value => go({ make: active.make, model: active.model, generation: value || undefined, sort })} />}
              {categories.length > 1 && <PillFilter collapsible={false} title="CATEGORY" value={category || ''} options={[["", "All"], ...categories.map(name => [name, name] as const)]}
                onChange={value => go({ ...filters, view: accessories ? 'accessories' : undefined, category: value || undefined })} />}
            </> : undefined}
            onSort={value => go({ ...filters, view: accessories ? 'accessories' : undefined, sort: value || undefined })}
            onPrice={(min, max) => go({ ...filters, view: accessories ? 'accessories' : undefined, min_price: min, max_price: max })} />
        </div>
    </div>}
    {!capristoR8 && hasVehicleFitments && active && !accessories && fitmentOptions.some(option => option.generation === vehicleGeneration) && <section className={own.fitmentSection} aria-label={`${supplier.name} generation and version`}>
      <VehicleVersionPicker versions={fitmentOptions} brand={supplier.name} generation={vehicleGeneration} fit={fit}
        onChange={(generation, fit) => go({ make: active.make, model: active.model, generation, fit, sort })} />
    </section>}
    {modelLanding && porscheModel ? <TechartModelRange model={porscheModel} products={products} upgrade={upgrade} /> : !browsing ? <section className={`${styles.picker}${!porscheModel && !techart ? ` ${own.manufacturerPicker}` : ''}`} aria-label="Choose your car"><div className={styles.pickerTitle}><span>{modelLanding ? 'Choose your generation' : techart ? 'Select an option' : make ? 'Select a model' : 'Select a manufacturer'}</span>{!!unassigned.length && <Link href={shopBrandHref(brand, { view: 'accessories', upgrade })} prefetch={false} onNavigate={clearSearch}>Accessories &amp; controls</Link>}</div>
      {techart && porscheOptions ? <TechartStepPicker options={porscheOptions} model={porscheModel} generation={porscheGeneration} body={body} fit={fit} upgrade={upgrade} liftOnHover modelProfiles={{
        '911': vehicleModelProfile('porsche', '911'),
        cayenne: vehicleModelProfile('porsche', 'cayenne'),
      }} /> : !make ? <div className={`${own.makeGrid} ${cardSelection.grid}${brand === 'gintani' ? ` ${own.twoColumnMakes}` : ''}`}>{makes.map(item => {
        const destination = makeDestination(item.key);
        return <Link key={item.key} href={destination.href} prefetch={false} className={`${own.makeCard} ${cardSelection.item}`} data-make={item.key} aria-label={`Choose ${item.name}`} onNavigate={event => navigatePicker(event, destination)}>
          <ManufacturerLogo make={item.key} name={item.name} />
        </Link>;
      })}</div> : <ul className={`${modelCards.grid} ${own.modelGrid}`} data-illustrated="true">{models.map(car => {
        const destination = carDestination(car, undefined, true);
        return <li key={car.model}>
          <Link href={destination.href} prefetch={false} onNavigate={event => navigatePicker(event, destination)}>
            <VehicleModelCardContent make={car.make} makeName={car.marque} model={car.model} name={car.name} profile={vehicleModelProfile(car.make, car.model)} illustrated />
          </Link>
        </li>;
      })}</ul>}
      {make && !models.length && <p>Contact our team for parts for this model.</p>}
    </section> : <section className={styles.catalogue} aria-label="Products for your car">
      {categories.filter(name => !category || name === category).map(name => {
        const items = shown.filter(product => categoryOf(product) === name);
        return <section className={styles.productSection} key={name}>
          <h2>{name}<sup>{items.length}</sup></h2>
          <div className={styles.productGrid}>{items.map(product => (
            <ShopProductLink key={product.id} handle={product.handle} from={shopBrandHref(brand, filters)} className={`shop-product-card ${styles.productCard}`}>
              <div className="shop-product-image">
                {product.featuredImage ? (
                  <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} width={600} height={600} sizes="(max-width:700px) 44vw, (max-width:1100px) 29vw, 22vw" />
                ) : <ProductImagePlaceholder vendor={product.vendor} showVendor={false} />}
                <span className="shop-product-arrow"><ArrowUpRight size={18} /></span>
              </div>
              <h3>{techart ? product.title.replace(/^TECHART\s*[-–]\s*/i, '') : product.title}</h3>
              <p className="shop-price">From {money(product.priceRange.minVariantPrice)}</p>
            </ShopProductLink>
          ))}</div>
        </section>;
      })}
      {!shown.length && <p>No parts in this category. <button onClick={() => go({ ...filters, view: accessories ? 'accessories' : undefined, category: undefined })}>View all parts</button></p>}
      {!!review.length && <details className={own.fitmentReview}><summary>Fitment confirmation needed ({review.length})</summary><p>These parts need a compatibility check for your selected Porsche. Contact our team before ordering.</p><ul>{review.map(product => <li key={product.id}><ShopProductLink handle={product.handle} from={shopBrandHref(brand, filters)}>{product.title.replace(/^TECHART\s*[-–]\s*/i, '')}<ArrowUpRight size={15} aria-hidden="true" /></ShopProductLink></li>)}</ul></details>}
      <Link className={styles.help} href={`/contact?programme=${encodeURIComponent(supplier.name)}`}>Need help choosing parts for your car? Speak to our team <ArrowUpRight size={16} /></Link>
    </section>}
    {make && models.length > 0 && !accessories && <MoreFromBrands className={styles.moreFrom} supplier={brand} makes={[make]} />}
  </div>;
}
