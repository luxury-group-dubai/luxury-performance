import type { NewsArticle } from './news';

export const newsCategories = [
  { id: 'performance-exhaust', label: 'Performance & Exhaust' },
  { id: 'aerodynamics', label: 'Aerodynamics & Body Kits' },
  { id: 'wheels', label: 'Wheels' },
  { id: 'suspension', label: 'Suspension' },
] as const;

export const storyTypes = [
  { id: 'builds', label: 'Builds' },
  { id: 'products', label: 'Products' },
  { id: 'guides', label: 'Guides' },
  { id: 'lxp-updates', label: 'LXP Updates' },
] as const;

type Category = typeof newsCategories[number]['id'];
type StoryType = typeof storyTypes[number]['id'];
type StoryTags = { categories: readonly Category[]; types: readonly StoryType[]; carBrands?: readonly string[] };

const performance = 'performance-exhaust';
const fullBuild = [performance, 'aerodynamics', 'wheels', 'suspension'] as const;
const tags: Partial<Record<string, StoryTags>> = {
  'novitec-rolls-royce-cullinan-overdose-s': { categories: fullBuild, types: ['builds', 'products'] },
  'gintani-lamborghini-aventador-svj-exhaust': { categories: [performance], types: ['products', 'guides'] },
  'capristo-ferrari-12cilindri-exhaust': { categories: [performance], types: ['products', 'guides'] },
  'valvetronic-huracan-valved-exhaust': { categories: [performance], types: ['products', 'guides'] },
  'techart-at-luxury-performance': { categories: fullBuild, types: ['guides'] },
  'novitec-ferrari-12cilindri-n-largo': { categories: fullBuild, types: ['builds'] },
  'novitec-ferrari-12cilindri-spider': { categories: fullBuild, types: ['builds', 'products'] },
  'novitec-ferrari-12cilindri': { categories: fullBuild, types: ['builds', 'products'] },
  'novitec-lamborghini-revuelto': { categories: fullBuild, types: ['builds', 'products'] },
  'novitec-lamborghini-urus-se': { categories: fullBuild, types: ['builds', 'products'] },
  'gintani-at-luxury-performance': { categories: [performance], types: ['lxp-updates', 'guides'] },
  'capristo-at-luxury-performance': { categories: [performance], types: ['lxp-updates', 'guides'] },
  'valvetronic-at-luxury-performance': { categories: [performance], types: ['lxp-updates', 'guides'] },
  'techart-porsche-upgrades-at-luxury-performance': { categories: ['aerodynamics', 'wheels'], types: ['lxp-updates', 'guides'] },
  'novitec-at-luxury-performance': { categories: fullBuild, types: ['lxp-updates', 'guides'], carBrands: ['Ferrari', 'Lamborghini', 'McLaren', 'Rolls-Royce'] },
};

export function newsStoryTags(article: NewsArticle) {
  const story = tags[article.slug];
  return {
    category: story?.categories ?? [],
    car: story?.carBrands ?? (article.marque ? [article.marque] : []),
    partner: [article.brand],
    type: story?.types ?? [],
  };
}
