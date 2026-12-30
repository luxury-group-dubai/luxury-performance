import type { Product } from './types';
import { novitecFitmentTitle } from './novitec-seo-titles';
import { usedPartCopy } from './used-parts';

type Listing = Pick<Product, 'handle' | 'title' | 'vendor' | 'tags' | 'variants' | 'seo'>;

const supplierNames = ['NOVITEC', 'CAPRISTO', 'TECHART', 'Gintani', 'FI Exhaust', 'Valvetronic Designs', 'ZACOE'];
const importedReference = / - ((?:[CFLMR]\d[ -][A-Z0-9]{3}[ -]\d{2}|\d{2}[A-Z]{2}\d{8}|(?:POR|RAM)\.[A-Z0-9]+\.).*)$/i;
const siteSuffix = /\s*\|\s*Luxury Performance$/i;
const priceFormat = new Intl.NumberFormat('en-AE', { maximumFractionDigits: 2 });

// Some distinct kits have identical Shopify names. Use only identifiers found on
// these products, without fetching the entire catalogue for each page request.
const distinguishingParts = new Set([
  '092.121.250.009', '092.121.252.009', '092.300.810.009G', '092.300.880.009G',
  '092.310.200.009', '092.310.210.009', 'LM-700F1-CBV', 'LM-700ST-CBV',
  'MB-G63-CBV', 'MB-G63U-CBVS2', 'MB-G63ue-CBE', 'MB-463A5ue-CBOE', 'MB-463A5Q-CBOE',
  'MB-G63Aue-CBOE', 'MB-463AQ-CBOE', 'MB-G63AFue-CBOE', 'MB-463AFQ-CBOE',
  'MB-465AFQ-CBOE', 'MB-465AFue-CBOE', 'MI-F66-LKP', 'MI-F66D-RD',
  'TO-SPRB58-CBE', 'TO-SPRB48-CBE', 'TO-SPRB58F-CBE', 'TO-SPRB48F-CBE',
  'MB-222A177-CBOE', 'MB-222A-CBOE', 'PH-GT2-FUV', 'PH-GT2-NCAT',
]);

function distinguishingReference(product: Listing, reference?: string) {
  if (reference && /^(?:F1 012 (?:11|70)\b|02MB08103001\b)/.test(reference)) return reference;
  return product.variants.nodes.flatMap(v => v.sku?.split(' + ') ?? [])
    .find(code => distinguishingParts.has(code));
}

// The product route has already excluded retired options and individual wheels.
// Do not use Shopify's catalogue minimum, which can still include those prices.
function offerPrice({ variants }: Listing) {
  if (variants.pageInfo.hasNextPage) return;
  const offered = variants.nodes.filter(v => v.availableForSale);
  const prices = offered.map(v => Number(v.price.amount));
  if (!prices.length || offered.some(v => v.price.currencyCode !== 'AED')
    || prices.some(amount => !Number.isFinite(amount) || amount <= 0)) return;
  const min = Math.min(...prices);
  return (min < Math.max(...prices) ? ' from AED ' : ' — AED ') + priceFormat.format(min);
}

function productName(product: Listing) {
  const used = usedPartCopy(product);
  if (used) return { name: 'Used ' + used.title.replace(/^Used\s+/i, ''), reference: used.reference, used: true };

  const supplier = supplierNames.find(name => name.toLowerCase() === product.vendor.trim().toLowerCase());
  const original = product.title.trim().replace(/\s+/g, ' ').replace(siteSuffix, '');
  const reference = original.match(importedReference)?.[1]?.replace(/\s*\/\s*/g, '/');
  let name = original.replace(importedReference, '');
  if (supplier) {
    const prefix = new RegExp('^(?:' + supplier + '\\b\\s*(?:[-–—]\\s*)?)+', 'i');
    let part = name.replace(prefix, '');
    if (supplier === 'Valvetronic Designs') part = part.replace(/^Valvetronic\s+/i, '');
    name = (supplier + ' ' + part).trim();
  }
  name = name.replace(/^FI Exhaust (.*?)Exhaust System\b/i, 'FI Exhaust $1System');
  return { name, reference, used: false };
}

function shortName(name: string) {
  return name
    .replace(/\bExhaust System RACE with Flap[ -]Regulation\b/i, 'RACE Valved Exhaust')
    .replace(/\bExhaust System RACE without Flap[ -]Regulation\b/i, 'RACE Non-Valved Exhaust')
    .replace(/\bExhaust System with Flap[ -]Regulation\b/i, 'Valved Exhaust')
    .replace(/\bExhaust System without Flap Regulation\b/i, 'Non-Valved Exhaust')
    .replace(/\bExhaust System with Electronic Valves\b/i, 'Electronic Valved Exhaust')
    .replace(/\bExhaust System with Vacuum-operated Valves\b/i, 'Vacuum-Valved Exhaust')
    .replace(/\bFlap Control Unit incl\. Wiring Harness w\. Remote Control\b/i, 'Flap Control Kit with Remote')
    .replace(/\b(Full|Valved|Sport|F1|Rear|Race) Exhaust System\b/i, '$1 Exhaust')
    .replace(/\bRear Muffler with Vacuum-operated Valves\b/i, 'Vacuum-Valved Rear Muffler');
}

function automaticDescription(product: Listing, name: string, reference: string | undefined, used: boolean) {
  const subject = name + (offerPrice(product) ?? '') + '.';
  const ref = reference && reference.length <= 32 ? ' Part ' + reference + '.' : '';
  const prompts = used
    ? ['Check condition, fitment and delivery from Dubai.', 'Check condition and fitment in Dubai.']
    : ['Confirm fitment and delivery from Dubai across the GCC.', 'Check fitment and UAE delivery.'];
  // Drop optional sentences before sacrificing a model, part number or price.
  for (const extra of [ref, '']) {
    for (const prompt of prompts) {
      const text = subject + extra + ' ' + prompt;
      if (text.length <= 160) return text;
    }
  }
  return subject + (subject.length + ref.length <= 160 ? ref : '');
}

export function productSeo(product: Listing) {
  const { name, reference, used } = productName(product);
  const customTitle = product.seo.title?.trim();
  const identifier = distinguishingReference(product, reference);
  const compact = shortName(name);
  const suffix = identifier || (compact.length <= 65 ? 'UAE' : '');
  const title = novitecFitmentTitle(product) ?? (customTitle
    ? customTitle.replace(siteSuffix, '') + ' | Luxury Performance'
    : compact + (suffix ? ' | ' + suffix : ''));
  const description = product.seo.description?.trim() || automaticDescription(product, name, identifier ?? reference, used);
  return { title, description };
}
