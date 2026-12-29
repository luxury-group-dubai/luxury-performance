import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp, { type OverlayOptions } from 'sharp';
import type { ShareCard } from './cards';

type Story = NonNullable<ShareCard['stories']>[number];

async function typeset(content: React.ReactElement, font: Buffer, width: number, height: number) {
  const image = new ImageResponse(content, {
    width, height, fonts: [{name:'Montserrat', data:font, weight:500}],
  });
  return Buffer.from(await image.arrayBuffer());
}

async function column({title, summary}: Story, font: Buffer) {
  return typeset(
    <div style={{display:'flex', flexDirection:'column', width:172, height:204, overflow:'hidden', color:'#171719', fontFamily:'Montserrat', fontWeight:500}}>
      <div style={{fontSize:title.length > 64 ? 16 : 18, lineHeight:1.08, letterSpacing:-.7, WebkitTextStroke:'.65px #171719', lineClamp:6}}>{title}</div>
      <div style={{marginTop:9, fontSize:12, lineHeight:1.22, lineClamp:6}}>{summary}</div>
    </div>, font, 172, 204
  );
}

export async function newspapers(stories: Story[]): Promise<OverlayOptions[]> {
  const font = await readFile(join(process.cwd(),'app/Montserrat-Medium.ttf'));
  const logo = await sharp(join(process.cwd(),'public/brand/lxp-winged-black.svg')).resize(134).png().toBuffer();
  const masthead = await typeset(
    <div style={{display:'flex', width:520, height:62, justifyContent:'center', alignItems:'center',
      fontFamily:'Montserrat', fontWeight:500, fontSize:46, letterSpacing:-2, color:'#171719', WebkitTextStroke:'.65px #171719'}}>NEWS &amp; UPDATES</div>,
    font,520,62
  );
  const paper = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="390">
    <defs><linearGradient id="edge" x2="0" y2="1">
      <stop stop-color="#999690"/><stop offset=".5" stop-color="#faf9f4"/><stop offset="1" stop-color="#6d6a64"/>
    </linearGradient></defs>
    <rect x="11" y="13" width="539" height="366" rx="6" fill="url(#edge)"/>
    <path d="M10 374H549M13 377H545" stroke="#978f82"/>
    <rect x="10" y="10" width="540" height="362" rx="4" fill="#f4f2e9"/>
    <path d="M31 58H203M357 58H529M31 127H529M31 132H529" stroke="#383836"/>
    <path d="M31 127H529" stroke="#171719" stroke-width="3"/>
  </svg>`);
  const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="390">
    <defs><linearGradient id="crease" x1="0" y1="0" x2="1" y2=".06">
      <stop stop-opacity=".17"/><stop offset=".19" stop-opacity="0"/><stop offset=".49" stop-opacity=".03"/>
      <stop offset=".515" stop-opacity=".14"/><stop offset=".53" stop-opacity="0"/><stop offset=".84" stop-opacity=".06"/>
      <stop offset="1" stop-opacity=".15"/>
    </linearGradient></defs><rect x="10" y="10" width="540" height="362" rx="4" fill="url(#crease)"/>
  </svg>`);
  const shadow = await sharp(paper).linear([0,0,0,.9],[0,0,0,0])
    .extend({top:40,bottom:40,left:40,right:40,background:'transparent'}).png().toBuffer();
  const blurred = await sharp(shadow).blur(14).png().toBuffer();

  // Put the lead story on top and keep both secondary photographs facing out.
  const layers = await Promise.all(stories.map(async (story, index) => {
    const side = [0,-1,1][index];
    const picture = await sharp(join(process.cwd(),'public',story.image)).resize(302,204).grayscale().png().toBuffer();
    const front = await sharp(paper).composite([
      {input:logo, left:213, top:17},
      {input:masthead, left:20, top:60},
      {input:picture, left:side === 1 ? 227 : 31, top:146},
      {input:await column(story,font), left:side === 1 ? 31 : 357, top:146},
      {input:shade},
    ]).png().toBuffer();
    const tile = await sharp(blurred).composite([{input:front,left:40,top:33}]).png().toBuffer();
    const {data, info} = await sharp(tile).resize(side ? 468 : 552)
      .rotate(side*13,{background:'transparent'}).png().toBuffer({resolveWithObject:true});
    return {input:data, left:600+side*208-Math.round(info.width/2), top:(side ? 245 : 216)-Math.round(info.height/2)};
  }));
  return layers.reverse();
}
