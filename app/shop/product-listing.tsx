'use client';

import { openDialog } from '@/lib/open-dialog';
import Link from 'next/link';
import type { ProgrammeNavigation } from '@/app/brands/novitec/navigation';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useContext, useId, useLayoutEffect, useMemo, useRef, useState, useTransition, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { ActiveBuilder, type BuilderFinder } from '@/components/partners/capristo-finder';
import { ArrowUpRight, Check, ChevronDown, GearSolid, SlidersHorizontal, X } from '@/components/icons';
import { revealSelection } from './category-preview';
import { CategoryShortcuts } from './category-shortcuts';
import { ProductPages } from './product-pages';
import { VehicleSort } from './vehicle-sort';
import { CurrencyMark } from '@/components/shop/money-amount';
import { PriceRangeInputs } from '@/components/shop/price-range';
import { ActionLabel } from '@/components/action-label';
import { matchesSearch } from '@/lib/shop/search';
import { vehicleBrowseHref } from '@/lib/shop/routes';
import { categoryVehicle, writeCategoryVehicle } from '@/lib/shop/category-filters';
import { capristoVariantForFilter, type CapristoCardOptions } from '@/lib/shop/capristo-variant-cards';
import { capristoCardTitle } from '@/lib/shop/capristo-card-title';
import type { WheelFrame } from '@/lib/shop/stock-thumbnails';
import { withFeaturedPhoto } from '@/lib/shop/featured-photos';
import rail from '@/components/home/home-rail.module.css';
import { ShopProductCard } from '@/components/shop/shop-product-card';
import { zacoeSelectedOption, type ZacoeProgrammeOption } from '@/lib/shop/zacoe-catalogue';
import { lxpCategories, lxpCategoryOf } from '@/lib/shop/lxp-categories';
import { filterProducts, label, supplierOf, suppliers, tagsFor } from '@/lib/shop/taxonomy';
import { catalogPriceBounds, type CatalogProduct } from '@/lib/shop/types';
import {
  configurationFields, hasStyleChoice, huracanFitmentNote, readConfigurations, versionApplications, writeConfigurations,
  type ConfigurationKey, type Configurations, type HuracanMatch,
} from '@/lib/shop/huracan-selection';
import { capristoVersionKey, catalogueVersionGroups, matchesFitment, scopedVersions, type CatalogueFitments, type Choice } from '@/lib/shop/catalogue-fitments';
import { cayenneFilters, expand992Filters, porscheVersionOptions } from '@/lib/shop/matches-porsche';
import { availabilityFilters, combinedAvailability } from '@/lib/shop/availability-filters';
import type { Availability } from '@/lib/shop/vehicle-parts';
import { mobileCategoryNames, MobileCatalogueTools, StickyFilters, VehicleFilterFields, type FinderField } from './vehicle-filter-select';
import { CatalogueFilterPanel } from './catalogue-filter-panel';
import shop from '../preview/novitec-shop/preview.module.css';
import { FilterSidebar } from '@/app/shop/filter-sidebar';
import s from './vehicle-results.module.css';

export type ListingProduct = CatalogProduct & { cardTitle: string; capristoOptions?: CapristoCardOptions; zacoeProgrammeOptions?: ZacoeProgrammeOption[]; wheelFrame?: WheelFrame; stockedVariantId?: string; reference?: string; fitment?: string; stock?: Availability; fitmentPath?: string; fittedModels?: string[]; rangeIds?: string[]; versions?: string[] };
type ListingProps = {
  products: ListingProduct[];
  availability: Record<string, Availability>;
  ranges?: { slug: string; name: string }[];
  fitments?: CatalogueFitments;
  featuredMakes?: readonly string[];
  huracan?: { body?: string; matches: Record<string, HuracanMatch[]> };
  sectionRef?: RefObject<HTMLElement | null>;
  beforeProducts?: ReactNode;
  programme: string;
  versions?: { slug: string; name: string }[];
  search?: boolean;
  catalogue?: boolean;
  stickyFinder?: boolean;
  navigation?: ProgrammeNavigation;
  modelPage?: { make: string; model: string; makes: Choice[]; models: Record<string, Choice[]> };
  techart?: { model?: string; models: Choice[] };
  hasSystem?: boolean;
  stock?: { pills: ReactNode; vehicleMakes: string[] };
  brand?: boolean | 'makes' | 'models' | 'marque' | 'version';
};

const fitmentLabel = 'Need help with fitment? Speak to our team';

type Facet = 'generation' | 'body_style' | 'version' | 'make' | 'vehicle' | 'range' | 'upgrade' | 'supplier' | 'availability';
type Selection = Record<Facet, string[]> & { low: number; high: number; configs: Configurations };

function toggle(selection: Selection, key: Facet, slug: string, multiple = true) {
  const current = selection[key];
  const values = current.includes(slug) ? current.filter(value => value !== slug) : multiple ? [...current, slug] : [slug];
  return { ...selection, [key]: values };
}

function partCount(count: number) {
  return count + (count === 1 ? ' part' : ' parts');
}

