import type { Car } from './paint';

type Profile = Car['id'] | 'revuelto';
type Layer = ((hex: string, shift?: string[], name?: string) => ImageData) &
  { width: number; height: number; coverage: Float32Array };

// Geometry is in the same coordinate system as each studio car's paint mask.
// Wheel faces are separate so coloured brake calipers can show through.
const profiles: Record<Profile, { wheels: number[][]; trim: string }> = {
  revuelto: {
    wheels: [[455,966,50,128,-.03],[1004,1100,101,160,-.115]],
    trim: '',
  },
  '12cilindri': {
    wheels: [[239,351,69,69],[864,347,72,72]],
    trim: `M521 214 Q540 197 565 198 Q574 199 571 222 L568 231 L523 226Z
      M233 248 L258 237 L326 239 L303 255Z M46 328 L93 334 L130 398 L49 388Z
      M329 400 L704 368 L768 382 L771 403 L329 405Z M970 369 L1040 310 L1069 307 L1043 375 L957 396Z`,
  },
  aventador: {
    wheels: [[259,358,64,65],[877,352,70,70]],
    trim: `M360 245 Q376 230 407 231 Q414 234 408 253 L381 261Z
      M53 351 L93 349 L117 377 L100 391 L56 392Z M340 397 L790 388 L803 405 L346 414Z
      M975 216 L984 200 L1047 182 L1027 214Z M969 370 L1064 317 L1049 365 L969 388Z`,
  },
  purosangue: {
    wheels: [[224,353,70,70],[884,347,74,74]],
    trim: `M463 180 Q478 166 504 165 Q513 168 512 190 L506 199 L465 192Z
      M356 224 L433 199 Q401 223 399 249Z M51 304 L82 303 L96 364 L49 359Z
      M422 363 L612 347 L773 369 L774 383 L430 384Z M981 365 L1022 296 L1065 289 L1058 346Z`,
  },
};

function profileMask({width,height,data}: ImageData, profile: Profile) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const { wheels, trim } = profiles[profile];
  if (profile === 'revuelto') ctx.scale(width / 2720, height / 1530);
  const strength = new Uint8Array(width*height);
  // These two cars already have factory black wheels. Keep all of the
  // light on their spokes, including the narrow silver-looking reflections.
  const blackWheels = profile === 'purosangue' || profile === 'aventador';
  ctx.fillStyle = '#f00';
  for (const [x,y,rx,ry,rotation] of wheels) {
    if (blackWheels) break;
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,rotation ?? 0,0,Math.PI*2);
    ctx.fill();
  }
  ctx.fillStyle = '#000';
  if (trim) ctx.fill(new Path2D(trim));
  ctx.globalCompositeOperation = 'destination-out';
  for (const [x,y,rx,ry,rotation] of wheels) {
    ctx.beginPath();
    const hub = profile === 'aventador' ? .19 : .13;
    ctx.ellipse(x,y,rx*hub,ry*hub,rotation ?? 0,0,Math.PI*2);
    ctx.fill();
  }
  const accents = ctx.getImageData(0,0,width,height).data;
  for (let i=0; i<strength.length; i++) {
    const j = i*4;
    if (!accents[j+3]) continue;
    if (accents[j]) {
      const r=data[j], g=data[j+1], b=data[j+2];
      if (r>65 && r>1.85*b && r>1.12*g) continue;
    }
    if (profile === 'revuelto') {
      // The bright faces are thinner than the studio chrome detector's
      // neighbourhood. Mask them within the rims, preserving dark barrels.
      const light = (data[j] + 2*data[j+1] + data[j+2]) / 4;
      strength[i] = accents[j+3] * Math.min(1, Math.max(0, (light-35)/45));
    } else strength[i] = accents[j+3];
  }
  return strength;
}

