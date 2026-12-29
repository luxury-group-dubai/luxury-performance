'use client';
import { useShopParams as useSearchParams } from '@/components/shop/use-shop-params';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { SearchDestinationLabel, SearchResultPhoto, VehicleSearchResultLabel } from '@/components/shop/search-destination-label';
import Link from 'next/link';
import { BrandPartnerLink } from '@/components/shop/brand-partner-link';
import { MoreFromBrands } from '@/components/shop/more-from-brands';
import { ManufacturerLogo } from '@/components/shop/manufacturer-logo';
import { NewVehicleBadge } from '@/components/shop/new-vehicle-badge';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, RotateCcw, Search, X } from '@/components/icons';
import type { CatalogProduct, Money } from '@/lib/shop/types';
import { ShopProductCard } from '@/components/shop/shop-product-card';
import { categoryOf, filterProducts, type Filters } from '@/lib/shop/taxonomy';
import { vehicleModelProfile } from '../shop/model-profile';
import { novitecModelPickerCover, novitecMakes, novitecModelCover, novitecModelKeys, novitecModelName, novitecProductsForMake, novitecShopProfile } from '@/lib/shop/novitec-models';
import { novitecVariantFamilies } from '@/lib/shop/novitec-variants';
import { huracanVersions, huracanVersion } from '@/lib/shop/novitec-huracan-fitment';
import { compareProgrammeCategories, prepareNovitecShop } from '@/lib/shop/novitec-programme';
import { novitecModelShopCopy } from '@/lib/shop/novitec-model-seo';
import { nlargoPath, nlargoSelectorProfile } from '@/lib/nlargo-allocation';
import { catalogPriceBounds } from '@/lib/shop/types';
import { PillFilter } from '@/components/filter-accordion';
import { ShopSortMenu } from '@/components/shop/shop-sort-menu';
import { MenuLogo } from '@/components/shop-menu-cards';
import { SelectorCarCutout } from '@/components/shop/selector-car-cutout';
import { vehicleMenu } from '@/lib/shop-navigation';
import { lxpCategoryBySlug } from '@/lib/shop/lxp-categories';
import { shopBrandHref } from '@/lib/shop/routes';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import styles from './preview.module.css';
import { ModelGroundShadow } from '@/components/shop/model-ground-shadow';
import cardSelection from '@/components/shop/logo-selection.module.css';
import selectorStyles from '../brand-shop/shop-preview.module.css';


type Car = { make: string; marque: string; model: string; body?: string; submodel?: string; soldOut?: boolean; isNew?: boolean; name: string; image?: string; separateShadow?: boolean; cover?: string; count: number };
const scope = (car: Car): Filters => ({ brand: 'novitec', make: car.make, model: car.model, body: car.body, submodel: car.submodel });
const matchesText = (text: string, query: string) => query.toLowerCase().trim().split(/\s+/).every(word => text.toLowerCase().includes(word));
const selectorSizes = '(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw';

function CarLabel({ make, name, eyebrow, detail }: {
  make: (typeof novitecMakes)[keyof typeof novitecMakes];
  name: string;
  eyebrow?: string;
  detail?: string;
}) {
  return <div className={styles.carLabel}>
    <span className={styles.carEmblem} aria-hidden="true">
      <ManufacturerLogo make={make.tag} name={make.name} preferEmblem paper emblemSizes="48px" />
    </span>
    <div>{eyebrow && <small>{eyebrow}</small>}<h2>{name}</h2>{detail && <p>{detail}</p>}</div>
  </div>;
}

