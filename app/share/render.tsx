import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp, { type OverlayOptions } from 'sharp';
import { contact } from '@/lib/content';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { newspapers } from './newspaper';
import { crests, logos, type ShareCard } from './cards';

const width = 1200;
const height = 630;
const centre = width / 2;
const asset = (path: string) => join(/* turbopackIgnore: true */ process.cwd(), 'public', path);
const svg = (content: string) => Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`);

function studio(floor: number) {
  return svg(`<defs>
    <linearGradient id="studio" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#08090c"/><stop offset="${(floor-100)/height}" stop-color="#24272b"/>
      <stop offset="${(floor-18)/height}" stop-color="#3b3e43"/><stop offset="${(floor+60)/height}" stop-color="#111215"/>
      <stop offset="1" stop-color="#07080a"/>
    </linearGradient>
    <radialGradient id="light">
      <stop stop-color="#fff" stop-opacity=".44"/><stop offset="1" stop-color="#dee2e6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#studio)"/>
  <ellipse cx="600" cy="${floor-90}" rx="560" ry="214" fill="url(#light)"/>`);
}

async function wings(lift: number, size = 740, fadeAt?: number, slope = 0) {
  const h = Math.round(size * 364 / 934);
  const mark = sharp(asset('brand/lxp-winged-white.svg')).resize(size,h)
    .extract({ left: 0, top: lift, width: size, height: h - lift })
    .linear([1,1,1,0.25], [0,0,0,0]);
  if (fadeAt) {
    const fade = Buffer.from(`<svg width="${size}" height="${h-lift}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="${size/2 - slope*44}" y1="${fadeAt-44}" x2="${size/2}" y2="${fadeAt}">
        <stop stop-opacity="1"/><stop offset="1" stop-opacity="0"/></linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#fade)"/></svg>`);
    mark.composite([{ input: fade, blend: 'dest-in' }]);
  }
  return { input: await mark.png().toBuffer(), left: centre - size/2, top: 0 };
}

// The gallery photos are framed for the central 630px square. Fade the outer
// edges into the wide canvas without stretching the car.
async function modelPhoto(photo: NonNullable<ShareCard['photo']>, allowBleed: boolean) {
  const { left, top, width: w, roof } = photo;
  const source = sharp(asset(photo.image));
  const meta = await source.metadata();
  const h = Math.round(w * meta.height / meta.width);
  // Allow a small amount of the background to fill the outside margins.
  // Fade out before the reflected edge could include any part of the car.
  const background = await source.resize(w).extract({
    left: Math.max(0, -left), top: Math.max(0, -top),
    width: Math.min(width, left + w) - Math.max(0, left),
    height: Math.min(height, top + h) - Math.max(0, top),
  }).extend({
    left: Math.max(left, 0), right: Math.max(0, width - left - w),
    top: Math.max(top, 0), bottom: Math.max(0, height - top - h), extendWith: 'mirror',
  }).png().toBuffer();
  const bleed = allowBleed && w >= 900 ? 88 : 0;
  const dark = '#060709';
  const shade = svg(`<defs>
    <linearGradient id="edges" gradientUnits="userSpaceOnUse" x1="${left - bleed}" x2="${left + w + bleed}">
      <stop stop-color="${dark}"/><stop offset=".17" stop-color="${dark}" stop-opacity="0"/>
      <stop offset=".83" stop-color="${dark}" stop-opacity="0"/><stop offset="1" stop-color="${dark}"/>
    </linearGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="${Math.max(0,top)/height}" stop-color="${dark}"/>
      <stop offset=".24" stop-color="${dark}" stop-opacity=".78"/>
      <stop offset=".41" stop-color="${dark}" stop-opacity="0"/>
      <stop offset=".58" stop-color="${dark}" stop-opacity="0"/>
      <stop offset=".77" stop-color="${dark}" stop-opacity=".96"/>
      <stop offset=".83" stop-color="${dark}"/>
    </linearGradient>
    <radialGradient id="v"><stop offset=".42" stop-opacity="0"/><stop offset="1" stop-opacity=".68"/></radialGradient>
  </defs>${['edges','v','shade'].map(id => `<rect width="100%" height="100%" fill="url(#${id})"/>`).join('')}`);

  // Each roofline is traced at quarter scale. Only mask the wings where
  // they pass behind the body, leaving the original photograph intact.
  const size = photo.wings ?? 722;
  const mark = await wings(0, size);
  const mask = Buffer.from(`<svg width="${size}" height="${Math.round(size*364/934)}" xmlns="http://www.w3.org/2000/svg">
    <path transform="translate(-${mark.left} 0) scale(4)" d="${roof} L250 90 H50 Z" fill="white"/>
  </svg>`);
  const input = await sharp(mark.input).composite([{input:mask,blend:'dest-out'}]).png().toBuffer();
  return { background, layers: [{input:shade}, {...mark, input}] };
}

