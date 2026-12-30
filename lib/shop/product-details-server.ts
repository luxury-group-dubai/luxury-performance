import 'server-only';
import { cache } from 'react';
import { shopifyAdmin } from './admin';
import { formatDescription } from './description';
import { variantGalleryUrls, type GalleryReference } from './product-photos';
import type { ProductDetailsContent, ProductDetailsPanel, Variant, VariantConfiguration } from './types';

const DETAILS_QUERY = `query ProductDetailsContent($id: ID!) {
  product(id: $id) {
    description: metafield(namespace: "lxp_details", key: "description") { value }
    fitment: metafield(namespace: "lxp_details", key: "fitment") { value }
    included: metafield(namespace: "lxp_details", key: "included") { value }
    installation: metafield(namespace: "lxp_details", key: "installation") { value }
    faq: metafield(namespace: "lxp_details", key: "faq") { value }
    fitmentNote: metafield(namespace: "lxp_details", key: "fitment_note") { value }
  }
}`;

type RichNode = {
  type: string;
  children?: RichNode[];
  value?: string;
  level?: number;
  bold?: boolean;
  italic?: boolean;
  listType?: string;
  url?: string;
};
type ProductFields = Record<'description' | 'fitment' | 'included' | 'installation' | 'faq' | 'fitmentNote', { value: string } | null>;

