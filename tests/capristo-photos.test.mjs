import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { capristoPartPhoto, productCardPhoto } from '../lib/shop/product-card-photo.ts';
import { variantGalleryUrls } from '../lib/shop/product-photos.ts';

const file = url => ({ image: { url } });

test('Mercedes cards cover the empty galleries and distinguish centre pipes from rear mufflers', () => {
  const photo = part => productCardPhoto({ handle: 'capristo-' + part, featuredImage: null }).url;
  for (const [part, artwork] of [
    ['mercedes-amg-a45-and-cla45-sport-cat-downpipe', 'a45-cla45-sport-cat'],
    ['mercedes-amg-e63-212-sport-catalysts', 'e-cls-sport-cats'],
    ['02mb07503004', 'ml63-centre-pipes'],
    ['02mb02003007', 'c63-centre-pipes'],
    ['02mb02003006', 'c63-centre-pipes'],
    ['mercedes-amg-ml63-w164-rear-muffler', 'ml63-w164'],
    ['mercedes-amg-c63-204-rear-muffler-set', 'c63-w204'],
  ]) {
    const url = photo(part);
    assert.equal(url, '/images/partners/capristo-catalogue/mercedes-' + artwork + '.webp');
    assert.ok(existsSync(new URL('../public' + url, import.meta.url)));
  }
});

test('Aston Martin cards fill the two missing galleries and separate the V12 exhaust from its downpipes', () => {
  const cards = [
    ['02am05003004', 'vantage-100-cell'],
    ['02am05003022', 'vanquish-250-cell'],
    ['02am05003017', 'vantage-v12-electronic'],
    ['aston-martin-vantage-v12-sport-cat-downpipes', 'vantage-v12-sport-downpipes'],
    ['aston-martin-vantage-v8-downpipes', 'vantage-v8-downpipes'],
  ];
  for (const [part, artwork] of cards) {
    const photo = productCardPhoto({ handle: 'capristo-' + part, featuredImage: null });
    assert.equal(photo.url, '/images/partners/capristo-catalogue/aston-martin-' + artwork + '.webp');
    assert.ok(existsSync(new URL('../public' + photo.url, import.meta.url)));
  }
});

test('Maserati cards use distinct product artwork, including both MC20 catalyst options', () => {
  const parts = [
    '02ma12203001', '02ma09203011', '02ma09303001', '02ma09203015', '02ma07003003', '02ma07103003',
    'maserati-ghibli-and-quattroporte-sport-catalysts', 'maserati-4200-centre-muffler-replacement',
    'maserati-granturismo-s-rear-muffler', 'maserati-quattroporte-m139-rear-muffler', 'maserati-mc20-valved-exhaust',
  ];
  const featuredImage = { url: 'original-gallery-photo.webp' };
  const urls = parts.map(part => productCardPhoto({ handle: 'capristo-' + part, featuredImage }).url);
  assert.equal(new Set(urls).size, parts.length);
  for (const url of urls) assert.ok(existsSync(new URL('../public' + url, import.meta.url)), url);
  assert.match(capristoPartPhoto('capristo-02ma09203011', '02MA09203011'), /mc20-opf-200-cell/);
  assert.match(capristoPartPhoto('capristo-02ma09203015', '02MA09203015'), /mc20-250-cell/);
});

test('the nine universal accessories have distinct card photos and the actuator yields to its own gallery', () => {
  const parts = [
    '04az00703003', '04az00703002', '04az00703009', '04az00703011', 'exhaust-valves',
    '04az00703021', '04az00703020', '04az00703001', '02az00103001',
  ];
  const urls = parts.map(part => productCardPhoto({ handle: 'capristo-' + part, featuredImage: null }).url);
  assert.equal(new Set(urls).size, parts.length);
  for (const url of urls) assert.ok(existsSync(new URL('../public' + url, import.meta.url)), url);
  const featuredImage = { url: 'actuator.webp' };
  assert.equal(productCardPhoto({ handle: 'capristo-02az00103001', featuredImage }), featuredImage);
});

test('Porsche 718 and Macan cards have distinct supplier artwork without a Shopify gallery', () => {
  const parts = [
    '02po01003021',
    'porsche-718-sport-cat-manifolds',
    'porsche-718-opf-sport-catalysts',
    '02po06603001',
    'porsche-macan-s-facelift-downpipe',
  ];
  const urls = parts.map(part => productCardPhoto({ handle: 'capristo-' + part, featuredImage: null }).url);
  assert.equal(new Set(urls).size, parts.length);
  for (const url of urls) assert.ok(existsSync(new URL('../public' + url, import.meta.url)), url);
});

test('Porsche cards distinguish complete exhausts from rear mufflers and straight from twin tips', () => {
  for (const [a, b] of [
    ['02po08603017', '02po08603018'],
    ['porsche-911-992-gt3-complete-exhaust', 'porsche-911-992-gt3-rear-muffler'],
    ['porsche-911-992-1-valved-exhaust', 'porsche-911-992-1-rear-muffler'],
    ['02po01003007', '02po08603010'],
  ]) {
    const url = part => productCardPhoto({ handle: 'capristo-' + part }).url;
    assert.notEqual(url(a), url(b));
  }
});