async function cutout(path: string, size: number, x: number, floor: number, maxHeight = 278, shadow = true) {
  let source = sharp(asset(path));
  if (path.startsWith('/images/partners/zacoe/')) {
    const mask = path.replace(/partners\/zacoe\/(gallery\/)?/, 'home/zacoe-masks/');
    const overlays: OverlayOptions[] = [{ input: asset(mask), blend: 'dest-in' }];
    if (path.endsWith('/mclaren-front-detail.webp')) {
      // Exclude a white remnant to the left of the bumper before centring the car.
      overlays.push({ input: Buffer.from('<svg width="960" height="600"><path d="M0 314 H201 L198 365 H0 Z"/></svg>'), blend: 'dest-out' });
    }
    const masked = await source.resize(960, 600).composite(overlays).png().toBuffer();
    source = sharp(masked);
  }
  const { data, info } = await source.trim({ threshold: 10 }).resize(size, maxHeight, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true });
  const subject = { input: data, left: Math.round(x-info.width/2), top: floor-info.height };
  if (!shadow) return [subject];
  return [
    { input: svg(`<defs><radialGradient id="shade">
      <stop stop-opacity="1"/><stop offset=".55" stop-opacity=".93"/><stop offset="1" stop-opacity="0"/>
      </radialGradient></defs>
      <ellipse cx="${x}" cy="${floor-2}" rx="${info.width*.56}" ry="${info.width*.04}" fill="url(#shade)"/>`) },
    subject,
  ];
}

async function zacoeStudio(image: string, front: boolean) {
  // The three-quarter views need a sloped contact shadow under both axles.
  const floor = svg(`<defs><radialGradient id="s">
    <stop stop-opacity="1"/><stop offset=".65" stop-opacity=".92"/><stop offset="1" stop-opacity="0"/>
  </radialGradient></defs>${front
    ? '<ellipse cx="600" cy="404" rx="195" ry="28" fill="url(#s)"/>'
    : '<g transform="rotate(-7 600 372)" fill="url(#s)"><ellipse cx="600" cy="372" rx="308" ry="51"/><ellipse cx="599" cy="379" rx="288" ry="29"/></g>'}`);
  const car = front ? await cutout(image, 460, centre, 416, 245) : await cutout(image, 550, centre, 411, 248, false);
  return [await wings(17, front ? 690 : 722), { input: floor }, ...car];
}

async function badge(logo: string, size: number, y: number, maxHeight: number): Promise<OverlayOptions> {
  // Some original marks use black paths with a CSS inversion on the website.
  const mark = sharp(asset('brand/' + logo), { density: logo === 'tuning-vehicles/land-rover-logo.svg' ? 72 : 180 });
  if (['capristo.svg', 'navigation/audi.svg', 'capristo-vehicles/jaguar-logo.svg', 'capristo-vehicles/chevrolet-bowtie.svg'].includes(logo)) {
    mark.linear([0,0,0,1], [255,255,255,0]);
  }
  if (logo === 'navigation/mercedes.png') mark.extract({ left: 600, top: 0, width: 800, height: 800 });
  if (logo === 'fi-exhaust.svg') {
    const symbol = await mark.resize(134).png().toBuffer();
    const lettering = await sharp(asset('brand/fi-exhaust-lettering.png')).resize(356).png().toBuffer();
    const input = await sharp({ create: { width: 500, height: 60, channels: 4, background: 'transparent' } })
      .composite([{input:symbol,left:0,top:4},{input:lettering,left:144,top:6}]).png().toBuffer();
    return { input: await sharp(input).resize(size).png().toBuffer(), left: centre-size/2, top: y-Math.round(size*.06) };
  }
  const { data, info } = await mark.resize(size, maxHeight, { fit: 'inside' }).ensureAlpha().png().toBuffer({ resolveWithObject: true });
  return { input: data, left: Math.round(centre-info.width/2), top: Math.round(y-info.height/2) };
}