export function NovitecShopPreview({ products, huracanPrices, huracanCounts }: {
  products: CatalogProduct[];
  huracanPrices?: Record<string, Money>;
  huracanCounts?: Record<string, number>;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const upgradeCategory = lxpCategoryBySlug(params.get('upgrade'));
  const upgrade = upgradeCategory?.slug;
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const makes = useMemo(() => Object.values(novitecMakes).filter(make => novitecProductsForMake(products, make.tag).length), [products]);
  const cars = useMemo<Car[]>(() => makes.flatMap(make => {
    const inventory = novitecProductsForMake(products, make.tag);
    const modelKeys = novitecModelKeys(inventory, make.tag);
    if (!upgrade && make.tag === 'lamborghini' && !modelKeys.includes('huracan')) modelKeys.push('huracan');
    return modelKeys.flatMap(model => {
      const variants = novitecVariantFamilies[make.tag]?.[model];
      return (variants?.length ? variants.map(variant => ({ body: variant.key, name: variant.name, soldOut: variant.soldOut, isNew: variant.isNew })) : [{ body: undefined, name: novitecModelName(model) }])
        .map(version => {
          const profile = novitecShopProfile(model, version.body);
          return { make: make.tag, marque: make.name, model, ...version, image: profile?.src ?? vehicleModelProfile(make.tag, model), separateShadow: profile ? profile.separateShadow : true,
            cover: novitecModelCover(version.body ? `${model}_${version.body}` : model),
            count: filterProducts(inventory, { brand: 'novitec', make: make.tag, model, body: version.body }).length };
        })
        .filter(car => car.count > 0 || (!upgrade && car.make === 'lamborghini' && car.model === 'huracan'));
    });
  }), [products, makes, upgrade]);
  const make = makes.find(item => item.tag === params.get('make'));
  const model = make && cars.some(car => car.make === make.tag && car.model === params.get('model')) ? params.get('model')! : undefined;
  const listedCars = useMemo(() => cars.filter(car => !car.soldOut), [cars]);
  const variants = listedCars.filter(car => car.make === make?.tag && car.model === model);
  const selected = cars.find(car => car.make === make?.tag && car.model === model && car.body === (params.get('body') || undefined));
  const choosing = params.get('choose') === '1';
  const selectedScope: Filters = selected ? { ...scope(selected), submodel: params.get('submodel') || undefined } : {};
  const submodels = huracanVersions(selectedScope);
  const listedSubmodels = upgrade ? submodels.filter(version => (huracanCounts?.[version.key] ?? 0) > 0) : submodels;
  const selectedSubmodel = huracanVersion(selectedScope);
  const active = selected && !choosing && (!submodels.length || selectedSubmodel)
    ? selectedSubmodel
      ? {
          ...selected,
          submodel: selectedSubmodel.key,
          name: selectedSubmodel.name,
          image: selectedSubmodel.profile,
          cover: selectedSubmodel.image,
          separateShadow: true,
        }
      : selected
    : undefined;
  const category = params.get('category') || undefined;
  const sort = params.get('sort') || undefined;
  const min_price = params.get('min_price') || undefined;
  const max_price = params.get('max_price') || undefined;
  const filters: Filters = active ? { ...scope(active), category, sort, upgrade, min_price, max_price } : { brand: 'novitec', upgrade };
  const modelCopy = make && model ? novitecModelShopCopy({ brand:'novitec',make:make.tag,model,body:params.get('body') || undefined,submodel:params.get('submodel') || undefined }) : undefined;
  const activeProducts = active ? filterProducts(products, scope(active)) : [];
  const priced = active?.submodel ? activeProducts.flatMap(product => {
    const price = huracanPrices?.[product.handle];
    return price ? [{ ...product, priceRange: { minVariantPrice: price } }] : [];
  }) : activeProducts;
  const prepared = active ? prepareNovitecShop(priced, scope(active)) : [];
  const categories = [...new Set(prepared.map(categoryOf))].sort(compareProgrammeCategories);
  const shown = filterProducts(prepared, filters);
  function clearSearch() {
    setSearchOpen(false);
    setSearch('');
  }
  const go = (values: Filters & { choose?: string }) => {
    const url = shopBrandHref('novitec', { ...values, upgrade });
    clearSearch();
    const changingCar = ['make', 'model', 'body', 'submodel', 'choose'].some(key => (params.get(key) || undefined) !== values[key as keyof typeof values]);
    router.push(url, { scroll: changingCar });
  };
  const chooseCar = (car: Car, selectedCategory?: string) => go({ ...scope(car), category: selectedCategory });
  const allCollections = useMemo(() => listedCars.flatMap(car => {
    if (huracanVersions(scope(car)).length) return [];
    const carProducts = prepareNovitecShop(filterProducts(products, scope(car)), scope(car));
    return [...new Set(carProducts.map(categoryOf))].map(name => ({ car, name }));
  }), [listedCars, products]);
  const vehicleResults = search.trim() ? listedCars.filter(car => matchesText(`${car.marque} ${car.name}`, search)).slice(0, 5) : [];
  const collectionResults = search.trim() ? allCollections.filter(collection => matchesText(`${collection.car.marque} ${collection.car.name} ${collection.name}`, search)).slice(0, 6) : [];
  const partResults = search.trim() ? (active?.submodel ? priced : products).filter(product => matchesText(product.title, search)).slice(0, 4) : [];
  const models = [...new Set(listedCars.filter(car => car.make === make?.tag).map(car => car.model))];
  const heading = active ? `${active.marque} ${active.name}` : selected && submodels.length && !choosing ? `Choose your ${selected.name}.` : !make ? 'Start with your car.' : !model ? `Choose your ${make.name}.` : `Choose your ${novitecModelName(model)}.`;

  return <div className={`${styles.page}${!make ? ` ${styles.manufacturerPage}` : ''}`}>
    <header className={`${styles.hero}${active ? ` ${styles.heroWithToolbar}` : ''}`}>
      <div className={styles.topline}><BrandPartnerLink brand="novitec"><Image src="/brand/novitec.svg" alt="NOVITEC" width={185} height={43} className={styles.wordmark} /></BrandPartnerLink>
      <div className={styles.searchWrap} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
        <div className={styles.searchField}><Search size={18} /><input aria-label="Search NOVITEC cars, collections and parts" placeholder="Search a car, collection or part…" value={search} onFocus={() => setSearchOpen(true)} onChange={event => { setSearch(event.target.value); setSearchOpen(true); }} onKeyDown={event => { if (event.key === 'Escape') setSearchOpen(false); }} aria-controls="novitec-preview-search" />{search && <button aria-label="Clear search" onClick={() => setSearch('')}><X size={17} /></button>}</div>
        {searchOpen && !!search.trim() && <div id="novitec-preview-search" className={styles.suggestions}>
          <div className={styles.suggestionScroll}>
            {!!vehicleResults.length && <section><h2>Cars</h2>{vehicleResults.map(car => <button key={`${car.make}-${car.model}-${car.body}`} onClick={() => chooseCar(car)}><VehicleSearchResultLabel make={car.make} name={car.marque}>{car.marque} {car.name}<small>{huracanVersions(scope(car)).length ? 'Choose your version' : car.count ? `${car.count} parts` : 'View parts'}</small></VehicleSearchResultLabel><ArrowUpRight size={15} /></button>)}</section>}
            {!!collectionResults.length && <section><h2>Collections</h2>{collectionResults.map(({ car, name }) => <button key={`${car.make}-${car.model}-${car.body}-${name}`} onClick={() => chooseCar(car, name)}><SearchDestinationLabel item={{ name: `${car.name} — ${name}`, note: `${car.marque} · NOVITEC collection`, artwork: 'novitec', logoName: 'NOVITEC', href: shopBrandHref('novitec') }} /><ArrowUpRight size={15} /></button>)}</section>}
            {!!partResults.length && <section><h2>Parts</h2>{partResults.map(product => <ShopProductLink key={product.id} handle={product.handle} from={shopBrandHref('novitec', filters)}><SearchResultPhoto src={product.featuredImage?.url} product>{product.title}<small>{product.vendor.toUpperCase()}</small></SearchResultPhoto><ArrowUpRight size={15} /></ShopProductLink>)}</section>}
            {!vehicleResults.length && !collectionResults.length && !partResults.length && <p>No matches. Try a model such as “12Cilindri” or “F8 exhaust”.</p>}
          </div>
        </div>}
      </div>
      </div>
      <nav className={styles.breadcrumbs} aria-label="Vehicle selection">
        <Link href="/shop">SHOP</Link><span aria-hidden="true">/</span>
        <Link href={shopBrandHref('novitec', { upgrade })} prefetch={false} onNavigate={clearSearch}>NOVITEC</Link>
        {make && <><span aria-hidden="true">/</span><Link href={shopBrandHref('novitec', { make: make.tag, upgrade })} prefetch={false} onNavigate={clearSearch}>{make.name}</Link></>}
        {make && model && <><span aria-hidden="true">/</span><Link href={shopBrandHref('novitec', { make: make.tag, model, choose: selected && !selected.body ? '1' : undefined, upgrade })} prefetch={false} onNavigate={clearSearch}>{novitecModelName(model)}</Link></>}
        {selected?.body && !choosing && <><span aria-hidden="true">/</span>{selectedSubmodel
          ? <Link href={shopBrandHref('novitec', { ...scope(selected), upgrade })}>{selected.name}</Link>
          : <span aria-current="page">{selected.name}</span>}</>}
        {selectedSubmodel && !choosing && <><span aria-hidden="true">/</span><span aria-current="page">{selectedSubmodel.name}</span></>}
      </nav>
      <div className={styles.heroContent}><div><h1>{modelCopy ? <><span className={styles.vehicleMarque}>{modelCopy.marque}</span><span>{active?.name || modelCopy.name}</span></> : active ? <><span className={styles.vehicleMarque}>{active.marque}</span><span>{active.name}</span></> : heading}</h1>{modelCopy ? <p>{modelCopy.introduction}</p> : !active && <p>Find the parts and possibilities for your exact model.</p>}{upgradeCategory && <p className={styles.upgradeScope}>{upgradeCategory.name} · <Link href={shopBrandHref('novitec', { ...Object.fromEntries(params), category: undefined, upgrade: undefined })}>Show all categories</Link></p>}
      </div>{active && <div className={styles.selectedCar}>
        {active.image && <div className={styles.selectedArtwork} data-make={active.make} data-model={active.model} data-body={active.body} data-tall={active.model === 'urus' || active.model === 'cullinan' || active.model === 'purosangue' ? 'true' : undefined}>
          {active.cover && <ModelGroundShadow
            cover={active.cover}
            separate={active.separateShadow}
            softContact={active.separateShadow}
          />}
          <Image className={styles.selectedImage} src={active.image} alt={active.name} width={1116} height={598} sizes="(max-width: 700px) 85vw, 40vw" />
        </div>}
        <button className={styles.change} onClick={() => active.submodel && selected ? chooseCar(selected) : go({ ...scope(active), choose: '1' })}><RotateCcw size={15} /> Change car</button>
      </div>}</div>
    </header>
    {!active ? <section className={`${styles.picker}${!make ? ` ${selectorStyles.manufacturerPicker}` : ''}`} aria-label="Choose your car">
      <div className={styles.pickerTitle}><span>{!make ? 'Select a manufacturer' : !model ? 'Select a model' : submodels.length && !choosing ? 'Select your exact version' : 'Select a version'}</span>{choosing && selected && <button onClick={() => chooseCar(selected)}>Return to {selected.name}</button>}</div>
      <div className={make ? styles.carGrid : `${selectorStyles.makeGrid} ${styles.manufacturerGrid} ${cardSelection.grid}`}>
        {!make ? makes.map(item => {
          const logo = vehicleMenu.find(vehicle => vehicle.make === item.tag);
          return <Link className={`${selectorStyles.makeCard} ${cardSelection.item}`} key={item.tag} aria-label={`Choose ${item.name}`} href={shopBrandHref('novitec', { make: item.tag, upgrade })} prefetch={false} onNavigate={clearSearch}>
            {logo ? <MenuLogo reveal item={logo} /> : <span>{item.name}</span>}
          </Link>;
        }) : !model ? models.map(key => {
          const versions = listedCars.filter(car => car.make === make.tag && car.model === key);
          const first = versions[0];
          const isFamily = Object.hasOwn(novitecVariantFamilies[make.tag] ?? {}, key);
          const cover = novitecModelPickerCover(make.tag, key, first.body) ?? first.image;
          const versionCount = versions.length + Number(key === '12cilindri');
          const label = isFamily
            ? `${versionCount} ${versionCount === 1 ? 'version' : 'versions'}`
            : `${first.count} parts`;
          return <Link className={styles.carCard} key={key} href={shopBrandHref('novitec', { ...(isFamily ? { make: make.tag, model: key } : scope(first)), upgrade })}>
            <div className={styles.carPicture}>{cover && <SelectorCarCutout src={cover} sizes={selectorSizes} />}</div>
            <CarLabel make={make} name={novitecModelName(key)} detail={label} />
          </Link>;
        }) : selected && submodels.length && !choosing ? listedSubmodels.map(version => {
          const count = huracanCounts?.[version.key];
          return <Link key={version.key} className={styles.carCard} href={shopBrandHref('novitec', { ...scope(selected), submodel: version.key, upgrade })}>
            <div className={styles.carPicture}><SelectorCarCutout src={version.profile} sizes={selectorSizes} /></div>
            <CarLabel make={make} name={version.name} detail={count === undefined ? undefined : `${count} ${count === 1 ? 'part' : 'parts'}`} />
          </Link>;
        }) : <>
          {!upgrade && make.tag === 'ferrari' && model === '12cilindri' && <Link className={`${styles.carCard} ${styles.project}`} href={nlargoPath}>
            <NewVehicleBadge />
            <div className={styles.carPicture}><SelectorCarCutout src={nlargoSelectorProfile} sizes={selectorSizes} /></div>
            <CarLabel make={make} name="12Cilindri N-LARGO" eyebrow="Exclusive project" />
          </Link>}
          {variants.map(car => <Link className={styles.carCard} key={car.name} href={shopBrandHref('novitec', { ...scope(car), upgrade })}>
            {car.isNew && <NewVehicleBadge />}
            <div className={styles.carPicture}>{car.image && <SelectorCarCutout src={car.image} sizes={selectorSizes} />}</div>
            <CarLabel make={make} name={car.name} detail={car.count ? `${car.count} ${car.count === 1 ? 'part' : 'parts'}` : undefined} />
          </Link>)}
        </>}
      </div>
    </section> : <section className={styles.listing} aria-label="Products for your car">
      {/* The sticky controls stop at the last result, before the help and brand links. */}
      <div>
        {categories.length > 0 && <div className={styles.toolbar}>
          <nav className={styles.categories} aria-label="Product categories"><button aria-pressed={!category} onClick={() => go({ ...filters, category: undefined })}>ALL</button>{categories.map(name => <button key={name} aria-pressed={category === name} onClick={() => go({ ...filters, category: name })}>{name}</button>)}</nav>
          <div className={styles.sortControl}><ShopSortMenu {...catalogPriceBounds(prepared)} sort={sort || ''} minPrice={min_price} maxPrice={max_price}
              activeCategory={category}
              mobileFilters={<PillFilter collapsible={false} title="CATEGORY" value={category || ''} options={[["", "All"], ...categories.map(name => [name, name] as const)]}
                onChange={value => go({ ...filters, category: value || undefined })} />}
              onSort={value => go({ ...filters, sort: value || undefined })}
              onPrice={(min, max) => go({ ...filters, min_price: min, max_price: max })} /></div>
        </div>}
        <div className={styles.catalogue}>

          {categories.filter(name => !category || name === category).map(name => {
            const items = shown.filter(product => categoryOf(product) === name);
            return <section className={styles.productSection} key={name}>
              <h2>{name} <sup>{items.length}</sup></h2>
              <div className={styles.productGrid}>{items.map(product => (
                <ShopProductCard
                  key={product.id}
                  product={product}
                  from={shopBrandHref('novitec', filters)}
                  sizes="(max-width: 700px) 44vw, (max-width: 1100px) 29vw, 22vw"
                />
              ))}</div>
            </section>;
          })}
          {!shown.length && (category ? <p>No parts in this collection. <button onClick={() => go(scope(active))}>View all parts for your car</button></p>
            : <p>Online listings for this version are being updated. <Link href={`/contact?${new URLSearchParams({ programme: `NOVITEC ${active.name}` })}`}>Ask us about parts and fitment.</Link></p>)}
        </div>
      </div>
      {(!modelCopy || category || sort) && <Link className={styles.help} href="/contact">Need help choosing parts for your car? Speak to our team <ArrowUpRight size={16} /></Link>}
    </section>}
      {modelCopy && !category && !sort && <section className={`${styles.modelGuide} ${styles.guideShell}`} aria-labelledby="novitec-model-guide-title">
        <h2 id="novitec-model-guide-title">{modelCopy.heading}</h2>
        <div><p>{modelCopy.range}</p><h3>{modelCopy.fitmentHeading}</h3><p>{modelCopy.fitment}</p><h3>Ordering NOVITEC {modelCopy.name} parts in Dubai.</h3><p>{modelCopy.ordering}</p>
          <nav aria-label={`More about NOVITEC ${modelCopy.marque} parts`}><Link href={`/brands/novitec/${modelCopy.make.replaceAll('_','-')}`}>Explore NOVITEC for {modelCopy.marque}</Link><Link href="/brands/novitec">About the NOVITEC range</Link><Link href={`/contact?${new URLSearchParams({programme:`NOVITEC ${modelCopy.marque} ${modelCopy.name}`})}`}>Discuss your {modelCopy.name} specification</Link></nav>
        </div>
      </section>}
    {make && <MoreFromBrands className={styles.moreFrom} supplier="novitec" makes={[{ key: make.tag, name: make.name }]} />}
  </div>;
}