// A bright pixel can be a reflection on black paint. Look for a sustained
// silver surface around it. Integral sums keep the cost independent of radius.
export function chromeMask(source: ImageData, mask: Uint8Array, coverage: Float32Array) {
  const {width,height,data}=source;
  const stride=width+1;
  const silver=new Uint32Array((height+1)*stride);
  const radius=Math.max(2,Math.round(Math.max(width,height)/190));
  for (let y=0,i=0; y<height; y++) {
    let total=0;
    for (let x=0;x<width;x++,i++) {
      if (mask[i] && !coverage[i]) {
        const j=i*4, r=data[j], g=data[j+1], b=data[j+2];
        const l=(r+2*g+b)/4;
        if (l>94 && l<222 && Math.max(r,g,b)-Math.min(r,g,b)<l*.28) total++;
      }
      const p=(y+1)*stride+x+1;
      silver[p]=silver[p-stride]+total;
    }
  }
  for (let i=0;i<mask.length;i++) {
    if (!mask[i]) continue;
    if (coverage[i]) { mask[i]=0; continue; }
    const j=i*4, r=data[j], g=data[j+1], b=data[j+2];
    const l=(r+2*g+b)/4;
    if (l<=48 || l>=246) { mask[i]=0; continue; }
    if (Math.max(r,g,b)-Math.min(r,g,b) > l*.32) { mask[i]=0; continue; }
    const x=i%width, y=Math.floor(i/width);
    const left=Math.max(0,x-radius), right=Math.min(width,x+radius+1);
    const top=Math.max(0,y-radius), bottom=Math.min(height,y+radius+1);
    const count=silver[bottom*stride+right]-silver[bottom*stride+left]
      -silver[top*stride+right]+silver[top*stride+left];
    const density=count/((right-left)*(bottom-top));
    const support=Math.min(1,Math.max(0,(density-.09)/.23));
    mask[i]=Math.round(mask[i]*support);
  }
}

// Retain a compact list of affected pixels, not another full-resolution car.
// Restore unpainted pixels from the source so switching is lossless.
export function withStealth(render: Layer, source: ImageData, profile: Profile) {
  let accents: { offsets: Uint32Array; weights: Uint8Array; tone: Uint8Array } | undefined;
  let applied = false;
  const paint = (hex: string, shift?: string[], name?: string, stealth = false) => {
    if (stealth && !accents) {
      const mask = profileMask(source, profile);
      if (profile !== 'revuelto') chromeMask(source,mask,render.coverage);
      let count=0;
      for (const amount of mask) if (amount) count++;
      const offsets = new Uint32Array(count), weights = new Uint8Array(count), tone = new Uint8Array(count);
      for (let i=0,p=0; i<mask.length; i++) {
        if (!mask[i]) continue;
        const j=i*4;
        const l=(source.data[j]+2*source.data[j+1]+source.data[j+2])/4;
        // Roll the midtones into graphite and ease back to the original
        // highlights. Never crush the dark end of the source photo.
        const glint=Math.max(0,(l-172)/83)**2;
        const graphite=Math.min(l,31+.32*l);
        tone[p]=Math.round(profile === 'revuelto'
          ? l * (.18 + .19 * (l/255) + .63 * (l/255) ** 6)
          : graphite+(l-graphite)*glint);
        offsets[p]=i;
        weights[p++]=mask[i];
      }
      accents={offsets,weights,tone};
    }
    const result = render(hex, shift, name);
    if (accents && (stealth || applied)) {
      const { offsets, weights, tone } = accents;
      for (let p=0; p<offsets.length; p++) {
        const i=offsets[p], j=i*4;
        if (!render.coverage[i] && applied) {
          for (let c=0;c<3;c++) result.data[j+c]=source.data[j+c];
        }
        if (!stealth) continue;
        const amount=weights[p]/255, value=tone[p];
        for (let c=0;c<3;c++) {
          result.data[j+c] += amount * (value*(.98+.025*c)-result.data[j+c]);
        }
      }
    }
    applied=stealth;
    return result;
  };
  const {coverage,width,height}=render;
  return Object.assign(paint, {coverage,width,height});
}