// Fit the actual glyph bounds to the inner 570px of a centred 630px crop.
async function line(text: string, size: number, top: number, tracking = -0.035 * size, color = 'white'): Promise<OverlayOptions> {
  const font = await readFile(join(process.cwd(), 'app/Montserrat-Medium.ttf'));
  const lineWidth = Math.max(width, text.length * size * 2);
  const image = new ImageResponse(
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center',
      width: lineWidth, height: 76, color, fontFamily:'Montserrat', fontWeight:500, fontSize:size, letterSpacing:tracking }}>
      {text.split(' ').map((word, i) => <span key={i} style={{marginLeft:i ? Math.round(size * .25) : 0}}>{word}</span>)}
    </div>,
    {width: lineWidth, height:76, fonts:[{name:'Montserrat',data:font,weight:500}]}
  );
  const { data, info } = await sharp(Buffer.from(await image.arrayBuffer())).trim({threshold:1})
    .resize({width:570, withoutEnlargement:true}).png().toBuffer({resolveWithObject:true});
  return { input:data, left:Math.round(centre-info.width/2), top:top+Math.round((76-info.height)/2) };
}

function headline(title: string) {
  if (title.length < 23) return [title];
  const words = title.split(' ');
  const splits = words.slice(1).map((_, i) => [words.slice(0,i+1).join(' '), words.slice(i+1).join(' ')]);
  const score = ([a,b]: string[]) => Math.abs(a.length-b.length);
  return splits.sort((a,b) => score(a)-score(b))[0] ?? [title];
}

async function directoryMarks(layout: 'brands' | 'vehicles'): Promise<OverlayOptions[]> {
  // Optical sizing and positions within the central 630px square.
  const assets = layout === 'vehicles' ? crests : logos;
  const marks: [slug: string, offset: number, y: number, size: number][] = layout === 'vehicles' ? [
    ['ferrari', -186, 264, 76], ['lamborghini', -62, 264, 76],
    ['porsche', 62, 264, 76], ['rolls_royce', 186, 264, 76],
    ['mclaren', -195, 373, 143], ['bmw', -56, 373, 66],
    ['mercedes', 60, 373, 68], ['audi', 190, 373, 114],
  ] : [
    ['novitec', -119, 246, 170], ['techart', 119, 246, 185],
    ['valvetronic', -195, 319, 174], ['capristo', 0, 319, 142], ['fi-exhaust', 195, 319, 162],
    ['gintani', -119, 392, 146], ['zacoe', 119, 392, 163],
  ];
  return Promise.all(marks.map(async ([slug, offset, y, size]) => {
    const mark = await badge(assets[slug], size, y, layout === 'vehicles' ? 80 : 44);
    return { ...mark, left: mark.left! + offset };
  }));
}

