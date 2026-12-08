import { lxpCategories } from './shop/lxp-categories';

export const enquiryInterests = [
  ...lxpCategories.map(category => category.name),
  'Genuine OEM parts',
  'Complete package',
  'Other / not sure',
] as const;

const legacyInterests: Record<string, string[]> = {
  'Exhausts': ['Performance & Exhausts'],
  'Exhaust & performance': ['Performance & Exhausts'],
  'Carbon & body kits': ['Body Kits & Aero'],
  'Carbon & aerodynamics': ['Body Kits & Aero'],
  'Wheels & suspension': ['Wheels', 'Suspension'],
  'A complete programme': ['Complete package'],
  'Help me decide': ['Other / not sure'],
};

export function resolveEnquiryInterests(value: string): string[] {
  if (Object.hasOwn(legacyInterests, value)) return legacyInterests[value];
  return enquiryInterests.some(interest => interest === value) ? [value] : [];
}