export function ProductListing({ products, availability, programme, versions, ranges, fitments, featuredMakes, huracan, sectionRef, beforeProducts, search = false, catalogue = false, stickyFinder = false, navigation, modelPage, techart, hasSystem, stock, brand = false }: ListingProps) {
  const stockOnly = !!stock;
  const allProducts = catalogue && stickyFinder;
  const vehicleMakes = stock?.vehicleMakes;
  const multiple = products.length > 1;
  const filterId = useId();
  const modelByGeneration = fitments?.modelByGeneration;
  const nestedModels = useMemo(() => new Set(Object.values(modelByGeneration ?? {})), [modelByGeneration]);
  const versionGroups = useMemo(() => catalogueVersionGroups(fitments), [fitments]);
  // A disclosure can preview an unchecked option or hide a selected one.
  // Keep these overrides out of the URL and the applied/draft filter counts.
  const [panels, setPanels] = useState<Record<string, boolean>>({});
  function isOpen(selection: Selection, version: string) {
    return huracan?.body === version || (panels[version] ?? (nestedModels.has(version) ? selection.vehicle : versionGroups.size ? selection.generation : selection.version).includes(version));
  }
  function disclosure(selection: Selection, slug: string, name: string, mobile = false) {
    const expanded = isOpen(selection, slug);
    return <button type="button" className={s.versionToggle}
      aria-label={(expanded ? 'Collapse ' : 'Expand ') + name + ' options'}
      aria-expanded={expanded} aria-controls={choicesId(slug, mobile)}
      onClick={() => setPanels(current => ({ ...current, [slug]: !expanded }))}>
      <i className={s.versionIndicator} aria-hidden />
    </button>;
  }
  function choicesId(version: string, mobile = false) {
    return filterId + (mobile ? '-mobile-' : '-desktop-') + version;
  }
  const fallbackRef = useRef<HTMLElement>(null);
  const listing = sectionRef ?? fallbackRef;
  const params = useSearchParams();
  const path = usePathname();
  const categorySelection = path.startsWith('/categories/')
    ? categoryVehicle(params.get('make') ?? '', params.get('model') ?? '', params.getAll('body')) : undefined;
  const router = useRouter();
  const [navigating, transition] = useTransition();
  const isCapristo = path === '/brands/capristo';
  const isZacoe = path === '/brands/zacoe' || path.startsWith('/brands/zacoe/');
  const [singleColumn, setSingleColumn] = useState(false);
  const layoutAnchor = useRef<Element | null>(null);
  function changeColumns(single: boolean) {
    if (single === singleColumn) return;
    const section = listing.current;
    if (section) {
      // Skip rows mostly hidden behind the sticky controls.
      const top = parseFloat(getComputedStyle(section).scrollMarginTop);
      const cards = section.querySelectorAll('[data-catalogue-end] > *');
      if (cards[0]?.getBoundingClientRect().top < top) {
        layoutAnchor.current = Array.from(cards).find(card => {
          const rect = card.getBoundingClientRect();
          return rect.bottom - rect.height / 2 > top;
        }) ?? cards[cards.length - 1];
      }
    }
    setSingleColumn(single);
  }
  useLayoutEffect(() => {
    layoutAnchor.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    layoutAnchor.current = null;
  }, [singleColumn]);
  const framedGrid = allProducts || stockOnly || /^\/brands\/(novitec|gintani|capristo|valvetronic|zacoe)(?:\/|$)/.test(path);
  const from = path + (params.size ? '?' + params.toString() : '');
  const returnToBuilder = useRef<string | null>(null);
  const activeBuilder = useContext(ActiveBuilder);
  // Keep the same choices through Make → Model → Version, even if changing
  // vehicle resizes the product grid or the mobile keyboard opens.
  const [pickerScope, setPickerScope] = useState<BuilderFinder | null>();
  const builder = pickerScope === undefined ? activeBuilder : pickerScope;
  const [builderMake, setBuilderMake] = useState<string>();
  const [pendingMake, setPendingMake] = useState<string>();
  useLayoutEffect(() => {
    if (returnToBuilder.current !== from) return;
    returnToBuilder.current = null;
    // Wait until the new product grid and matching system have both rendered.
    const builder = document.getElementById('build-your-system');
    if (!builder) {
      window.history.replaceState(null, '', from + '#parts');
    }
    (builder ?? listing.current)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [from, listing]);
  const { floor, ceiling } = useMemo(() => {
    const bounds = catalogPriceBounds(products);
    if (huracan) for (const matches of Object.values(huracan.matches)) {
      for (const fit of matches) if (fit.price) bounds.ceiling = Math.max(bounds.ceiling, Math.ceil(Number(fit.price.amount)));
    }
    return bounds;
  }, [products, huracan]);
  // Classify once per catalogue, including when a search spans hundreds of parts.
  const byMake = brand === 'makes' || stockOnly || (allProducts && !techart);
  const stockSearch = stockOnly ? params.get('q')?.trim() : '';
  const searchMatches = useMemo(() => stockSearch ? new Set(products.filter(item =>
    matchesSearch(item.reference ? { ...item, tags: [...item.tags, item.reference] } : item, stockSearch)
  ).map(item => item.id)) : null, [stockSearch, products]);
  const vehicleFacet = catalogue || brand === 'models' || byMake ? 'vehicle' : 'make';
  const attributes = useMemo(() => new Map(products.map(product => [product.id, {
    category: lxpCategoryOf(product).slug, supplier: supplierOf(product),
    vehicles: brand === 'models' || byMake ? product.fittedModels ?? [] : brand || catalogue ? tagsFor(product, 'make') : [],
  }])), [products, brand, byMake, catalogue]);
  const vehicleOptions = useMemo(() => [...new Set(vehicleMakes ?? [...attributes.values()].flatMap(item => item.vehicles))]
    .sort().map(slug => ({ slug, name: label(slug) })), [attributes, vehicleMakes]);
  const [allMakes, setAllMakes] = useState(false);
  const limitMakes = featuredMakes?.length && vehicleOptions.length > featuredMakes.length;
  const alphabetical = limitMakes
    ? [...vehicleOptions].sort((a, b) => a.name.localeCompare(b.name, 'en'))
    : vehicleOptions;

  // Only shorten the visible controls. URL validation, counts and chips need the full list.
  function visibleControls(selection: Selection) {
    if (navigation || allProducts) return [];
    if (stickyFinder && modelByGeneration) return controls.filter(group => group.key !== 'vehicle' && group.key !== 'upgrade');
    if (!featuredMakes || !limitMakes) return controls;
    const priority = new Map(featuredMakes.map((slug, index) => [slug, index]));
    const rank = (slug: string) => priority.get(slug) ?? featuredMakes.length;
    const options = allMakes ? alphabetical : [...alphabetical]
      .sort((a, b) => rank(a.slug) - rank(b.slug))
      .filter(({ slug }, index) => index < featuredMakes.length || selection[vehicleFacet].includes(slug));
    return controls.map(group => group.key === vehicleFacet ? { ...group, options } : group);
  }

  function makeToggle(key: Facet) {
    if (key !== vehicleFacet || !limitMakes) return null;
    return <button type="button" className={s.makeToggle} aria-expanded={allMakes}
      onClick={() => setAllMakes(value => !value)}>
      {allMakes ? 'Show fewer makes' : 'Show all ' + vehicleOptions.length + ' makes'}
      <ChevronDown size={14} aria-hidden />
    </button>;
  }
  const categories = isZacoe || categorySelection ? [] : lxpCategories.filter(category =>
    products.some(product => attributes.get(product.id)?.category === category.slug));
  const allFacets: { key: Facet; title: string; options: readonly { slug: string; name: string }[] }[] = [
    { key: 'generation', title: 'Generation', options: fitments?.options.generation ?? [] },
    { key: 'version', title: 'Version', options: versions ?? fitments?.options.version ?? [] },
    { key: 'body_style', title: 'Body style', options: fitments?.options.body_style ?? [] },
    { key: 'range', title: 'Product range', options: ranges ?? [] },
    { key: 'upgrade', title: 'Category', options: categories },
    { key: vehicleFacet, title: brand === 'models' ? 'Porsche model' : 'Vehicle make', options: vehicleOptions },
    { key: 'supplier', title: 'Upgrade brand', options: brand ? [] : suppliers.filter(item =>
      products.some(product => attributes.get(product.id)?.supplier === item.slug)) },
    { key: 'availability', title: 'Availability', options: stockOnly ? [] : [
      { slug: 'stock', name: 'In Stock' }, { slug: 'order', name: 'Special Order' },
    ] },
  ];
  // The marque page is already scoped to one supplier and one vehicle make.
  const facets = allFacets.filter(group => group.options.length &&
    (group.key !== 'make' || (brand !== 'marque' && brand !== 'version')));
  // Keep URL filters and their removable chips working even if inventory changes.
  const availabilityChoices = useMemo(() => availabilityFilters(products, availability), [products, availability]);
  const controls = facets.filter(({ key, options }) => {
    // The fan supplies this selection. Keep its removable chip without duplicating the category controls.
    if (byMake && key === 'upgrade' && options.length === 1) return false;
    if (stockOnly && key === 'supplier' && options.length === 1) return false;
    if (key === 'range' || (modelByGeneration && key === 'generation')) return false;
    if (key === 'version' && versionGroups.size) return false;
    if (key === 'availability') return availabilityChoices.stock || availabilityChoices.order;
    if (fitments && options.length === 1 && (key === 'generation' || key === 'version' || key === 'body_style')) {
      return !products.every(item => fitments.byHandle[item.handle]?.some(fit => fit[key] === options[0].slug));
    }
    return true;
  });
  // A version-specific URL already supplies the version, so it has no version checkboxes.
  if (hasStyleChoice(huracan?.body) && !versions?.length) {
    controls.unshift({ key: 'version', title: 'Configuration', options: [] });
  }
  // The brand root reserves generation= for redirects from the legacy TECHART picker.
  function queryKey(key: Facet) {
    // /shop?make=... is a legacy redirect to By Vehicle. Keep /shop's vehicle key.
    if ((brand === 'makes' || stockOnly) && key === 'vehicle') return 'make';
    if (modelByGeneration && key === 'generation') return byMake ? 'model' : 'series';
    return key;
  }
  const cayenne = !modelByGeneration && fitments?.options.generation.some(option => /^e[23]-[12]$/.test(option.slug))
    ? cayenneFilters(params.getAll('generation'), params.getAll('version')) : undefined;
  function filterValues(key: Facet) {
    if (categorySelection && (key === 'vehicle' || key === 'generation' || key === 'version')) return categorySelection[key];
    const values = params.getAll(queryKey(key));
    if (isCapristo && key === 'version') return values.map(capristoVersionKey);
    if (isZacoe && key === 'version' && !values.length) return params.getAll('kit');
    if (stockOnly) {
      if (key === 'supplier' && !values.length) return params.getAll('brand');
      if (key === 'upgrade' && !values.length) return categories.filter(item =>
        item.supplierCategories.includes(params.get('category') ?? '')).map(item => item.slug);
      if (key === 'generation') return values.map(value => modelByGeneration?.[value] ? value : params.get('make') + '-' + value);
    }
    if (modelByGeneration) return values;
    if (!fitments || (key !== 'generation' && key !== 'version')) return values;
    if (cayenne) return cayenne[key];
    const generations = fitments.options.generation;
    return generations.some(option => option.slug === '992-1') && !generations.some(option => option.slug === '992')
      ? expand992Filters(values) : values;
  }
  function selected(key: Facet) {
    const values = filterValues(key);
    const group = facets.find(item => item.key === key);
    return group?.options.filter(option => values.includes(option.slug)).map(option => option.slug) ?? [];
  }
  const sort = params.get('sort') || '';
  // Old catalogue links can still contain price limits that shoppers can no longer edit.
  const low = stickyFinder ? floor : Math.max(floor, Math.min(ceiling, Number(params.get('min_price')) || floor));
  const high = stickyFinder ? ceiling : Math.max(low, Math.min(ceiling, Number(params.get('max_price')) || ceiling));
  // History changes before the router renders the new query. If another button
  // is clicked in that window, build on the selection just written to this URL.
  const lastChange = useRef<{ href: string; selection: Selection } | null>(null);
  function currentSelection(selection: Selection) {
    const pending = lastChange.current;
    return selection === applied && pending && pending.href !== from &&
      pending.href === window.location.pathname + window.location.search ? pending.selection : selection;
  }
  function update(selection: Selection, key: Facet, slug: string, mobile = false) {
    selection = currentSelection(selection);
    if ((key === 'version' || key === 'generation' || key === 'vehicle') && panels[slug] !== undefined) {
      setPanels(current => {
        const remaining = { ...current };
        delete remaining[slug];
        return remaining;
      });
    }
    const next = toggle(selection, key, slug, !mobile || key === 'generation' || key === 'body_style' || key === vehicleFacet || key === 'version' || key === 'upgrade');
    if (versionGroups.size && key === 'generation') {
      next.version = selection.generation.length
        ? selection.version.filter(value => !value.startsWith(slug + ':'))
        : scopedVersions(next.generation, selection.version);
    }
    if (versionGroups.size && key === 'version' && slug.includes(':')) {
      const generation = slug.split(':')[0];
      if (!selection.generation.includes(generation)) {
        next.generation = [...selection.generation, generation];
        next.version = scopedVersions(next.generation, next.version);
      }
    }
    if (modelByGeneration) {
      if (key === 'vehicle' && !next.vehicle.includes(slug)) {
        next.generation = selection.generation.filter(value => modelByGeneration[value] !== slug);
        next.version = selection.version.filter(value => modelByGeneration[value.split(':')[0]] !== slug);
      } else if (key === 'generation' || key === 'version') {
        const model = modelByGeneration[slug.split(':')[0]];
        if (model && !next.vehicle.includes(model)) next.vehicle = [...next.vehicle, model];
      }
    }
    if (key === 'version' && selection.configs[slug]) {
      next.configs = { ...selection.configs };
      delete next.configs[slug];
    }
    return next;
  }

  function configure(selection: Selection, version: string, key: ConfigurationKey, slug: string) {
    const configs = { ...selection.configs };
    const config = { ...configs[version] };
    if (config[key] === slug) delete config[key];
    else config[key] = slug;
    if (config.body_style || config.drivetrain) configs[version] = config;
    else delete configs[version];
    const includeVersion = !huracan?.body && !selection.version.includes(version);
    return { ...selection, configs, version: includeVersion ? [...selection.version, version] : selection.version };
  }

  // Old catalogue links may contain multiple makes and models. Keep the first valid pair.
  function vehicleChoices(key: 'vehicle' | 'generation', values: string[]) {
    if (!stickyFinder || !modelByGeneration || techart) return values;
    const first = filterValues(key).find(slug => values.includes(slug));
    return first ? [first] : [];
  }
  const vehicles = vehicleChoices('vehicle', selected('vehicle'));
  const generations = vehicleChoices('generation', selected('generation')
    .filter(slug => !modelByGeneration || vehicles.includes(modelByGeneration[slug])));
  const selectedVersions = versionGroups.size && generations.length
    ? scopedVersions(generations, filterValues('version').filter(value =>
        fitments?.options.version.some(option => option.slug === value.split(':').at(-1))))
    : modelByGeneration ? [] : selected('version');
  const applied: Selection = {
    configs: huracan ? readConfigurations(params, huracan.body ? [huracan.body] : selectedVersions) : {},
    generation: generations, body_style: selected('body_style'),
    version: selectedVersions, make: selected('make'), vehicle: vehicles, range: selected('range'), supplier: selected('supplier'), upgrade: selected('upgrade'),
    availability: selected('availability'), low, high,
  };
  const panel = useRef<HTMLDialogElement>(null);
  const [pendingFilters, setDraft] = useState<Selection | null>(null);
  const draft = pendingFilters ?? applied;
  const [filterMode, setFilterMode] = useState<'vehicle' | 'system' | 'categories' | 'brands'>('vehicle');
  const optionField = filterMode === 'brands' ? 'supplier' : 'upgrade';
  const choosingOptions = stickyFinder && (filterMode === 'categories' || filterMode === 'brands');
  const choosingVehicle = stickyFinder && !choosingOptions;
  const finderSelection = navigation ? {
    ...applied,
    vehicle: navigation.make ? [navigation.make] : [],
    generation: navigation.model ? [navigation.model] : [],
    version: isZacoe ? applied.version : navigation.body ? [navigation.body] : [],
  } : builder && modelByGeneration ? {
    ...applied,
    upgrade: [],
    ...(!generations.length && {
      vehicle: [modelByGeneration[builder.model]], generation: [builder.model], version: [],
    }),
  } : applied;
  function openFilters(mode: typeof filterMode = 'vehicle') {
    setPickerScope(mode === 'vehicle' ? activeBuilder : null);
    setFilterMode(mode);
    setDraft(mode === 'categories' || mode === 'brands' ? applied : finderSelection);
    openDialog(panel.current);
  }

  // Counts for price, category, brand and stock all reuse the same fitted cards.
  const configurations = new Map<string, ListingProduct[]>();
  const hasCapristoOptions = useMemo(() => products.some(item => item.capristoOptions), [products]);
  function configuredProducts(selection: Selection) {
    const editions = huracan?.body ? [huracan.body] : selection.version;
    const refined = huracan ? editions.filter(version => selection.configs[version]) : [];
    const versionCards = hasCapristoOptions && (editions.length > 0 || selection.generation.length > 0);
    const zacoeVersionCards = isZacoe && editions.length > 0;
    if (!versionCards && !refined.length && !zacoeVersionCards) return products;
    const key = JSON.stringify([editions, selection.generation, selection.configs]);
    const cached = configurations.get(key);
    if (cached) return cached;
    let cards = products;
    if (versionCards) {
      cards = products.map(item => {
        const choice = item.capristoOptions && capristoVariantForFilter(item.capristoOptions, editions, selection.generation);
        return choice ? { ...item, stockedVariantId: choice.variantId, reference: choice.reference,
          priceRange: { minVariantPrice: choice.price }, featuredImage: choice.image ?? item.featuredImage } : item;
      });
    }
    if (zacoeVersionCards) {
      cards = cards.map(item => {
        const option = zacoeSelectedOption(item.zacoeProgrammeOptions, editions);
        return option ? {...item, stockedVariantId: option.variantId, priceRange: {minVariantPrice:option.price}, featuredImage:option.image ?? item.featuredImage} : item;
      });
    }
    if (!huracan || !refined.length) {
      configurations.set(key, cards);
      return cards;
    }
    const fitted = cards.flatMap<ListingProduct>(item => {
      // Only refined versions require SKU-level matches. Another selected
      // version can still qualify independently via its full catalogue.
      const broad = editions.filter(version => !selection.configs[version] && item.versions?.includes(version));
      const matches = huracan.matches[item.handle] ?? [];
      const fits = refined.flatMap(version => versionApplications(matches, version, selection.configs[version]));
      if (!fits.length && !broad.length) return [];
      const fittedVersions = [...new Set([...broad, ...fits.map(fit => fit.version)])];
      const fitment = huracanFitmentNote(fits, selection.configs)
        ?? (fittedVersions.includes('performante') ? item.fitment : undefined);
      if (broad.length) return [{ ...item, versions: fittedVersions, fitment }];
      const prices = fits.flatMap(fit => fit.price ? [fit.price] : []);
      const price = prices.sort((a, b) => Number(a.amount) - Number(b.amount))[0];
      const states = new Set(fits.map(fit => fit.availability ?? availability[item.id]));
      const refs = [...new Set(fits.flatMap(fit => fit.reference ? [fit.reference] : []))];
      return [{ ...item, versions: fittedVersions,
        priceRange: price ? { minVariantPrice: price } : item.priceRange,
        reference: refs.length ? refs[0] + (refs.length > 1 && !refs[0].endsWith('…') ? ' …' : '') : item.reference,
        fitment,
        stock: combinedAvailability(states),
        fitmentPath: fits.length === 1 ? fits[0].href : undefined }];
    });
    configurations.set(key, fitted);
    return fitted;
  }

  const contextualTitles = isCapristo || path === '/brands/valvetronic';
  const selectedMake = contextualTitles && vehicles[0] ? label(vehicles[0]) : undefined;
  const selectedModel = selectedMake && fitments?.options.generation.find(option => option.slug === generations[0])?.name;
  function displayTitle(item: ListingProduct) {
    if (!contextualTitles) return item.cardTitle;
    const make = item.fittedModels?.length === 1 ? label(item.fittedModels[0]) : undefined;
    return capristoCardTitle(item.cardTitle, selectedMake, selectedModel, make);
  }

  function matching(selection: Selection, order?: string) {
    const filtered = configuredProducts(selection).filter(item => {
      const state = item.stock ?? availability[item.id];
      const data = attributes.get(item.id)!;
      const price = Number(item.priceRange.minVariantPrice.amount);
      return (!searchMatches || searchMatches.has(item.id)) && (stickyFinder || (price >= selection.low && price <= selection.high))
        && (fitments ? matchesFitment(fitments, item.handle, selection, item.fittedModels)
          : !selection.version.length || selection.version.some(version => item.versions?.includes(version)))
        && (!selection.range.length || selection.range.some(id => item.rangeIds?.includes(id)))
        && (!selection.upgrade.length || selection.upgrade.includes(data.category))
        && (!selection[vehicleFacet].length || selection[vehicleFacet].some(value => data.vehicles.includes(value)))
        && (!selection.supplier.length || selection.supplier.includes(data.supplier))
        && (!selection.availability.length
          || (selection.availability.includes('stock') && state === 'In Stock')
          || (selection.availability.includes('order') && state === 'Special Order'));
    });
    if (order === 'name') return filtered.sort((a, b) => displayTitle(a).localeCompare(displayTitle(b), 'en', { numeric: true }));
    return order ? filterProducts(filtered, { sort: order }) : filtered;
  }

  const shown = matching(applied, sort);
  const withPrice = low > floor || high < ceiling;
  const choices = Object.entries(applied.configs).flatMap(([version, config]) =>
    configurationFields.flatMap(({ key, options }) => {
      const option = options.find(option => option.slug === config[key]);
      if (!option) return [];
      const name = versions?.find(item => item.slug === version)?.name;
      return [{ version, key, slug: option.slug, label: selectedVersions.length > 1 ? name + ' ' + option.name : option.name }];
    }));
  const active = choices.length + facets.reduce((total, group) => total + applied[group.key].length, Number(withPrice));
  const draftCount = pendingFilters ? matching(draft).length : shown.length;
  const reset: Selection = { low: floor, high: ceiling, configs: {}, generation: [], version: [],
    body_style: [], make: [], vehicle: [], range: [], supplier: [], upgrade: [], availability: [] };

  function apply(selection: Selection, order = sort, replace = false, keepBuilder = false) {
    if (selection === reset) setPanels({});
    const next = new URLSearchParams(params);
    next.delete('page');
    if (isZacoe) next.delete('kit');
    if (stockOnly) {
      next.delete('show');
      next.delete('brand');
      next.delete('category');
      if (selection === reset && !shown.length) next.delete('q');
    }
    if (categorySelection) writeCategoryVehicle(next, selection);
    for (const { key } of facets) {
      if (categorySelection && (key === 'vehicle' || key === 'generation' || key === 'version')) continue;
      next.delete(queryKey(key));
      for (const value of selection[key]) {
        const compact = key === 'version' && versionGroups.size && selection.generation.length === 1;
        next.append(queryKey(key), compact ? value.split(':').at(-1)! : value);
      }
    }
    if (huracan) writeConfigurations(next, huracan.body ? [huracan.body] : selection.version, selection.configs);
    const changes = {
      min_price: selection.low > floor ? String(selection.low) : undefined,
      max_price: selection.high < ceiling ? String(selection.high) : undefined, sort: order,
    };
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const href = path + (next.size ? '?' + next : '');
    if (href === window.location.pathname + window.location.search) return;
    lastChange.current = { href, selection };
    if (keepBuilder) {
      returnToBuilder.current = href;
      window.history.pushState(null, '', href + '#build-your-system');
      return;
    }
    // A slider drag should not create a history entry for every tick.
    if (replace) window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
    if (listing.current && listing.current.getBoundingClientRect().top <
        (stickyFinder ? parseFloat(getComputedStyle(listing.current).scrollMarginTop) : 0)) {
      listing.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function versionChoices(selection: Selection, version?: string, mobile = false) {
    if (!huracan || !version || !hasStyleChoice(version)) return null;
    const expanded = isOpen(selection, version);
    const name = versions?.find(item => item.slug === version)?.name;
    return <div key={version} id={choicesId(version, mobile)} className={s.versionReveal}
      inert={!expanded} aria-hidden={!expanded} data-expanded={expanded}>
      <div className={s.versionClip}>
        <div className={s.versionChoices} role="group" aria-label={name ?? 'Configuration'}>
          {mobile && !modelPage && name && <strong>{name}</strong>}
          {configurationFields.map(({ key, title, available, options }) => {
            if (!available(version)) return null;
            return <div key={key} role="group" aria-label={title}>
              <span className={s.choiceLabel}>{title}</span>
              {options.map(({ slug, name }) => {
                const checked = selection.configs[version]?.[key] === slug;
                const next = configure(selection, version, key, slug);
                return <button key={slug} type="button" aria-pressed={checked}
                  disabled={expanded && !checked && !matching(huracan.body ? next : { ...next, version: [version] }).length}
                  onClick={() => mobile ? setDraft(next) : apply(configure(currentSelection(selection), version, key, slug))}>{name}</button>;
              })}
            </div>;
          })}
        </div>
      </div>
    </div>;
  }

  // A product may have several approved bodies for the same generation and version.
  // Count it once, and share one pass across all the nested options.
  function versionCounts(selection: Selection) {
    const counts = new Map<string, number>();
    if (!fitments || !versionGroups.size) return counts;
    for (const item of matching({ ...selection, vehicle: [], generation: [], version: [] })) {
      const keys = new Set<string>();
      for (const row of fitments.byHandle[item.handle] ?? []) {
        if (!row.generation || !row.version) continue;
        if (selection.body_style.length && !selection.body_style.includes(row.body_style ?? '')) continue;
        keys.add(row.generation + ':' + row.version);
      }
      for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }
  const appliedCounts = versionCounts(applied);
  const draftCounts = pendingFilters ? versionCounts(draft) : appliedCounts;

  function generationChoices(selection: Selection, generation: string, name: string, mobile = false) {
    const options = versionGroups.get(generation);
    if (!options) return null;
    const expanded = isOpen(selection, generation);
    return <div key={generation} id={choicesId(generation, mobile)} className={s.versionReveal}
      inert={!expanded} aria-hidden={!expanded} data-expanded={expanded}>
      <div className={s.versionClip}>
        <div className={s.versionChoices} role="group" aria-label={name + ' versions'}>
          <div className={s.trimOptions}>
            <span className={s.choiceLabel}>{mobile ? name + ' versions' : 'Version'}</span>
            {options.map(option => {
              const value = generation + ':' + option.slug;
              const checked = selection.version.includes(value);
              const count = (mobile ? draftCounts : appliedCounts).get(value) ?? 0;
              return <button key={value} type="button" aria-pressed={checked} disabled={!checked && !count}
                onClick={() => {
                  const next = update(selection, 'version', value, mobile);
                  if (mobile) setDraft(next);
                  else apply(next);
                }}>{option.name} <span>{count}</span></button>;
            })}
          </div>
        </div>
      </div>
    </div>;
  }

  function modelChoices(selection: Selection, model: string, name: string, mobile = false) {
    if (!modelByGeneration || !fitments) return null;
    const generations = fitments.options.generation.filter(item => modelByGeneration[item.slug] === model);
    if (!generations.length) return null;
    const expanded = isOpen(selection, model);
    return <div key={model} id={choicesId(model, mobile)} className={s.versionReveal}
      inert={!expanded} aria-hidden={!expanded} data-expanded={expanded}>
      <div className={s.versionClip}>
        <div className={s.modelGenerations} role="group" aria-label={name + (byMake ? ' models' : ' generations')}>
          <span className={s.choiceLabel}>{byMake ? (mobile ? name + ' models' : 'Model') : (mobile ? name + ' generation' : 'Generation')}</span>
          {generations.map(({ slug, name: generation }) => {
            const checked = selection.generation.includes(slug);
            const count = optionCount(selection, 'generation', slug);
            function choose() {
              const next = update(selection, 'generation', slug, mobile);
              if (mobile) setDraft(next);
              else apply(next);
            }
            return <Fragment key={slug}>
              <div className={mobile ? s.versionPill : s.versionRow}>
                {mobile ? <button aria-pressed={checked} disabled={!checked && !count} onClick={choose}>
                  {generation} <span>{count}</span>
                </button> : <label>
                  <input type="checkbox" checked={checked} disabled={!checked && !count} onChange={choose} />
                  {generation} <span aria-hidden>{count}</span>
                </label>}
                {versionGroups.has(slug) && disclosure(selection, slug, generation, mobile)}
              </div>
              {!mobile && generationChoices(selection, slug, generation)}
            </Fragment>;
          })}
          {mobile && generations.map(item => generationChoices(selection, item.slug, item.name, true))}
        </div>
      </div>
    </div>;
  }


  function optionCount(selection: Selection, key: Facet, slug: string) {
    if (key === 'vehicle' && modelByGeneration) {
      return matching({ ...selection, vehicle: [slug], generation: [], version: [] }).length;
    }
    if (key === 'generation' && versionGroups.size) {
      const vehicle = modelByGeneration ? [modelByGeneration[slug]] : selection.vehicle;
      return matching({ ...selection, vehicle, generation: [slug], version: [] }).length;
    }
    return matching({ ...selection, [key]: [slug] }).length;
  }

  const sortMenu = (multiple || allProducts) && <VehicleSort defaultLabel={search ? 'Relevance' : 'Featured'}
    sort={sort} onSort={value => apply(applied, value)} />;

  // Porsche generations own their versions. Huracán versions own their
  // body and drive selections. Reuse the same scoped counts and URL values
  // as the original model filters, independently of the make/model links.
  const modelGenerations = modelPage && fitments?.options.generation.length ? fitments.options.generation : undefined;
  const hasGenerations = !!modelGenerations;
  function nestedGenerations(filters: Selection, mobile: boolean) {
    return ({ slug, name }: Choice) => {
      const choices = generationChoices(filters, slug, name, mobile);
      if (choices) return { toggle: disclosure(filters, slug, name, mobile), choices };
    };
  }

  function modelFinder(filters: Selection, mobile: boolean, directory: NonNullable<ListingProps['modelPage']>) {
    const make = pendingMake ?? directory.make;
    const current = make === directory.make;
    const key = hasGenerations ? 'generation' : 'version';
    const options = modelGenerations ?? versions ?? fitments?.options.version ?? [];
    const extraFields = controls.filter(field => field.key === 'body_style' || (hasGenerations && field.key === 'version'));
    return {
      selection: { ...filters, vehicle: [make], generation: current ? [directory.model] : [], version: current ? filters[key] : [] },
      makes: directory.makes, models: directory.models[make] ?? [], building: false,
      versions: current ? options.map(option => ({ ...option, count: optionCount(filters, key, option.slug) })) : [],
      categories: mobile || !current ? [] : categoryOptions,
      versionDetails: {
        generations: hasGenerations,
        hasSelection: filters.version.length + filters.body_style.length > 0,
        nested: hasGenerations ? nestedGenerations(filters, mobile) : ({ slug, name }: Choice) => {
          const choices = versionChoices(filters, slug, mobile);
          if (choices) return { toggle: disclosure(filters, slug, name, mobile), choices };
        },
        additional: extraFields.map(field => <div key={field.key} className={s.versionChoices}>
          <div className={s.trimOptions} role="group" aria-label={field.title}>
            <span className={s.choiceLabel}>{field.title}</span>
            {field.options.map(({ slug, name }) => {
              const checked = filters[field.key].includes(slug);
              const count = optionCount(filters, field.key, slug);
              return <button key={slug} type="button" aria-pressed={checked} disabled={!checked && !count}
                onClick={() => {
                  const next = update(filters, field.key, slug);
                  if (mobile) setDraft(next);
                  else apply(next);
                }}>{name} <span>{count}</span></button>;
            })}
          </div>
        </div>),
      },
    };
  }

  function vehicleFinder(filters: Selection, mobile = false) {
    if (techart && fitments) {
      const vehicle = techart.model ? [techart.model] : filters.vehicle;
      const generations = fitments.options.generation.filter(option =>
        !modelByGeneration || vehicle.includes(modelByGeneration[option.slug]));
      const counted = (key: 'generation' | 'body_style' | 'version', options: Choice[]) =>
        options.map(option => ({ ...option, count: optionCount(filters, key, option.slug) }));
      return {
        selection: { ...filters, vehicle }, building: false,
        makes: techart.models, models: counted('generation', generations),
        versions: versionGroups.size
          ? porscheVersionOptions(generations, filters.generation, versionGroups, mobile ? draftCounts : appliedCounts)
          : counted('version', fitments.options.version),
        porsche: {
          bodies: counted('body_style', fitments.options.body_style),
          generationDetails: { nested: nestedGenerations(filters, mobile), hasSelection: !!filters.version.length },
        },
        categories: mobile ? [] : categoryOptions,
      };
    }
    if (modelPage) return modelFinder(filters, mobile, modelPage);
    if (navigation) {
      const models = navigation.models.filter(item => item.make === filters.vehicle[0]);
      const model = models.find(item => item.slug === filters.generation[0]);
      return { selection: filters, makes: navigation.makes, models, versions: model?.versions ?? [], building: false, routed: true,
        programmeSelector: isZacoe,
        optionalVersion: mobile && filterMode === 'system' && model?.sharedSystem,
        categories: mobile || categories.length < 2 ? [] : categories.map(({ slug, name }) => ({
          slug, name, count: categoryCounts.get(slug) ?? 0,
        })) };
    }
    if (!stickyFinder || !modelByGeneration || !fitments) return null;
    const selection = !mobile && builderMake
      ? { ...filters, vehicle: [builderMake], generation: [], version: [] } : filters;
    const makes = alphabetical.filter(make => !builder || builder.makes.has(make.slug))
      .map(make => ({ ...make, count: optionCount(selection, 'vehicle', make.slug) }))
      .sort((a, b) => Number(a.slug === 'universal') - Number(b.slug === 'universal'));
    const [make] = selection.vehicle;
    const [model] = selection.generation;
    const models = fitments.options.generation
      .filter(item => make && modelByGeneration[item.slug] === make && (!builder || builder.models.has(item.slug)))
      .map(item => ({ ...item, count: optionCount(selection, 'generation', item.slug) }));
    const versions = (versionGroups.get(model) ?? []).filter(version =>
      !builder || builder.supports(make, model, [version.slug])).map(version => {
      const slug = model + ':' + version.slug;
      return { slug, name: version.name, count: (mobile ? draftCounts : appliedCounts).get(slug) ?? 0 };
    });

    return {
      selection, makes, models, versions, building: !!builder,
      categories: mobile || builder || categories.length < 2 ? [] : categories.map(({ slug, name }) => ({
        slug, name, count: categoryCounts.get(slug) ?? 0,
      })),
    };
  }

  function navigateProgramme(next: Selection) {
    if (!navigation) return;
    panel.current?.close();
    const make = navigation.makes.find(item => item.slug === next.vehicle[0]);
    const model = navigation.models.find(item => item.make === make?.slug && item.slug === next.generation[0]);
    const body = model && model.versions.find(item => item.slug === next.version[0]);
    const href = body?.href || model?.href || make?.href || (isZacoe ? '/brands/zacoe' : '/brands/novitec');
    if (href === path) {
      if (isZacoe && body?.slug !== applied.version[0]) apply({ ...applied, version: body ? [body.slug] : [] });
      return;
    }
    const query = new URLSearchParams();
    if (isZacoe && body) query.set('version', body.slug);
    if (sort) query.set('sort', sort);
    const section = listing.current;
    const offset = section ? parseFloat(getComputedStyle(section).scrollMarginTop) : 0;
    const pinned = section && section.getBoundingClientRect().top <= offset + 1;
    const build = document.getElementById('build-your-system')?.getBoundingClientRect();
    const inBuild = build && build.top <= offset + 24 && build.bottom > offset;
    const routed = !make || navigation.models.some(item => item.make === make.slug);
    const supportsBuild = body?.builder ?? model?.builder;
    const anchor = inBuild && supportsBuild ? '#build-your-system' : pinned && routed ? '#parts' : '';
    if (routed) {
      for (const category of applied.upgrade) query.append('upgrade', category);
    }
    transition(() => router.push(href + (query.size ? '?' + query : '') + anchor, { scroll: !!anchor || !!pinned }));
  }

  function navigateTechart(filters: Selection, model?: string) {
    panel.current?.close();
    if (model === techart?.model) {
      // Legacy links can still select a Porsche on the brand root.
      if (!model && filters.vehicle.length) apply({ ...filters, vehicle: [], generation: [], version: [], body_style: [] });
      return;
    }
    // Keep a fan collection or product filter, never the previous Porsche's fitment.
    const query = new URLSearchParams();
    for (const field of ['range', 'upgrade', 'availability'] as const) {
      for (const choice of filters[field]) query.append(field, choice);
    }
    if (sort) query.set('sort', sort);
    const href = '/brands/techart' + (model ? '/' + model : '') + (query.size ? '?' + query : '');
    transition(() => router.push(href + '#parts'));
  }

  function selectVehicle(selection: Selection, mobile: boolean, key: FinderField, slug?: string) {
    const value = slug ? [slug] : [];
    if (techart && key === 'vehicle') return navigateTechart(applied, slug);
    if (techart && key === 'generation') {
      const filters = mobile ? draft : currentSelection(applied);
      const next = slug ? update(filters, key, slug) : { ...filters, generation: [], version: [] };
      if (mobile) setDraft(next);
      else apply(next);
      return;
    }
    if (techart) selection = mobile ? draft : applied;
    if (modelPage && (key === 'vehicle' || key === 'generation')) {
      if (key === 'vehicle' && slug) {
        setPendingMake(slug);
        return;
      }
      const make = key === 'generation' ? pendingMake ?? modelPage.make : undefined;
      panel.current?.close();
      setPendingMake(undefined);
      const href = vehicleBrowseHref(make, slug);
      if (href !== path) transition(() => router.push(href));
      return;
    }
    if (modelPage && key === 'version') {
      const activeFilters = mobile ? draft : currentSelection(applied);
      const next = slug ? update(activeFilters, hasGenerations ? 'generation' : 'version', slug)
        : { ...activeFilters, version: [], generation: [], body_style: [], configs: {} };
      if (mobile) setDraft(next);
      else apply(next);
      return;
    }
    if (modelPage) selection = applied;
    if (navigation && key === 'upgrade') {
      apply(slug ? toggle(applied, 'upgrade', slug) : { ...applied, upgrade: [] });
      return;
    }
    if (navigation) {
      const next = { ...selection, [key]: value };
      if (key === 'vehicle') next.generation = [];
      if (key !== 'version') next.version = [];
      if (mobile && slug && key !== 'version') setDraft(next);
      else navigateProgramme(next);
      return;
    }
    const building = !mobile && !!builder;
    // The desktop finder opens Model immediately after Make. Committing
    // just the make would unmount the builder before a model was chosen.
    if (building && key === 'vehicle' && slug && nestedModels.has(slug)) {
      setBuilderMake(slug);
      return;
    }
    setBuilderMake(undefined);
    const next = key === 'vehicle' ? { ...selection, vehicle: value, generation: [], version: [] }
      : key === 'generation' ? { ...selection, generation: value, version: [] }
      : slug ? update(selection, key, slug) : { ...selection, [key]: [] };
    // Different exhaust layouts cannot be built together.
    const choice = builder && key === 'version' && slug && !builder.supports(selection.vehicle[0], selection.generation[0], next.version)
      ? { ...next, version: [slug] } : next;
    if (!mobile) apply(choice, sort, false, building);
    else if (!slug && (key === 'vehicle' || key === 'generation')) finishFilters(choice);
    else setDraft(choice);
  }

  const categoryCounts = new Map(categories.map(({ slug }) => [slug, optionCount(applied, 'upgrade', slug)]));
  const categoryOptions = categories.map(({ slug, name }) => ({ slug, name, count: categoryCounts.get(slug) ?? 0 }));
  const brands = allProducts ? facets.find(group => group.key === 'supplier')?.options.map(({ slug, name }) =>
    ({ slug, name, count: optionCount(applied, 'supplier', slug) })) : undefined;
  const optionTitle = filterMode === 'brands' ? 'Brands' : 'Categories';
  const filterOptions = filterMode === 'brands' ? brands ?? [] : categoryOptions;
  const desktopFinder = vehicleFinder(finderSelection);
  const mobileFinder = choosingVehicle && pendingFilters && vehicleFinder(draft, true);
  const showCategories = !stickyFinder && !stockOnly && categories.length > 1;
  const chipFacets = facets.filter(group => (!showCategories || group.key !== 'upgrade') &&
    !(isZacoe && navigation && group.key === 'version')).map(group => {
    if (stickyFinder && group.key === 'upgrade') return { ...group, options: group.options.map(option =>
      ({ ...option, name: mobileCategoryNames[option.slug] ?? option.name })) };
    if (group.key !== 'version' || !versionGroups.size || !generations.length) return group;
    return { ...group, options: selectedVersions.map(slug => {
      const [generation, version] = slug.split(':');
      const prefix = fitments?.options.generation.find(option => option.slug === generation)?.name;
      const title = group.options.find(option => option.slug === version)?.name;
      return { slug, name: generations.length > 1 ? prefix + ' ' + title : title };
    }) };
  });
  const routeChips = navigation && desktopFinder ? (['vehicle', 'generation', 'version'] as const).flatMap((key, index) => {
    const option = [desktopFinder.makes, desktopFinder.models, desktopFinder.versions][index]
      .find(item => item.slug === finderSelection[key][0]);
    return option ? [<button key={key} data-finder-chip={key} aria-label={'Remove ' + option.name + ' filter'}
      onClick={() => selectVehicle(finderSelection, false, key)}>{option.name} <X size={13} aria-hidden /></button>] : [];
  }) : [];
  const techartModel = techart?.models.find(item => item.slug === techart.model);
  const showChips = !!techartModel || routeChips.length > 0 || active > (showCategories ? applied.upgrade.length : 0);
  function finderChip(key: Facet) {
    // Nested Porsche choices aren't named on the generation button.
    if (!stickyFinder || key === 'range' || (modelPage && (key === 'body_style' || (hasGenerations && key === 'version')))) return;
    if (allProducts || ['vehicle', 'generation', 'version', 'upgrade'].includes(key)) return key;
  }
  if (stickyFinder) chipFacets.sort((a, b) => Number(b.key === 'vehicle') - Number(a.key === 'vehicle'));
  const builderLink = (hasSystem || (isCapristo && applied.generation.length === 1 && applied.vehicle.length === 1)) && (
    <a className={s.builderLink} href="#build-your-system">
      <GearSolid size={17} aria-hidden /> Build your system
    </a>
  );

  function showResults() {
    if (navigation && choosingVehicle) return navigateProgramme(draft);
    if (builder ? !draft.generation.length : !draftCount) return;
    finishFilters(draft);
  }

  function dismissFilters() {
    if (navigation && choosingVehicle) return navigateProgramme(draft);
    // A make is a complete catalogue filter even if the shopper skips Model.
    // A build still needs a specific model, and versions require Done.
    if (choosingVehicle && !builder && draft.vehicle[0] && draft.vehicle[0] !== applied.vehicle[0]) {
      finishFilters({ ...draft, generation: [], version: [] });
    } else panel.current?.close();
  }

  function finishFilters(selection: Selection) {
    panel.current?.close();
    apply(selection, sort, false, !!builder);
    if (stickyFinder && !builder) {
      listing.current?.focus({ preventScroll: true });
      listing.current?.scrollIntoView({ block: 'start' });
    }
  }

  function productCard(item: ListingProduct, featured = false) {
    const cardDetail = !stickyFinder && item.reference && 'Ref. ' + item.reference;
    const state = stockOnly ? undefined : item.stock ?? availability[item.id];
    const matches = versions?.filter(version => item.versions?.includes(version.slug));
    const frame = stockOnly || allProducts ? item.wheelFrame : undefined;
    const framing = frame ? {
      '--wheel-width': frame[0] + '%', '--wheel-left': frame[1] + '%', '--wheel-top': frame[2] + '%',
    } as CSSProperties : undefined;
    const card = <ShopProductCard key={item.id} featured={featured || framedGrid}
      product={featured && !stockOnly ? withFeaturedPhoto(item) : item} from={item.fitmentPath ?? from}
      href={item.stockedVariantId ? `/products/${item.handle}?variant=${item.stockedVariantId}` : undefined}
      sizes={frame ? '(max-width: 700px) 88vw, (max-width: 1050px) 60vw, (max-width: 1279px) 48vw, 36vw'
        : featured ? '(max-width: 760px) 74vw, (max-width: 1050px) 40vw, (min-width: 1800px) 480px, 27vw'
        : stickyFinder && singleColumn ? '(max-width: 700px) 90vw, (max-width: 1050px) 30vw, 18vw'
        : '(max-width: 700px) 44vw, (max-width: 1050px) 30vw, (max-width: 1279px) 24vw, 18vw'}
      heading="h3"
      title={displayTitle(item)}
      badge={state && <span data-state={state}>{state}</span>}
      detail={<>
        {matches && matches.length > 0 && <span className={s.versionFit}>
          {matches.length === versions?.length && !item.fitment ? 'All versions' : matches.map(version => version.name).join(' · ')}
        </span>}
        {item.fitment && <span className={s.restriction}>{item.fitment}</span>}
        {!featured && cardDetail && <span className={s.reference}>{cardDetail}</span>}
      </>} />;
    return framedGrid && !featured ? <div key={item.id} className={rail.slot + ' ' + s.gridCard} data-wheel={frame ? true : undefined} style={framing}>{card}</div> : card;
  }

  const productList = <section id="parts" ref={listing} tabIndex={-1} className={`${shop.listing} ${s.listing}`} aria-label={stockOnly ? 'In-stock parts' : search ? 'Matching parts' : catalogue ? 'All parts' : brand ? programme + ' parts' : 'Products for your car'} data-single={!multiple || undefined}>
      {multiple && !stickyFinder && <FilterSidebar>
        <div className={s.sideHead}>
          <h2><SlidersHorizontal size={15} aria-hidden /> Filters</h2>
          <button disabled={!active} onClick={() => apply(reset)}>Clear filters</button>
        </div>
        {visibleControls(applied).map(({ key, title, options }) => <details key={key} open>
          <summary>{title} <ChevronDown size={15} aria-hidden /></summary>
          {options.map(({ slug, name }) => {
            const checked = applied[key].includes(slug);
            const count = key === 'upgrade' ? categoryCounts.get(slug) : optionCount(applied, key, slug);
            const expandable = key === 'vehicle' ? nestedModels.has(slug) : key === 'generation' ? versionGroups.has(slug) : key === 'version' && huracan && hasStyleChoice(slug);
            const label = <label key={slug}>
              <input type="checkbox" checked={checked} disabled={!checked && count === 0}
                onChange={() => apply(update(applied, key, slug))} />
              {name} <span aria-hidden>{count}</span>
            </label>;
            if (!expandable) return label;
            return <Fragment key={slug}>
              <div className={s.versionRow}>{label}{disclosure(applied, slug, name)}</div>
              {key === 'vehicle' ? modelChoices(applied, slug, name)
                : key === 'generation' ? generationChoices(applied, slug, name) : versionChoices(applied, slug)}
            </Fragment>;
          })}
          {makeToggle(key)}
          {key === 'version' && !options.length && versionChoices(applied, huracan?.body)}
        </details>)}
        {ceiling > floor && <details open>
          <summary>Price range <ChevronDown size={15} aria-hidden /></summary>
          <PriceRangeInputs floor={floor} ceiling={ceiling} low={low} high={high}
            setLow={value => apply({ ...applied, low: value }, sort, true)}
            setHigh={value => apply({ ...applied, high: value }, sort, true)}
            apply={() => apply(applied)} />
        </details>}
      </FilterSidebar>}
      {stickyFinder ? <div className={s.catalogueHeading}>
        {allProducts ? <h2 aria-live="polite">{partCount(shown.length)}</h2>
          : <h2>{programme} products&nbsp;<span aria-live="polite">({shown.length})</span></h2>}
        {allProducts && <VehicleSort availability sort={applied.availability[0] ?? ''}
          onSort={value => apply({ ...applied, availability: value ? [value] : [] })} />}
        {builderLink}
        {sortMenu}
      </div> : <div className={s.toolbar}>
        <div className={s.browseTools}>
          <h2 className={s.count} aria-live="polite">{partCount(shown.length)}</h2>
          {stock?.pills}
          {showCategories && <div className={s.categoryPills} role="group" aria-label="Product categories">
            <button type="button" aria-pressed={!applied.upgrade.length}
              onClick={() => apply({ ...applied, upgrade: [] })}>All</button>
            {categories.map(({ slug, name }) => {
              const selected = applied.upgrade.includes(slug);
              return <button key={slug} type="button" aria-pressed={selected}
                ref={selected && applied.upgrade.length === 1 ? revealSelection : undefined}
                disabled={!selected && !categoryCounts.get(slug)}
                onClick={() => apply(update(applied, 'upgrade', slug))}>{name}</button>;
            })}
          </div>}
        </div>
        {multiple && <button className={s.filters} aria-haspopup="dialog" onClick={() => openFilters()}>
          <SlidersHorizontal size={15} aria-hidden /> Filters
          {active > 0 && <span>{active}</span>}
        </button>}
        {sortMenu}
      </div>}
      <CatalogueFilterPanel panel={panel} dismiss={dismissFilters}
        title={choosingOptions ? optionTitle : techart ? 'Find your Porsche' : stickyFinder ? 'Find your vehicle' : 'Filters'}
        onClose={() => {
          setDraft(null);
          setPendingMake(undefined);
          setPickerScope(undefined);
        }}>
        {choosingOptions ? <div className={s.sortChoices + ' ' + s.categoryChoices} role="group" aria-label={optionTitle} data-lenis-prevent>
          {filterOptions.map(({ slug, name, count }) => {
            const checked = draft[optionField].includes(slug);
            return <button key={slug} type="button" aria-pressed={checked} disabled={!checked && !count}
              onClick={() => setDraft(toggle(draft, optionField, slug))}>
              {name}<span>{count}</span><Check size={16} aria-hidden />
            </button>;
          })}
        </div> : <div className={s.options} data-lenis-prevent={stickyFinder || undefined}>
          {mobileFinder && <VehicleFilterFields {...mobileFinder} mobile onApply={showResults}
            onSelect={(key, slug) => selectVehicle(draft, true, key, slug)} />}
          {visibleControls(draft).map(({ key, title, options }) => {
            if (key === 'availability' && !applied.availability.includes('order')) return null;
            return <div key={key} role="group" aria-label={title}>
              <h3>{title}</h3>
              {options.map(({ slug, name }) => {
                const checked = draft[key].includes(slug);
                const count = optionCount(draft, key, slug);
                const expandable = key === 'vehicle' ? nestedModels.has(slug) : key === 'generation' ? versionGroups.has(slug) : key === 'version' && huracan && hasStyleChoice(slug);
                const choice = <button key={slug} aria-pressed={checked} disabled={!checked && !count}
                  onClick={() => {
                    const next = update(draft, key, slug, true);
                    if (choosingVehicle) finishFilters(next);
                    else setDraft(next);
                  }}>
                  {name} {(key === 'supplier' || key === vehicleFacet || key === 'version' || key === 'generation' || key === 'body_style') && <span>{count}</span>}
                </button>;
                if (!expandable) return choice;
                return <div className={s.versionPill} key={slug}>
                  {choice}{disclosure(draft, slug, name, true)}
                </div>;
              })}
              {makeToggle(key)}
              {key === 'vehicle' && nestedModels.size > 0 && <div className={s.mobileConfigurations}>
                {options.map(({ slug, name }) => modelChoices(draft, slug, name, true))}
              </div>}
              {key === 'generation' && versionGroups.size > 0 && <div className={s.mobileConfigurations}>
                {options.map(({ slug, name }) => generationChoices(draft, slug, name, true))}
              </div>}
              {key === 'version' && huracan && <div className={s.mobileConfigurations}>
                {huracan.body ? versionChoices(draft, huracan.body, true)
                  : options.map(({ slug }) => versionChoices(draft, slug, true))}
              </div>}
            </div>;
          })}
          {!stickyFinder && ceiling > floor && <div>
            <h3>Price range</h3>
            <PriceRangeInputs floor={floor} ceiling={ceiling} low={draft.low} high={draft.high}
              setLow={value => setDraft({ ...draft, low: value })} setHigh={value => setDraft({ ...draft, high: value })}
              apply={showResults} />
          </div>}
          {!navigation && !allProducts && !builder && !applied.availability.includes('order') && availabilityChoices.stock &&
            <label><input type="checkbox" checked={draft.availability.includes('stock')}
              onChange={() => {
                const next = toggle(draft, 'availability', 'stock');
                if (choosingVehicle) finishFilters(next);
                else setDraft(next);
              }} /> In stock only</label>}
        </div>}
        {choosingVehicle ? <>
          {techartModel && <button className={s.vehicleAction}
            onClick={() => navigateTechart(applied)}>Clear vehicle</button>}
          {navigation && draft.vehicle.length > 0 && <button className={s.vehicleAction}
            onClick={() => navigateProgramme(reset)}>Clear vehicle</button>}
          {!builder && applied.vehicle.length > 0 && <button className={s.vehicleAction}
            onClick={() => finishFilters({ ...applied, vehicle: [], generation: [], version: [] })}>Clear vehicle</button>}
        </> : <div className={s.actions}>
          <button onClick={() => {
            setPanels({});
            if (choosingOptions) setDraft({ ...draft, [optionField]: [] });
            else setDraft(reset);
          }}>{stickyFinder ? 'Clear' : 'Clear all'}</button>
          <button disabled={!draftCount} onClick={showResults} aria-live="polite">
            {!draftCount ? 'No matches' : 'Show ' + partCount(draftCount)}
          </button>
        </div>}
      </CatalogueFilterPanel>
      <div className={s.results} aria-busy={navigating || undefined} data-single-column={stickyFinder && singleColumn || undefined}>
        {showChips && <div className={s.chips} data-range={applied.range.length || undefined}
          role={stickyFinder ? 'group' : undefined} aria-label={stickyFinder ? 'Active filters' : undefined}>
          {routeChips}
          {techartModel && <button data-finder-chip="vehicle" aria-label={'Remove Porsche ' + techartModel.name + ' filter'}
            onClick={() => navigateTechart(applied)}>
            Porsche {techartModel.name} <X size={13} aria-hidden />
          </button>}
          {chipFacets.map(({ key, options }) => options.filter(option => applied[key].includes(option.slug)).map(option =>
            <button key={key + ':' + option.slug} data-finder-chip={finderChip(key)}
              aria-label={stickyFinder ? 'Remove ' + option.name + ' filter' : undefined}
              onClick={() => apply(update(applied, key, option.slug))}>
              {option.name} <X size={13} aria-hidden />
            </button>))}
          {choices.map(({ version, key, slug, label }) =>
            <button key={version + ':' + key} onClick={() => apply(configure(currentSelection(applied), version, key, slug))}>
              {label} <X size={13} />
            </button>)}
          {withPrice && <button onClick={() => apply({ ...applied, low: floor, high: ceiling })}>
            <CurrencyMark code="AED" /> {low.toLocaleString('en-AE')} – {high.toLocaleString('en-AE')} <X size={13} />
          </button>}
          {active > 1 && <button className={s.clear} onClick={() => techartModel ? navigateTechart(reset) : apply(reset)}>Clear all</button>}
        </div>}
        {builderLink}
        {shown.length ? <ProductPages total={shown.length}>
          {(start, end) => shown.slice(start, end).map(item => productCard(item))}
        </ProductPages> : <div className={s.empty}>No parts match these filters. <button onClick={() => apply(reset)}>Show all parts</button></div>}
        <Link className={s.help} href={'/contact?' + new URLSearchParams({ programme })}>
          <ActionLabel>{fitmentLabel}</ActionLabel>
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
    </section>;

  return <>
    {desktopFinder && <StickyFilters {...desktopFinder} brands={brands} systemBoundary={navigation && hasSystem ? listing : undefined} openFilters={openFilters}
      onSelect={(key, slug) => selectVehicle(desktopFinder.selection, false, key, slug)}
      onVehicleOpen={() => setPickerScope(scope => scope === undefined ? activeBuilder : scope)}
      onVehicleClose={() => {
        setPendingMake(undefined);
        setBuilderMake(undefined);
        setPickerScope(undefined);
      }} />}
    {beforeProducts}
    {!stickyFinder && (brand === true || brand === 'models' || brand === 'makes') && <CategoryShortcuts key={params.get('upgrade')} programme={programme} products={matching({ ...applied, upgrade: [] })}
      categoryOf={item => attributes.get(item.id)!.category} renderCard={item => productCard(item, true)} />}
    {stickyFinder ? <div>
      {/* The tools stop at the last product while the vehicle finder continues over the builder. */}
      <MobileCatalogueTools revealWhenPinned={isZacoe && !!beforeProducts}
        selectedCategories={categories.length > 1 ? categories.filter(option => applied.upgrade.includes(option.slug)) : null}
        selectedBrands={brands?.filter(option => applied.supplier.includes(option.slug))}
        openFilters={openFilters} sortMenu={sortMenu} singleColumn={singleColumn} onColumnChange={changeColumns} />
      {productList}
    </div> : productList}
  </>;
}
