import 'server-only';
import sanitizeHtml from 'sanitize-html';
import { contact } from '@/lib/content';
import { storefront } from './storefront';

export const policyDefinitions = [
  { slug: 'privacy', label: 'Privacy', title: 'Privacy Policy', description: 'How Luxury Performance handles personal information when you browse, enquire or place an order.' },
  { slug: 'terms', label: 'Terms of Sale', title: 'Terms of Sale', description: 'The conditions for using our website, purchasing parts and arranging installation.' },
  { slug: 'shipping', label: 'Shipping', title: 'Shipping Policy', description: 'Order processing, delivery and what to do if a shipment is delayed or damaged.' },
  { slug: 'returns', label: 'Returns', title: 'Returns & Refunds', description: 'How returns, refunds and cancellations work for stocked parts and special orders.' },
] as const;

export type PolicySlug = typeof policyDefinitions[number]['slug'];

const policyQuery = `query LxpStorePolicies {
  shop {
    privacy: privacyPolicy { body }
    terms: termsOfService { body }
    shipping: shippingPolicy { body }
    returns: refundPolicy { body }
  }
}`;

const shopifyPolicyPaths: Record<string, PolicySlug> = {
  '/policies/privacy-policy': 'privacy',
  '/policies/terms-of-service': 'terms',
  '/policies/shipping-policy': 'shipping',
  '/policies/refund-policy': 'returns',
};

function localPolicyLink(href: string) {
  try {
    const url = new URL(href, 'https://lxpforged.com');
    const storeHosts = ['lxpforged.com', 'www.lxpforged.com', 'luxuryperformance.com', 'www.luxuryperformance.com', process.env.SHOPIFY_STORE_DOMAIN || 'krtymq-v4.myshopify.com'];
    const slug = shopifyPolicyPaths[url.pathname.replace(/\/$/, '')];
    if (slug && storeHosts.includes(url.hostname)) return `/policies/${slug}${url.search}${url.hash}`;
  } catch { /* Let the sanitizer filter malformed links. */ }
  return href;
}

function formatPolicyBody(body: string) {
  const clean = sanitizeHtml(body, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'div', 'br', 'strong', 'em', 'a', 'ol', 'ul', 'li', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    allowedAttributes: { a: ['href'], ol: ['start'], th: ['scope', 'colspan', 'rowspan'], td: ['colspan', 'rowspan'] },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      b: 'strong', i: 'em', h1: 'h2',
      a: (tagName, attrs): sanitizeHtml.Tag => ({ tagName, attribs: attrs.href ? { href: localPolicyLink(attrs.href) } : {} }),
    },
    exclusiveFilter: frame => frame.tag === 'p' && !frame.text.trim(),
  }).trim();

  // The published Word documents use bold paragraphs for their section titles.
  // Keep the seller, dates, and complete statements in the body.
  const content = clean.replace(/^(\s*(?:<p>Last updated:[^<]*<\/p>\s*)?)<(p|h2)><strong>(?:Privacy Policy|Terms and Conditions|Shipping Policy|Refund &amp; Return Policy)<\/strong><\/\2>/i, '$1');
  const numberedSections = /<p><strong>\d+\.\s/.test(content);
  return content.replace(/<p><strong>([^<]+)<\/strong><\/p>/g, (paragraph, text: string) => {
    if (text.length > 80 || /[.:;!?]$/.test(text.trim()) || text === 'Luxury Performance Auto Spare Parts Trading LLC') return paragraph;
    const subheading = numberedSections ? !/^\d+\.\s/.test(text) : /^(B2[BC] Customers|Before Order|After Order|Special Order Products$)/.test(text);
    const tag = subheading ? 'h3' : 'h2';
    return `<${tag}>${text}</${tag}>`;
  }).trim();
}

// Index only top-level headings after the Shopify markup has been sanitized and normalized.
export function indexPolicySections(body: string) {
  const sections: { id: string; label: string }[] = [];
  const html = body.replace(/<h2>([\s\S]*?)<\/h2>/g, (heading, title: string) => {
    const label = title.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim().replace(/^\d+\.\s+/, '');
    if (!label) return heading;

    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const base = `policy-${slug || 'section'}`;
    let id = base;
    for (let n = 2; sections.some(section => section.id === id); n++) id = `${base}-${n}`;
    sections.push({ id, label });
    return `<h2 id="${id}">${title}</h2>`;
  });
  return { html, sections };
}

export async function getPolicyBody(slug: PolicySlug): Promise<string | null> {
  const { shop } = await storefront<{ shop: Record<PolicySlug, { body: string } | null> }>(policyQuery);
  const body = shop[slug]?.body;
  if (!body) return null;
  const content = formatPolicyBody(body);
  if (slug === 'terms') return content.replace('Luxury Performance Parts -', 'Luxury Performance -') || null;
  if (slug === 'shipping') {
    // The shared Shopify policy lists the LXP Forged inbox on its contact line.
    return content.replace(
      /<p>Email:\s*<a href="mailto:info@lxpforged\.com">.*?<\/a><\/p>/i,
      `<p>Email: <a href="mailto:${contact.email}"><strong>${contact.email}</strong></a><br />WhatsApp: <a href="${contact.whatsapp}"><strong>${contact.phone}</strong></a></p>`,
    ) || null;
  }
  return content || null;
}
