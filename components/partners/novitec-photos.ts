import type { McLarenSpofecPart } from '@/lib/shop/novitec-mclaren-spofec-system';
import type { FerrariPart } from '@/lib/shop/novitec-ferrari-system';
import type { ExhaustPart } from '@/lib/shop/novitec-system';

// Image coordinates use the SVG viewBox. Last value is the original width / height.
export const bounds: Record<string, [number, number, number, number, number]> = {
  '33333': [130, 37, 830, 920, 1.83],
  '33370': [160, 198, 787, 843, 1.83],
  '44450': [175, 283, 848, 654, 1],
  '84950': [208, 92, 715, 895, 1.825],
  '84951': [171, 112, 752, 868, 1.83],
  '84955': [169, 84, 760, 876, 1.83],
};

// Several finishes share one photo in the storefront.
export const basePhoto: Record<string, string> = {
  '22240': '22220',
  '22241': '22221',
  '29625': '29610',
  '29626': '29611',
  '29629': '29628',
  '29630': '29628',
  '29631': '29628',
  '29632': '29628',
  '29634': '29633',
  '29635': '29633',
  '29636': '29633',
  '29637': '29633',
  '29639': '29638',
  '29640': '29638',
  '29641': '29638',
  '29642': '29638',
  '29651': '29650',
  '29653': '29652',
  '29655': '29650',
  '29656': '29650',
  '29657': '29652',
  '29660': '29652',
  '29665': '29652',
  '29675': '29610',
  '29676': '29611',
  '29679': '29645',
  '33371': '33370',
  '33372': '33370',
  '44455': '44450',
  '44457': '44450',
  '44470': '44440',
  '44471': '44441',
  '45840': '45820',
  '45841': '45821',
  '45845': '45865',
  '45846': '45866',
  '48846': '48840',
  '48847': '48841',
  '48858': '48841',
  '48859': '48865',
  '48870': '48860',
  '48875': '48865',
  '55541': '55521',
  '66613': '66612',
  '66621': '66611',
  '81240': '81220',
  '81241': '81221',
  '84925': '84910',
  '84926': '84911',
  '84952': '84951',
  '84956': '84955',
  '84975': '84910',
  '84976': '84911',
  '84979': '84945',
  '99960': '99910',
  '99965': '99915',
  '09025': '09010',
  '09026': '09011',
  '09055': '09050',
  '09051': '09050',
  '09056': '09050',
  '09052': '09050',
  '09057': '09050',
  '33333+BL': '33333',
};

// Different catalogue entries can use the same supplier photograph.
export const sharedCutouts: Record<string, string> = {
  '33332': '22223',
  '48840': '44440',
  '48841': '44441',
  '48860': '44440',
  '48865': '44441',
  '55521': '22221',
  '55524': '22224',
  '66611': '10',
  '66620': '66610',
  '66631': '30',
  '81223': '22223',
  '81225': '22225',
  '81233': '22225',
  '81276': '81275',
  '84910': '09010',
  '84911': '09011',
  '84945': '09045',
  '84985': '29685',
};

// The Amalfi bundle is sold as one line but contains two visible components.
export function ferrariPreviewParts(part: FerrariPart): FerrariPart[] {
  if (part.kind !== 'combo') return [part];
  return [
    { ...part, kind: 'tec', group: 'module', title: 'TECTRONIC' },
    { ...part, kind: 'switch', group: 'control', title: 'SWITCHTRONIC' },
  ];
}

export function imageKey(part: Pick<FerrariPart, 'kind' | 'article'> | Pick<ExhaustPart, 'code' | 'sku'>) {
  if ('code' in part) return part.sku.slice(-2);
  if (part.kind === 'gt') return '88';
  if (part.kind === 'tec' || part.kind === 'combo') return '80';
  if (part.kind === 'switch') return '90';
  return basePhoto[part.article] ?? part.article;
}

// Speciale carbon previews use the GTB/GTS sleeve layout as a visual
// reference, with fasteners matching the selected metal finish.
type OutletFinish = 'black' | 'polished' | 'gold';
type Cover = 'matt' | 'gloss';
type Finish = { metal: OutletFinish; cover?: Cover };
export const tailpipeFinishes296: Record<string, Finish> = {
  '29628': { metal: 'polished' }, '29629': { metal: 'black' }, '29630': { metal: 'gold' },
  '29631': { metal: 'black', cover: 'gloss' }, '29632': { metal: 'gold', cover: 'gloss' },
  '29633': { metal: 'polished' }, '29634': { metal: 'black' }, '29635': { metal: 'gold' },
  '29636': { metal: 'black', cover: 'gloss' }, '29637': { metal: 'gold', cover: 'gloss' },
  '29638': { metal: 'polished' }, '29639': { metal: 'black' }, '29640': { metal: 'gold' },
  '29641': { metal: 'black', cover: 'gloss' }, '29642': { metal: 'gold', cover: 'gloss' },
  '29652': { metal: 'black' }, '29653': { metal: 'polished' }, '29657': { metal: 'gold' },
  '29650': { metal: 'black', cover: 'gloss' }, '29651': { metal: 'black', cover: 'matt' },
  '29655': { metal: 'gold', cover: 'gloss' }, '29656': { metal: 'gold', cover: 'matt' },
};

