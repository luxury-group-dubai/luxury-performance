// Keep the selected exhaust detail inside the portrait frame, including on hover.
function detail(file: string, focus = 50, scale = 1, vertical = 0) {
  const position = focus + '% ' + vertical + '%';
  return {
    image: '/images/home/' + file + '.webp',
    framing: { objectPosition: position, transformOrigin: position, scale },
  };
}

// Catalogue photography, ordered by the matching brand's vehicle picker.
// Each group starts with the cover, followed by preview photos for the same make.
export const brandGalleries = {
  'techart': {
    // TECHART 992.2 GTstreet 25 Years, Aventurine Green — https://www.picdrop.com/techart/osZ461qFqt
    911: ['/images/home/techart/911-gtstreet-front.jpg', '/images/home/techart/911-gtstreet-hood.jpg', '/images/home/techart/911-gtstreet-studio.jpg', '/images/home/techart/911-gtstreet-rear.jpg'],
    // TECHART MAGNUM E3.2 Coupé, black/olive — https://www.picdrop.com/techart/aKR1QZUdom
    cayenne: ['/images/home/techart/cayenne-detail.jpg', '/images/home/techart/cayenne-wheel.jpg', '/images/home/techart/cayenne-alpine.jpg', '/images/home/techart/cayenne-carbon-hood.jpg'],
  },
  'capristo': {
    // Restored portrait previews for low-resolution catalogue photos. Originals remain on the product pages.
    ferrari: ['02fe03703001-1-62d80b.webp?v=1794468326', '02fe03703001-2-4dc55a.webp?v=1794468326', '02fe03703001-3-95d916.webp?v=1794468326', '02fe14903010-1-6d4c51.webp?v=1794468079'],
    lamborghini: ['02la01303005-1-f17d9d.webp?v=1794468003', '02la01303005-2-b7c4ff.webp?v=1794468003', '02la01303005-3-46ed70.webp?v=1794468003', '02la14803002-1-c8813f.webp?v=1794468286'],
    porsche: [detail('capristo/porsche-1', 36, 1.32, 72), detail('capristo/porsche-2', 52, 1.5, 64), '02po04703006-1-64e691.webp?v=1794468004'],
    mclaren: ['02ml11003020-3-8959b9.webp?v=1794468276', '02ml11003020-1-0ee758.webp?v=1794468276', '02ml11003020-2-4234c0.webp?v=1794468276'],
    aston_martin: ['02am05003017-1-2f79ae.webp?v=1794468052', '02am05003017-2-869da3.webp?v=1794468052', '02am05003017-3-2c0d6e.webp?v=1794468052'],
    bmw: ['02bm07403025-1-a14c79.webp?v=1794468037', '02bm07403025-2-386cf2.webp?v=1794468037', '02bm07403026-1-b170fe.webp?v=1794468038'],
    mercedes: ['02mb08503089-2-9fa4f6.webp?v=1794468001', '02mb08503089-1-ae66aa.webp?v=1794468001'],
    audi: ['02au00803016-3-ae961f.webp?v=1794468270', '02au00803016-2-c7b329.webp?v=1794468270', '02au00803016-1-402088.webp?v=1794468270', '02au00803012-2-6cd1fe.webp?v=1794468271'],
    alfa_romeo: ['10ar04010003-1-2cbf29.webp?v=1794468171', '10ar04010003-2-b36cc1.webp?v=1794468171', '10ar04010003-3-297a20.webp?v=1794468171'],
    alpina: ['02bm05503001-2-965ed4.webp?v=1794468140', '02bm05503001-1-ff414b.webp?v=1794468140', '02bm05503001-3-7fb86e.webp?v=1794468140'],
    bentley: ['02be04103015-4-3985f9.webp?v=1794468056', '02be04103015-1-a970a9.webp?v=1794468056', '02be04103015-2-29c0a3.webp?v=1794468056', '02be04103015-3-851fe2.webp?v=1794468056'],
    chevrolet: ['02ch09003009-3-e690e6.webp?v=1794468116', '02ch09003009-1-1d898e.webp?v=1794468116', '02ch09003009-2-abdfec.webp?v=1794468116'],
    dodge: ['02do10503003-1-faf050.webp?v=1794468118', '02do10503003-2-66a438.webp?v=1794468118', '02do10503003-3-5b9f5b.webp?v=1794468118'],
    jaguar: ['02ja02803024-2-d0328f.webp?v=1794468016', '02ja02803024-1-7f3386.webp?v=1794468016', '02ja02803024-3-cf2353.webp?v=1794468016'],
    lotus: ['02lo12103001-1-5b8b0e.webp?v=1794468340', '02lo12103001-2-ed3ca8.webp?v=1794468340'],
    maserati: ['02ma09203014-1-480036.webp?v=1794468390', '02ma09203014-2-398e1f.webp?v=1794468390', '02ma09203014-3-666fd6.webp?v=1794468390'],
    nissan: ['02ni13603001-1-690ecc.webp?v=1794468147', '02ni13603001-2-27d909.webp?v=1794468147', '02ni13603001-3-5785b8.webp?v=1794468147'],
    range_rover: ['02lr08803002-1-203089.webp?v=1794468291'],
    rolls_royce: ['02rr12903004-2-aa4ebe.webp?v=1794468073', detail('capristo/rolls-royce-2', 50, 1.45, 54)],
    toyota: [detail('capristo/toyota-1', 50, 1.3, 76), detail('capristo/toyota-2', 58, 1.32, 48)],
  },
  'fi-exhaust': {
    ferrari: [detail('fi-details/ferrari-2', 53), detail('fi-details/ferrari-1', 56), detail('fi-details/ferrari-3')],
    lamborghini: [detail('fi-details/lamborghini-1', 64), detail('fi-details/lamborghini-2'), detail('fi-details/lamborghini-3', 50, 1.12)],
    porsche: [detail('fi-details/porsche-1', 37, 1.12), detail('fi-details/porsche-2', 74, 1.12)],
    mclaren: [detail('fi-details/mclaren-1', 42, 1.12), detail('fi-details/mclaren-2', 25, 1.12)],
    aston_martin: [detail('fi-details/aston-martin-1', 37, 1.12), detail('fi-details/aston-martin-2', 50, 1.12), detail('fi-details/aston-martin-3', 50, 1.12)],
    bmw: [detail('fi-details/bmw-1'), detail('fi-details/bmw-2')],
    mercedes: [detail('fi-details/mercedes-1', 72), detail('fi-details/mercedes-2', 84)],
    audi: [detail('fi-details/audi-1'), detail('fi-details/audi-2')],
    bentley: [detail('fi-details/bentley-1', 62, 1.12), detail('fi-details/bentley-2'), detail('fi-details/bentley-3')],
    ford: [detail('fi-details/ford-1', 45), detail('fi-details/ford-2', 60, 1.12), detail('fi-details/ford-3', 50, 1.12)],
    honda: [detail('fi-details/honda-1', 68, 1.12), detail('fi-details/honda-2', 50, 1.12)],
    land_rover: [detail('fi-details/land-rover-1', 60, 1.12), detail('fi-details/land-rover-2', 12, 1.12), detail('fi-details/land-rover-3', 50, 1.12)],
    lotus: [detail('fi-details/lotus-1', 50, 1.12), detail('fi-details/lotus-2', 34, 1.12)],
    // MC20 installation, https://youtu.be/-f8mKDGkelg?t=14
    maserati: [detail('fi-details/maserati-mc20-1'), detail('fi-details/maserati-mc20-2')],
    mini: [detail('fi-details/mini-1', 49), detail('fi-details/mini-2', 58)],
    nissan: [detail('fi-details/nissan-1'), detail('fi-details/nissan-2', 57, 1.12)],
    range_rover: [detail('fi-details/range-rover-1', 73), detail('fi-details/range-rover-2')],
    // FI TO-GR86-CBE, shared by the BRZ ZD8 and GR86 ZN8. FI gallery PD1654843958897.
    subaru: [detail('fi-details/subaru-brz-1', 80, 1.43, 67), detail('fi-details/subaru-brz-2', 87, 1.245, 55)],
    toyota: [detail('fi-details/toyota-1'), detail('fi-details/toyota-2', 50, 1.12), detail('fi-details/toyota-3', 70, 1.12)],
    volkswagen: [detail('fi-details/volkswagen-1', 50, 1.12), detail('fi-details/volkswagen-2', 41, 1.12)],
  },
  'gintani': {
    ferrari: ['1.png?v=1794662669', '2.png?v=1794662671', 'IMG_2546.png?v=1794662668'],
    lamborghini: ['SVJValveless.png?v=1794662667', 'IMG_8748_f89ba4f6-71b2-4aac-9b71-00505348bad1.png?v=1794662666', '/images/partners/gintani/gintani-huracan-cutout.webp'],
    porsche: ['/images/partners/gintani/gintani-porsche-992-gt3-gt3rs-cutout.webp', 'IMG_0891.png?v=1794662669'],
    mclaren: ['IMG_4553_5cea793d-cdc0-4724-a8d5-21c69b117779.png?v=1794662669', 'IMG_4554.png?v=1794662670', 'IMG_4556_70a87c32-f45d-4a4c-8d09-f565468c2f4d.png?v=1794662669'],
  },
} as const;