// Keep the three product photos inside a centred square even when the outer cards are cropped.
async function shopCards(selection: ShareCard['selection']): Promise<OverlayOptions[]> {
  const products = selection === 'stock' ? [
    { logo: 'valvetronic-vehicles/mercedes-amg-clean.svg', photo: 'home/featured/amg-22', logoWidth: 133 },
    { logo: 'navigation/wordmarks/lamborghini.svg', photo: 'home/featured/urus-bumper', logoWidth: 129 },
    { logo: logos.valvetronic, photo: 'in-stock/valvetronic-720s', logoWidth: 148 },
  ] : [
    { logo: logos.techart, photo: 'partners/techart-formula-ix-race', logoWidth: 123 },
    { logo: logos.valvetronic, photo: 'partners/valvetronic-huracan-titanium', logoWidth: 134 },
    { logo: logos.novitec, photo: 'partners/novitec-12cilindri-gold-exhaust', logoWidth: 120 },
  ];
  const cards = await Promise.all(products.map(async ({logo: file, photo, logoWidth}, index) => {
    // Paint the centre card last so it overlaps the two angled cards.
    const side = [-1, 1, 0][index];
    const x = centre + side * 208;
    const angle = side * 9;
    const size = angle ? 220 : 228;
    const offset = -side * 4;
    const rect = Buffer.from(`<svg width="360" height="444" xmlns="http://www.w3.org/2000/svg">
      <rect x="${180-size/2}" y="46" width="${size}" height="350" rx="29" fill="white"/></svg>`);
    const mark = sharp(asset('brand/' + file), {density: 180}).resize(logoWidth);
    if (file !== logos.novitec && file !== logos.valvetronic) mark.linear([0,0,0,1], [25,25,27,0]);
    // Darken white lettering on paper without losing the red shield.
    if (file === logos.valvetronic) mark.recomb([[1,-1,0], [0,0,0], [0,0,0]]);
    const logo = await mark.png().toBuffer({resolveWithObject:true});
    const part = await sharp(asset('images/' + photo + '.webp')).trim({threshold:10})
      .resize(angle ? 156 : 202, 142, {fit:'inside'}).png().toBuffer({resolveWithObject:true});
    const face = await sharp(rect).composite([
      {input:logo.data, left:Math.round(180+offset-logo.info.width/2), top:Math.round(90-logo.info.height/2)},
      {input:part.data, left:Math.round(180-part.info.width/2), top:Math.round(201-part.info.height/2)},
    ]).png().toBuffer();
    const shadow = await sharp(rect).linear([0,0,0,.17],[0,0,0,0]).blur(15).png().toBuffer();
    const tile = await sharp(shadow).composite([{input:face}]).png().toBuffer();
    const {data, info} = await sharp(tile).rotate(angle,{background:'transparent'}).png().toBuffer({resolveWithObject:true});
    return {input:data, left:x-Math.round(info.width/2), top:(angle ? 367 : 345)-Math.round(info.height/2)};
  }));
  const fade = svg(`<defs><linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
    <stop offset=".585" stop-color="#f5f5f7" stop-opacity="0"/>
    <stop offset=".75" stop-color="#f5f5f7" stop-opacity=".94"/>
    <stop offset=".85" stop-color="#f5f5f7"/>
  </linearGradient></defs><rect width="100%" height="100%" fill="url(#paper)"/>`);
  return [...cards, {input:fade}];
}

async function businessCard(): Promise<OverlayOptions[]> {
  const font = await readFile(join(process.cwd(), 'app/Montserrat-Medium.ttf'));
  const details = new ImageResponse(
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', width:520, height:100,
      color:'#fff', fontFamily:'Montserrat', fontWeight:500 }}>
      <div style={{display:'flex', alignItems:'center', fontSize:32, letterSpacing:-.5}}>
        <WhatsAppIcon size={30} /><span style={{marginLeft:12}}>{contact.phone}</span>
      </div>
      <span style={{fontSize:21, marginTop:8, color:'#d7d7da'}}>{contact.email}</span>
    </div>,
    {width:520, height:100, fonts:[{name:'Montserrat', data:font, weight:500}]}
  );
  const face = Buffer.from(`<svg width="640" height="440" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="stock" x1="0" y1="0" x2=".93" y2=".59">
      <stop stop-color="#38393d"/><stop offset=".44" stop-color="#1b1c1f"/><stop offset="1" stop-color="#0b0c0f"/>
    </linearGradient></defs>
    <rect x="60" y="69" width="520" height="302" rx="12" fill="#ff3061"/>
    <rect x="60" y="65" width="520" height="302" rx="12" fill="url(#stock)" stroke="#414247"/>
  </svg>`);
  const mark = await sharp(asset('brand/lxp-winged-white.svg')).resize(270).png().toBuffer();
  const shadow = await sharp(face).linear([0,0,0,.4],[0,0,0,0]).blur(16).png().toBuffer();
  const paper = await sharp(face).composite([
    {input:mark, left:185, top:104},
    {input:Buffer.from(await details.arrayBuffer()), left:60, top:235},
  ]).png().toBuffer();
  return Promise.all([shadow, paper].map(async (input, i) => {
    const {data,info} = await sharp(input).rotate(-6,{background:'transparent'}).png().toBuffer({resolveWithObject:true});
    return {input:data, left:centre-Math.round(info.width/2), top:(i ? 224 : 242)-Math.round(info.height/2)};
  }));
}

