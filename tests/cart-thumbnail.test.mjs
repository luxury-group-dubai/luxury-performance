import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cartThumbnailUrl } from '../lib/shop/cart-thumbnail.ts';

const gallery = { url: 'https://cdn.shopify.com/s/files/gallery.jpg', altText: null };
const variant = { url: 'https://cdn.shopify.com/s/files/variant.jpg', altText: null };
const item = (handle, featuredImage = gallery) => ({
  id: 'gid://shopify/ProductVariant/123', sku: null, selectedOptions: [],
  product: { handle, title: handle, featuredImage }, image: variant,
});

test('cart reuses existing catalogue thumbnails without changing the original photos', () => {
  for (const [handle, file] of [
    ['bmw-f90-m5-valved-exhaust', 'partners/valvetronic-studio/bmw-f90-m5-valved-exhaust'],
    ['novitec-nf10-wheel-set-purosangue', 'home/featured/novitec-nf10-angle'],
    ['gintani-huracan', 'partners/gintani/gintani-huracan-cutout'],
    ['mula-arts-koenigsegg-jesko-7287-1-8', 'collectibles/jesko-white'],
    ['ferrari-oem-exhaust-component-290883-used', 'in-stock/ferrari-290883'],
  ]) {
    const line = item(handle);
    const url = cartThumbnailUrl(line);
    assert.equal(url, '/images/' + file + '.webp');
    assert.ok(existsSync(new URL('../public' + url, import.meta.url)));
    assert.equal(line.image, variant);
    assert.equal(line.product.featuredImage, gallery);
  }
});

test('cart matches the selected CAPRISTO part and ZACOE programme', () => {
  const ferrari = item('capristo-ferrari-488-valved-exhaust');
  assert.match(cartThumbnailUrl({ ...ferrari, sku: '02FE08703020' }), /488-pista-rear\.webp$/);
  const wing = item('zacoe-lamborghini-temerario-carbon-fibre-rear-wing-set', null);
  const widebody = { ...wing, image: null, selectedOptions: [{ name: 'Programme', value: 'Widebody Kit' }] };
  assert.match(cartThumbnailUrl(widebody), /rear-wing-set-2\.webp$/);
  assert.equal(cartThumbnailUrl(wing), undefined);
});

test('unmapped products, installation and OEM wheel photos keep the original cart fallback', () => {
  assert.equal(cartThumbnailUrl(item('unmapped-product')), undefined);
  assert.equal(cartThumbnailUrl(item('catback-installation-service')), undefined);
  assert.equal(cartThumbnailUrl({ ...item('unmapped-product', null), image: null }), undefined);
  assert.equal(cartThumbnailUrl(item('amg-22-inch-wheels-black-silver-lip-set-of-4',
    { url: 'https://cdn.shopify.com/s/files/lxp06-002-001-dsc03294.jpg' })), undefined);
});
