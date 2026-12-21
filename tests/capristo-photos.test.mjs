import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { capristoPartPhoto, productCardPhoto } from '../lib/shop/product-card-photo.ts';
import { variantGalleryUrls } from '../lib/shop/product-photos.ts';

const file = url => ({ image: { url } });

test('Ferrari diagrams and selected-part thumbnails use the matching SKU and local image', () => {
  const pairs = [
    ['f8-sport-catalysts', '02FE12303017', 'f8-catalysts'],
    ['f8-complete-exhaust', '02FE12303022', 'f8-complete'],
    ['roma-sport-cat-downpipes', '02FE13003003', 'roma-downpipes'],
    ['sf90-sport-cat-downpipes', '02FE12703009', 'sf90-downpipes'],
    ['812-opf-sport-cat-downpipes', '02FE03703013', 'v12-downpipes'],
    ['812-f12-sport-cat-downpipes', '02FE03703015', 'v12-downpipes'],
  ];
  for (const [slug, sku, name] of pairs) {
    const handle = 'capristo-ferrari-' + slug;
    const artwork = capristoPartPhoto(handle, sku);
    assert.equal(artwork, productCardPhoto({ handle }).url);
    assert.ok(artwork.endsWith('/' + name + '.webp'));
    assert.ok(existsSync(new URL('../public' + artwork, import.meta.url)));
  }
  const handle = 'capristo-ferrari-purosangue-valved-exhaust';
  assert.notEqual(capristoPartPhoto(handle, '02FE14403006'), capristoPartPhoto(handle, '02FE14403010'));
});

test('308 exhausts and Purosangue parts each have dedicated card art and the downpipe illustration yields to a photo', () => {
  const photo = handle => productCardPhoto({ handle: 'capristo-' + handle });
  const paths = [
    '02fe05803004', 'ferrari-308-328-mondial-exhaust', 'ferrari-308-328-us-valved-exhaust',
    '03fe144010006', '03fe144010001', '03fe144010002', '03fe144010005',
    'ferrari-purosangue-valved-exhaust', 'ferrari-purosangue-sport-cat-downpipes',
  ].map(handle => photo(handle).url);
  assert.equal(new Set(paths).size, 9);
  for (const path of paths) assert.ok(existsSync(new URL('../public' + path, import.meta.url)), path);
  const featuredImage = { url: 'shopify-original.webp' };
  assert.equal(productCardPhoto({ handle: 'capristo-ferrari-purosangue-sport-cat-downpipes', featuredImage }), featuredImage);
});

test('12Cilindri card art preserves the gallery and never substitutes an X-pipe for straight pipes', () => {
  const featuredImage = { url: 'shopify-original.webp' };
  const card = handle => productCardPhoto({ handle, featuredImage });
  const rear = card('capristo-02fe14903010');
  const mid = card('capristo-ferrari-12cilindri-midpipes');
  const cats = card('capristo-ferrari-12cilindri-sport-cat-downpipes');
  assert.deepEqual(mid, card('capristo-02fe14903004'));
  assert.deepEqual(cats, card('capristo-02fe14903007'));
  assert.deepEqual(cats, card('capristo-02fe14903001'));
  assert.equal(card('capristo-02fe14903005'), featuredImage);
  assert.equal(featuredImage.url, 'shopify-original.webp');
  const paths = new Set([rear.url, mid.url, cats.url]);
  assert.equal(paths.size, 3);
  for (const path of paths) assert.ok(existsSync(new URL('../public' + path, import.meta.url)), path);
});

test('296 cards share only matching parts across grouped and individual handles', () => {
  const featuredImage = { url: 'original-shopify-image.webp' };
  const card = handle => productCardPhoto({ handle: 'capristo-' + handle, featuredImage });
  const photos = [
    ['ferrari-296-complete-exhaust', '02fe13803027', '02fe13803026'],
    ['ferrari-296-sport-catalysts', '02fe13803023', '02fe13803002'],
    ['02fe13803012'], ['03fe13810003'], ['03fe13810007'], ['03fe13810006'],
    ['03fe13810001'], ['03fe13810008'], ['03fe13810010'],
  ];
  const paths = photos.map(([handle, ...variants]) => {
    const photo = card(handle);
    for (const variant of variants) assert.deepEqual(card(variant), photo);
    assert.ok(existsSync(new URL('../public' + photo.url, import.meta.url)), photo.url);
    return photo.url;
  });
  assert.equal(new Set(paths).size, photos.length);
  const replacement = productCardPhoto({ handle: 'capristo-02fe13803017', featuredImage: null });
  assert.match(replacement.url, /replacement-pipes\.webp$/);
  assert.ok(existsSync(new URL('../public' + replacement.url, import.meta.url)));
  assert.ok(!paths.includes(replacement.url));
  assert.equal(card('02fe13803017'), featuredImage);
  assert.equal(featuredImage.url, 'original-shopify-image.webp');
});

test('Existing configuration photos remain first when adding Shopify angles', () => {
  assert.deepEqual(variantGalleryUrls(['main.jpg'], [file('side.jpg'), file('rear.jpg')]),
    ['main.jpg', 'side.jpg', 'rear.jpg']);
});

test('An option without photos never borrows the previously selected gallery', () => {
  assert.deepEqual(variantGalleryUrls([], [file('x-pipe.jpg')]), ['x-pipe.jpg']);
  assert.deepEqual(variantGalleryUrls([]), []);
});

test('Duplicate Shopify references only produce one thumbnail', () => {
  assert.deepEqual(variantGalleryUrls(['pipe.jpg'], [file('pipe.jpg'), file('pipe.jpg')]), ['pipe.jpg']);
});

test('Missing files and incomplete configurations leave usable angles intact', () => {
  assert.deepEqual(variantGalleryUrls(undefined, [{}, { image: null }, file('bracket.jpg')]), ['bracket.jpg']);
  assert.deepEqual(variantGalleryUrls([null, '', 42]), []);
});