const policySymbols = {
  privacy: '<rect x="-18" y="-3" width="36" height="27" rx="6"/><path d="M-12 -3v-8a12 12 0 0 1 24 0v8M0 8v6"/>',
  terms: '<path d="M-18 4l12 12L20 -13"/>',
  shipping: '<path d="M-23 -12L0 -24 23 -12V12L0 24 -23 12ZM-23 -12L0 0 23 -12M0 0V24M-12 -18L11 -6V3"/>',
  returns: '<path d="M-23 -7H6a13 13 0 0 1 0 26H-6M-11 -19L-23 -7 -11 5"/>',
};

async function policyDocument(policy: keyof typeof policySymbols): Promise<OverlayOptions> {
  const file = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="440" height="464">
    <defs>
      <linearGradient id="page" x1=".1" y1="0" x2=".8" y2="1">
        <stop stop-color="#fff"/><stop offset=".55" stop-color="#f5f5f6"/><stop offset="1" stop-color="#d7d8dd"/>
      </linearGradient>
      <linearGradient id="seal" x2=".75" y2="1">
        <stop stop-color="#494b50"/><stop offset=".65" stop-color="#17181b"/><stop offset="1" stop-color="#050506"/>
      </linearGradient>
    </defs>
    <g transform="rotate(8 220 232)">
      <rect x="79" y="57" width="277" height="350" rx="8" fill="#17181b" stroke="#55565b"/>
      <rect x="89" y="53" width="263" height="347" rx="4" fill="#bbbcc1"/>
      <rect x="86" y="51" width="263" height="347" rx="4" fill="#e2e3e6"/>
    </g>
    <rect x="76" y="51" width="276" height="350" rx="5" fill="#9d9ea1"/>
    <rect x="76" y="48" width="276" height="350" rx="5" fill="url(#page)"/>
    <path d="M104 163H324" stroke="#25262a" stroke-width="2"/>
    <g stroke-linecap="round" fill="none">
      <path d="M106 190H220M106 270H200" stroke="#4d4f54" stroke-width="7"/>
      <path d="M106 209H322M106 223H322M106 237H249M106 289H322M106 303H253M106 317H229M106 331H203" stroke="#b7b8bd" stroke-width="5"/>
    </g>
    <g transform="translate(300 352)">
      <path d="M-23 22H23V68L0 54 -23 68Z" fill="#ff3061"/>
      <circle r="49" fill="url(#seal)"/><circle r="43" fill="none" stroke="#86878a"/>
      <g fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${policySymbols[policy]}</g>
    </g>
  </svg>`);
  const logo = await sharp(asset('brand/lxp-winged-black.svg')).resize(176).png().toBuffer();
  const document = await sharp(file).composite([{input:logo, left:126, top:72}]).png().toBuffer();
  const {data,info} = await sharp(document).rotate(-5,{background:'transparent'}).png().toBuffer({resolveWithObject:true});
  return {input:data, left:centre-Math.round(info.width/2), top:225-Math.round(info.height/2)};
}

async function categoryParts() {
  return [
    ...await cutout('/images/home/featured/novitec-nf10-angle.webp', 206, 609, 407),
    ...await cutout('/images/ferrari-upgrade-categories/suspension.webp', 158, 782, 421),
    ...await cutout('/images/partners/valvetronic-huracan-titanium.webp', 256, 460, 419),
  ];
}

async function parts(floor: number) {
  return [
    ...await cutout('/images/home/featured/novitec-nf10-angle.webp',242,743,floor-28),
    ...await cutout('/images/partners/valvetronic-huracan-titanium.webp',350,503,floor),
  ];
}

export async function renderCard(card: ShareCard) {
  const { layout, image, logo, title, detail } = card;
  // The homepage has a finished studio composition with its own photographic shadow.
  if (layout === 'home') return readFile(join(process.cwd(), 'app/share/home.jpg'));

  const layers: OverlayOptions[] = [];
  let background: Buffer;
  if (layout === 'zacoe-make' || layout === 'zacoe-model') {
    background = studio(392);
    layers.push(...await zacoeStudio(image!, layout === 'zacoe-make'),
      await badge(logos.zacoe, 251, 495, 53), await line(title!.toUpperCase(), 43, 527, 0));
  } else if (layout === 'novitec-model' || layout === 'techart-model') {
    const techart = layout === 'techart-model';
    if (card.photo) {
      const scene = await modelPhoto(card.photo, !techart);
      background = scene.background;
      layers.push(...scene.layers);
    } else {
      background = studio(385);
      layers.push(await wings(0), ...await cutout(image!, 548, centre, 385, 247));
    }
    const name = [title, detail].filter(Boolean).join(' ').toUpperCase();
    layers.push(await badge(logo!, techart ? 354 : 230, techart ? 498 : 495, 53),
      await line(name, 43, techart ? 523 : 527, 0));
  } else if (layout === 'shop') {
    background = svg(`<rect width="100%" height="100%" fill="#e7e7eb"/>`);
    layers.push(await badge('lxp-winged-black.svg', 286, 82, 112), ...await shopCards(card.selection),
      await line(title!, 48, 439, undefined, '#161618'), await line(detail!, 19, 498, 4, '#161618'));
  } else if (layout === 'brands' || layout === 'vehicles' || layout === 'categories') {
    background = svg(`<defs><radialGradient id="glow" cy="43%" r="57%">
      <stop stop-color="#222328"/><stop offset="1" stop-color="#08090b"/>
    </radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#glow)"/>`);
    const items = layout === 'categories' ? await categoryParts() : await directoryMarks(layout);
    layers.push({ ...await wings(0, 460), top: 23 }, ...items,
      await line(title!, 48, 439), await line(detail!, 19, 498, 4));
  } else if (layout === 'brand-photo') {
    background = await sharp(asset(image!)).resize(width, height, {fit:'cover'}).png().toBuffer();
    const shade = svg(`<defs>
      <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#08090b" stop-opacity=".92"/><stop offset=".24" stop-color="#08090b" stop-opacity=".16"/>
        <stop offset=".44" stop-color="#08090b" stop-opacity="0"/><stop offset=".58" stop-color="#08090b" stop-opacity=".04"/>
        <stop offset=".8" stop-color="#07080a" stop-opacity=".94"/><stop offset="1" stop-color="#060709"/>
      </linearGradient>
      <radialGradient id="vignette"><stop offset=".46" stop-opacity="0"/><stop offset="1" stop-opacity=".35"/></radialGradient>
    </defs><rect width="100%" height="100%" fill="url(#vignette)"/><rect width="100%" height="100%" fill="url(#fade)"/>`);
    layers.push({input:shade}, await badge('lxp-winged-white.svg', 188, 85, 74), await badge(logo!, 330, 522, 84));
  } else if (layout === 'contact') {
    background = svg(`<defs><linearGradient id="desk" x1="0" y1="0" x2=".75" y2=".8">
      <stop stop-color="#d2d2d7"/><stop offset=".52" stop-color="#fafafa"/><stop offset="1" stop-color="#e5e5e9"/>
    </linearGradient></defs><rect width="100%" height="100%" fill="url(#desk)"/>`);
    layers.push(...await businessCard(),
      await line(title!, 48, 439, undefined, '#161618'), await line(detail!, 19, 498, 4, '#161618'));
  } else if (layout === 'office') {
    background = await sharp(asset('images/headquarters-forecourt.webp')).resize(width)
      .extract({left:0,top:160,width,height}).png().toBuffer();
    const shade = svg(`<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#06070a" stop-opacity=".99"/><stop offset=".22" stop-color="#090a0d" stop-opacity=".68"/>
      <stop offset=".51" stop-color="#06070a" stop-opacity="0"/><stop offset=".59" stop-color="#06070a" stop-opacity="0"/>
      <stop offset=".77" stop-color="#06070a" stop-opacity=".97"/><stop offset="1" stop-color="#06070a"/></linearGradient></defs>
      <rect width="1200" height="630" fill="url(#fade)"/>`);
    layers.push({input:shade}, await wings(0, 538, 165, .21),
      await line(title!, 48, 473), await line(detail!, 19, 532, 4));
  } else if (layout === 'news-cover' || layout === 'policy') {
    background = svg(`<defs><radialGradient id="desk" cy="37%" r="51%">
      <stop stop-color="#414348"/><stop offset="1" stop-color="#090a0c"/>
    </radialGradient></defs><rect width="100%" height="100%" fill="url(#desk)"/>`);
    const artwork = layout === 'policy' ? [await policyDocument(card.policy!)] : await newspapers(card.stories!);
    layers.push(...artwork,
      await line(title!, 48, 439), await line(detail!, 19, 498, 4));
  } else if (layout === 'news') {
    background = await sharp(asset(image!)).resize(width,height,{fit:'cover'}).png().toBuffer();
    const shade = svg(`<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#06070a" stop-opacity=".89"/><stop offset=".35" stop-color="#090a0d" stop-opacity="0"/>
      <stop offset=".54" stop-color="#06070a" stop-opacity="0"/><stop offset=".74" stop-color="#06070a" stop-opacity=".86"/>
      <stop offset="1" stop-color="#06070a" stop-opacity="1"/></linearGradient></defs>
      <rect width="1200" height="630" fill="url(#shade)"/>`);
    const lines = headline(title!);
    layers.push({input:shade},await wings(0, 696, 206), await line(card.eyebrow!,20,lines.length === 2 ? 418 : 454,4));
    for (const [i, text] of lines.entries()) layers.push(await line(text,lines.length === 2 ? 42 : 50,lines.length === 2 ? 464+i*51 : 505));
  } else if (layout === 'parts') {
    background = studio(418);
    layers.push(await wings(0,660), ...await parts(438), await line(title!,42,478));
  } else if (layout === 'exhausts') {
    background = studio(424);
    layers.push(await wings(0), { input: svg(`<defs><radialGradient id="contact"><stop stop-opacity=".94"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="378" cy="427" rx="65" ry="9" fill="url(#contact)"/><ellipse cx="822" cy="427" rx="65" ry="9" fill="url(#contact)"/>`) },
      ...await cutout(image!,494,centre,428,340), await line(title!,50,477));
  } else {
    const crest = card.crest;
    const floor = !title ? 402 : detail ? 376 : crest ? 379 : logo ? 385 : 410;
    background = studio(floor);
    layers.push({ ...await wings(0), top: title ? 0 : 32 });
    if (image) layers.push(...await cutout(image,558,centre,floor));
    else if (layout === 'portrait') layers.push(await badge(logo!,315,290,195));
    else layers.push(...await parts(floor));
    if (logo && layout !== 'portrait') {
      if (!title) layers.push(await badge(logo,310,508,84));
      else if (crest) layers.push(await badge(logo,140,465,86));
      else layers.push(await badge(logo,detail ? 190 : 196,detail ? 442 : 473,47));
    }
    if (title && crest) layers.push(await line(title, 43, 506, 0));
    else if (title) layers.push(await line(title, 50, detail ? 460 : logo ? 493 : 478));
    if (detail) layers.push(await line(detail,33,518,-0.5));
  }
  return sharp(background).composite(layers).jpeg({quality:93,mozjpeg:true}).toBuffer();
}