function richNodes(field: { value: string } | null): RichNode[] {
  if (!field?.value) return [];
  try {
    const root = JSON.parse(field.value) as RichNode | null;
    return root?.type === 'root' && Array.isArray(root.children) ? root.children : [];
  } catch {
    return [];
  }
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function renderNodes(nodes: RichNode[]): string {
  return nodes.map(node => {
    const children = Array.isArray(node.children) ? renderNodes(node.children) : '';
    switch (node.type) {
      case 'text': {
        const text = escapeHtml(node.value ?? '');
        const emphasis = node.italic ? `<em>${text}</em>` : text;
        return node.bold ? `<strong>${emphasis}</strong>` : emphasis;
      }
      case 'heading': {
        const level = node.level === 3 ? 'h4' : 'h3';
        return `<${level}>${children}</${level}>`;
      }
      case 'paragraph':
        return `<p>${children}</p>`;
      case 'link':
        return `<a href="${escapeHtml(node.url ?? '')}">${children}</a>`;
      case 'list': {
        const tag = node.listType === 'ordered' ? 'ol' : 'ul';
        return `<${tag}>${children}</${tag}>`;
      }
      case 'list-item':
        return `<li>${children}</li>`;
      default:
        return children;
    }
  }).join('');
}

type PanelHeading = { title: string; aliases: RegExp };

function panel(field: { value: string } | null, heading?: PanelHeading): ProductDetailsPanel | undefined {
  const nodes = richNodes(field);
  if (!nodes.length) return;
  const split = nodes.findIndex((node, index) => (!heading || index > 0) && node.type === 'heading' && node.level === 3);
  const primary = split > 0 ? nodes.slice(0, split) : nodes;
  const secondary = split > 0 ? nodes.slice(split) : [];
  const [first, ...rest] = primary;
  let primaryNodes = primary;
  if (heading && first.type === 'heading') {
    const existing = first.children?.map(child => child.value ?? '').join('').trim() ?? '';
    primaryNodes = heading.aliases.test(existing) ? rest : [{ ...first, level: 3 }, ...rest];
  }
  const primaryHtml = formatDescription(renderNodes(primaryNodes), false);
  const secondaryHtml = formatDescription(renderNodes(secondary), false);
  if (!(primaryHtml + secondaryHtml).replace(/<[^>]*>/g, '').trim()) return;
  return {
    primaryHtml: heading ? `<h3>${escapeHtml(heading.title)}</h3>${primaryHtml}` : primaryHtml,
    secondaryHtml,
  };
}

function faqEntries(field: { value: string } | null) {
  const entries: { question: string; answer: RichNode[] }[] = [];
  for (const node of richNodes(field)) {
    if (node.type === 'heading') {
      const question = node.children?.map(child => child.value ?? '').join('').trim();
      if (question) entries.push({ question, answer: [] });
    } else {
      entries.at(-1)?.answer.push(node);
    }
  }
  return entries.map(({ question, answer }) => ({
    question,
    answerHtml: formatDescription(renderNodes(answer), false),
  })).filter(entry => entry.answerHtml);
}

export function scopeCompetizioneSpacers(content: ProductDetailsContent): ProductDetailsContent {
  return {
    ...content,
    fitmentNote: 'Check axle clearance before choosing between 10 mm and 15 mm spacers.',
    description: {
      ...content.description,
      secondaryHtml: content.description.secondaryHtml.replace(/<li>.*?<\/li>/g, row =>
        /20 mm per side/i.test(row.replace(/<[^>]+>/g, '')) ? '' : row),
    },
    included: {
      primaryHtml: '<h3>What’s included</h3><p>Two spacers with mounting material and chromed bolts.</p>',
      secondaryHtml: '<h4>Part numbers for this version</h4><ul><li>10 mm — F5 812 10</li><li>15 mm — F5 812 11</li></ul>',
    },
  };
}

export function scopeHuracanProductDetails(content: ProductDetailsContent, vehicle: { key: string; name: string }, variants: Variant[]): ProductDetailsContent {
  const isRwd = vehicle.key.startsWith('rwd');
  const isSpyder = vehicle.key.endsWith('spyder');
  const otherVehicleNote = /(?:^|[ (])(?:not for RWD|except RWD)\b/i;
  const requiresRwd = /\b(?:only for RWD|RWD only)\b/i;
  const coupeOnly = /\b(?:not (?:for )?(?:the )?Spyder|coup[eé] only)\b/i;
  const matchesVehicle = (html: string) => html.replace(/<li>.*?<\/li>/g, line => {
    const text = line.replace(/<[^>]+>/g, ' ');
    return (isRwd ? otherVehicleNote.test(text) : requiresRwd.test(text)) || (isSpyder && coupeOnly.test(text)) ? '' : line;
  });
  const configurationRows = variants.map(variant =>
    `<li><strong>${escapeHtml(variant.sku || '')}</strong> · ${escapeHtml(variant.title)}</li>`,
  ).join('');
  return {
    ...content,
    fitmentNote: undefined,
    description: {
      primaryHtml: matchesVehicle(content.description.primaryHtml),
      secondaryHtml: matchesVehicle(content.description.secondaryHtml),
    },
    fitment: {
      primaryHtml: matchesVehicle(content.fitment?.primaryHtml || '<h3>Vehicle fitment</h3>')
        .replace(/<h3>Vehicle fitment<\/h3>(?:<p>.*?<\/p>)?/, `<h3>Vehicle fitment</h3><p>Lamborghini ${escapeHtml(vehicle.name)}</p>`),
      secondaryHtml: matchesVehicle(content.fitment?.secondaryHtml || ''),
    },
    included: {
      primaryHtml: content.included?.primaryHtml || '<h3>What’s included</h3><p>The part specified by the selected NOVITEC article number.</p>',
      secondaryHtml: `<h4>Part numbers for this version</h4><ul>${configurationRows}</ul>`,
    },
  };
}

function detailsFromFields(product: ProductFields): ProductDetailsContent | undefined {
  const description = panel(product.description, { title: 'Overview', aliases: /^(overview|description|product overview|product description)$/i });
  if (!description) return;
  return {
    description,
    fitment: panel(product.fitment, { title: 'Vehicle fitment', aliases: /^(vehicle )?(fitment|compatibility)$/i }),
    included: panel(product.included),
    installation: panel(product.installation, { title: 'Installation', aliases: /^(installation|fitting)$/i }),
    faq: faqEntries(product.faq),
    fitmentNote: product.fitmentNote?.value.trim() || undefined,
  };
}

export const getProductDetailsContent = cache(async (id: string): Promise<ProductDetailsContent | undefined> => {
  try {
    const cacheOptions = process.env.NODE_ENV === 'development'
      ? { cache: 'no-store' as const }
      : { next: { revalidate: 300 } };
    const { product } = await shopifyAdmin<{ product: ProductFields | null }>(DETAILS_QUERY, { id }, cacheOptions);
    if (!product) return;
    return detailsFromFields(product);
  } catch {
    // The existing Shopify description remains available if custom data cannot load.
    return undefined;
  }
});

const VARIANT_CONFIGURATION_QUERY = `query VariantConfigurations($ids: [ID!]!) {
  nodes(ids: $ids) {
    ... on ProductVariant {
      id
      configuration: metafield(namespace: "lxp_details", key: "configuration") { value }
      gallery: metafield(namespace: "lxp_details", key: "additional_photos") {
        references(first: 5) { nodes { ... on MediaImage { image { url } } } }
      }
    }
  }
}`;

export const getVariantConfigurations = cache(async (ids: string[]): Promise<Record<string, VariantConfiguration>> => {
  try {
    const { nodes } = await shopifyAdmin<{ nodes: ({
      id: string;
      configuration: { value: string } | null;
      gallery: { references: { nodes: GalleryReference[] } | null } | null;
    } | null)[] }>(
      VARIANT_CONFIGURATION_QUERY, { ids },
      process.env.NODE_ENV === 'development' ? { cache: 'no-store' } : { next: { revalidate: 300 } },
    );
    return Object.fromEntries(nodes.flatMap(node => {
      if (!node?.configuration) return [];
      try {
        const data = JSON.parse(node.configuration.value) as {
          sections?: Partial<Record<keyof ProductFields, string>>;
          fitment?: unknown[];
          photos?: unknown[];
          motorsport?: boolean;
        };
        const field = (key: keyof ProductFields) => {
          const value = data.sections?.[key];
          return typeof value === 'string' ? { value } : null;
        };
        const details = detailsFromFields({
          description: field('description'), fitment: field('fitment'), included: field('included'),
          installation: field('installation'), faq: field('faq'), fitmentNote: field('fitmentNote'),
        });
        const fitment = Array.isArray(data.fitment) ? data.fitment.filter((value): value is string => typeof value === 'string') : [];
        const photos = variantGalleryUrls(data.photos, node.gallery?.references?.nodes);
        return details ? [[node.id, { fitment, photos, motorsport: data.motorsport === true, details }]] : [];
      } catch {
        return [];
      }
    }));
  } catch {
    return {};
  }
});