test('Lamborghini cards distinguish model-specific tailpipes and the three Temerario components', () => {
  const featuredImage = { url: 'shared-supplier-photo.webp' };
  for (const handles of [
    ['02la01303018', '02la06903009', '02la11203020', 'lamborghini-huracan-tailpipes'],
    ['02la14303011', '02la14303007', 'lamborghini-temerario-sport-catalysts'],
  ]) {
    const urls = handles.map(part => productCardPhoto({ handle: 'capristo-' + part, featuredImage }).url);
    assert.equal(new Set(urls).size, handles.length);
    for (const url of urls) assert.ok(existsSync(new URL('../public' + url, import.meta.url)), url);
  }
});

test('Audi S5 downpipe illustration yields to a dedicated Shopify photo', () => {
  const handle = 'capristo-02au03103032';
  const fallback = productCardPhoto({ handle, featuredImage: null });
  assert.match(fallback.altText, /Representative/);
  assert.ok(existsSync(new URL('../public' + fallback.url, import.meta.url)));
  assert.notEqual(fallback.url, productCardPhoto({ handle: 'capristo-02au01903039' }).url);
  const featuredImage = { url: 'shopify-s5.webp' };
  assert.equal(productCardPhoto({ handle, featuredImage }), featuredImage);
});

test('Audi exhaust cards distinguish generations, pipe positions and catalyst types', () => {
  for (const pair of [
    ['audi-r8-type-42-valved-exhaust', 'audi-r8-type-4s-valved-exhaust'],
    ['02au03103007', '02au03103009'],
    ['02au11903007', '02au11903015'],
  ]) {
    const urls = pair.map(part => productCardPhoto({ handle: 'capristo-' + part }).url);
    assert.notEqual(urls[0], urls[1]);
    for (const url of urls) assert.ok(existsSync(new URL('../public' + url, import.meta.url)), url);
  }
});

test('BMW pipe thumbnails stay separate from exhaust systems and the M8 fallback yields to Shopify', () => {
  const featuredImage = { url: 'shopify-original.webp' };
  for (const [pipes, system] of [
    ['02bm11603002', '02bm11603001'],
    ['02bm07403014', 'bmw-m3-and-m4-g8x-valved-exhaust'],
    ['bmw-m8-sport-cat-downpipes', 'bmw-m8-f93-valved-exhaust'],
  ]) {
    const pipePhoto = productCardPhoto({ handle: 'capristo-' + pipes, featuredImage: null });
    const systemPhoto = productCardPhoto({ handle: 'capristo-' + system, featuredImage });
    assert.notEqual(pipePhoto.url, systemPhoto.url);
    for (const { url } of [pipePhoto, systemPhoto]) {
      assert.ok(existsSync(new URL('../public' + url, import.meta.url)), url);
    }
  }
  const handle = 'capristo-bmw-m8-sport-cat-downpipes';
  assert.match(productCardPhoto({ handle }).altText, /Representative/);
  assert.equal(productCardPhoto({ handle, featuredImage }), featuredImage);
});

test('Bentayga secondary pipes use their own illustration until a dedicated photo is available', () => {
  const handle = 'capristo-02be09803006';
  const fallback = productCardPhoto({ handle, featuredImage: null });
  assert.match(fallback.altText, /Illustration/);
  assert.notEqual(fallback.url, productCardPhoto({ handle: 'capristo-02be09803001' }).url);
  assert.ok(existsSync(new URL('../public' + fallback.url, import.meta.url)));
  const featuredImage = { url: 'shopify-pipes.webp' };
  assert.equal(productCardPhoto({ handle, featuredImage }), featuredImage);
});

test('488, 458 and F430 variant cards follow the filtered SKU and leave the gallery alone', () => {
  const featuredImage = { url: 'original-shopify-photo.jpg' };
  for (const [group, sku, name] of [
    ['488-valved-exhaust', '02FE08703020', '488-pista-rear'],
    ['458-valved-exhaust', '02FE00403001', '458-speciale-rear'],
    ['458-carbon-engine-lock-cover', '03FE00410003LG / 03FE00410003LM', '458-spider-lock'],
    ['f430-exhaust-manifolds', '02FE02303013', '430-scuderia-manifolds'],
    ['f430-and-430-scuderia-sport-catalysts', '02FE02303014 / 02FE02303010 …', '430-scuderia-cats'],
  ]) {
    const product = { handle: 'capristo-ferrari-' + group, featuredImage };
    const filtered = productCardPhoto({ ...product, reference: sku, stockedVariantId: '5' });
    assert.ok(filtered.url.endsWith('/' + name + '.webp'));
    assert.notEqual(filtered.url, productCardPhoto(product).url);
    assert.ok(existsSync(new URL('../public' + filtered.url, import.meta.url)));
  }
  assert.equal(featuredImage.url, 'original-shopify-photo.jpg');
});

test('Ferrari diagrams and selected-part thumbnails use the matching SKU and local image', () => {
  const pairs = [
    ['488-sport-catalysts', '02FE08703028', '488-cats'],
    ['488-sport-catalysts', '02FE08703027', '488-cats'],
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

test('12Cilindri downpipe mask renders both pipes with clear space between them', async () => {
  const pixels = await sharp('public/images/partners/capristo-12cilindri/sport-cats-mask.svg')
    .resize(960, 960).extractChannel('alpha').raw().toBuffer();
  const alpha = x => pixels[224 * 960 + x];
  assert.deepEqual([alpha(295), alpha(480), alpha(660)], [255, 0, 255]);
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
