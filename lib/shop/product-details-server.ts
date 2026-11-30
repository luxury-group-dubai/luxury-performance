import 'server-only';
import { cache } from 'react';
import { shopifyAdmin } from './admin';
import { formatDescription } from './description';
import type { ProductDetailsContent, ProductDetailsPanel } from './types';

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

function panel(field: { value: string } | null): ProductDetailsPanel | undefined {
  const nodes = richNodes(field);
  if (!nodes.length) return;
  const split = nodes.findIndex(node => node.type === 'heading' && node.level === 3);
  const primary = split > 0 ? nodes.slice(0, split) : nodes;
  const secondary = split > 0 ? nodes.slice(split) : [];
  const primaryHtml = formatDescription(renderNodes(primary), false);
  return primaryHtml.replace(/<[^>]*>/g, '').trim()
    ? { primaryHtml, secondaryHtml: formatDescription(renderNodes(secondary), false) }
    : undefined;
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

export const getProductDetailsContent = cache(async (id: string): Promise<ProductDetailsContent | undefined> => {
  try {
    const cacheOptions = process.env.NODE_ENV === 'development'
      ? { cache: 'no-store' as const }
      : { next: { revalidate: 300 } };
    const { product } = await shopifyAdmin<{ product: ProductFields | null }>(DETAILS_QUERY, { id }, cacheOptions);
    if (!product) return;
    const description = panel(product.description);
    if (!description) return;
    return {
      description,
      fitment: panel(product.fitment),
      included: panel(product.included),
      installation: panel(product.installation),
      faq: faqEntries(product.faq),
      fitmentNote: product.fitmentNote?.value.trim() || undefined,
    };
  } catch {
    // The existing Shopify description remains available if custom data cannot load.
    return undefined;
  }
});