// SF90 finishes have full individual cutouts so the inner brackets stay intact.
export const tipPreviews: Record<string, Finish & { photo: string; illustration?: boolean }> = {
  '09050': { photo: '09050', metal: 'black', cover: 'gloss', illustration: true },
  '09051': { photo: '09051', metal: 'black', cover: 'matt', illustration: true },
  '09055': { photo: '09055', metal: 'gold', cover: 'gloss', illustration: true },
  '09056': { photo: '09056', metal: 'gold', cover: 'matt', illustration: true },
  '09052': { photo: '09052', metal: 'black', illustration: true },
  '09057': { photo: '09057', metal: 'gold', illustration: true },
  '44450': { photo: '44450', metal: 'black', cover: 'matt' },
  '44455': { photo: '44450', metal: 'black', cover: 'gloss' },
  '44457': { photo: '44457', metal: 'black', illustration: true },
  '84950': { photo: '84950', metal: 'polished' },
  '84951': { photo: '84951', metal: 'black' },
  '84952': { photo: '84951', metal: 'gold' },
  '84955': { photo: '84955', metal: 'black', cover: 'gloss' },
  '84956': { photo: '84955', metal: 'gold', cover: 'gloss' },
  '33333': { photo: '33333', metal: 'polished' },
  '33333+BL': { photo: '33333', metal: 'black' },
  '33370': { photo: '33370', metal: 'polished' },
  '33371': { photo: '33370', metal: 'black' },
  '33372': { photo: '33370', metal: 'gold' },
};

// Original NOVITEC photos, fitted to the stage by the visible part, not the
// supplier's whitespace. Where only one finish is photographed, share its shape.
const sharedLamborghini: Record<string, string> = {
  '22262': '22252', '22265': '22255', '22285': '22280',
  '22231': '22280', '22232': '22280', '22233': '22280', '22234': '22280',
  '33381': '33371', '33391': '33371', '33392': '33372', '33393': '33373',
  '44420': '44410', '44421': '44411',
  '55520': '55510', '55530': '55510', '55521': '55511', '55531': '55511',
  '55522': '55512', '55532': '55512', '55535': '55515', '55540': '55541', '55542': '55541',
};

export function lamborghiniPhoto(article: string) {
  const photo = sharedLamborghini[article] ?? article;
  const ext = ['44430', '44431', '44432', '44433', '44441'].includes(photo) ? '.png' : '.jpg';
  const path = '/images/partners/novitec-lamborghini-system/' + photo;
  return { photo, src: path + ext, mask: path + '.svg' };
}

// Reuse the same cutout only where NOVITEC shows the same part photo.
// The orderable SKU always comes from the selected vehicle's own listing.
const sharedMcLarenPhotos: Record<string, string> = {
  '60050': '57050', '60060': '57060', '90050': '57050', '90060': '57060',
  '72050': '57050', '72060': '57060', '75070': '72070', '76570': '72070',
  '76550': '75050', '76560': '75060', '76555': '75055', '76565': '75065',
  '88811': '75050', '88812': '75060',
  '20041': '20040', '20043': '20042',
};
const goldMcLarenPhotos: Record<string, string> = {
  '72055': '57050', '72065': '57060', '72075': '72020', '76575': '76520',
  '20030': '20010', '20035': '20015',
};

export function mcLarenSpofecPhoto({ article, kind, make }: McLarenSpofecPart) {
  if (kind === 'switch' || kind === 'tec') {
    return { src: '/images/partners/novitec-ferrari-system/' + (kind === 'switch' ? '90' : '80') + '.webp' };
  }
  const photo = make === 'rolls_royce' ? (kind === 'valved' ? 'rr-valved' : 'rr-fixed')
    : goldMcLarenPhotos[article] ?? sharedMcLarenPhotos[article] ?? article;
  const tone = goldMcLarenPhotos[article] ? 'gold' : article === '20041' || article === '20043' ? 'matte' : undefined;
  return { src: '/images/partners/novitec-mclaren-spofec-system/' + photo + '.webp', tone };
}
