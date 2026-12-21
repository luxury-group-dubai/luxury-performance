import sources from '@/public/images/novitec-rolls-royce/sources.json';

export const covers: Record<string, string> = {
  cullinan: 'cullinan-series-ii', ghost: 'ghost-ii-series-ii', phantom: 'phantom-series-ii',
};

const builds: Record<keyof typeof sources, [number, number, string]> = {
  'cullinan-series-i': [1, 6, 'Look along the rear arches of the white Cullinan. The OVERDOSE S kit carries the wider line down into the rear diffuser, with the exhaust tips built into the design.'],
  'cullinan-series-ii': [3, 2, 'On the Series II, the dark bodywork makes the extra width easiest to see from behind. Follow the edge of the rear door into the arch, then compare the wheel position with the side view.'],
  spectre: [7, 3, 'The side view shows how the lower sill runs between the wheels of the Spectre. The front lip, side panels and rear diffuser fins can be ordered separately.'],
  'ghost-ii-series-ii': [7, 1, 'Look below the grille on the updated Ghost II. The SPOFEC front bumper for this version carries reference R6 111 51. Check that number before matching the front end to the side panels.'],
  'ghost-ii': [7, 2, 'The rear three-quarter view shows the small lip at the edge of the boot. Lower down, the bumper surrounds the exhaust outlets. Compare that area with your own car before choosing a rear bumper.'],
  'ghost-series-ii': [1, 3, 'The side view of this Ghost shows the gap between the tyres and the arches. Compare it with your car at its normal ride height before choosing a wheel set or suspension module.'],
  'ghost-original': [4, 2, 'The silver Ghost shows how the rear wheel sits beneath the shoulder line. When choosing between SP2, SP3 and SP4 designs, check whether you need the individual wheels or a complete set with tyres.'],
  'phantom-series-ii': [1, 3, 'Against the red backdrop, the side view shows the line of the lower panels between the wheel arches. Check the wheelbase of your Phantom before ordering a side panel set.'],
  'phantom-original': [1, 2, 'The white Phantom makes the lower edges of the bumpers easy to compare. The slim spoiler at the back sits on the boot lid and can be ordered separately.'],
  wraith: [1, 4, 'The roof of the Wraith slopes down towards the rear wheel. Compare the front and rear arches from the side before deciding how far out you want the wheels to sit.'],
  dawn: [7, 8, 'With the roof down, the long horizontal line along the side of the Dawn draws attention to the wheels. Compare the wheel design in profile with the front three-quarter view.'],
};

export function buildPhotos(key: string) {
  if (!Object.hasOwn(builds, key)) return;
  const series = key as keyof typeof sources;
  const [hero, detail, lead] = builds[series];
  const source = sources[series];
  const src = (i: number) => '/images/novitec-rolls-royce/' + series + '-' + i + '.webp';
  return { hero: src(hero), detail: src(detail), pictured: undefined, lead,
    photos: source.photos.map((_, i) => src(i + 1)), portraits: source.portraits.map(src) };
}

export const guides: Record<string, string> = {
  cullinan: 'Select the original Cullinan (Series I) or Series II. The two versions use different widebody kits and suspension parts.',
  'cullinan-series-i': 'For a Series I widebody conversion, compare OVERDOSE and OVERDOSE S. The S kit includes a front bumper with LEDs and a rear diffuser with exhaust tips.',
  'cullinan-series-ii': 'Check whether the car already has wider arches. Send a photo of the front bumper and the rear wheel arches with your enquiry about the OVERDOSE S2 kit.',
  ghost: 'Start with the generation. Ghost and Ghost II each have a Series II update. If you’re unsure, send us the model year and a photo of the front of the car.',
  'ghost-ii-series-ii': 'Check the front bumper and wheelbase. For side panels, the standard and Extended Wheelbase cars have different part numbers. Send your model year and wheelbase for confirmation.',
  'ghost-ii': 'Tell us whether you have the standard or Extended Wheelbase Ghost II. Include a front photo if you’re considering a bumper with LEDs.',
  'ghost-series-ii': 'For the first-generation Ghost Series II, confirm the suspension specification and any spacers already fitted before choosing a wheel set.',
  'ghost-original': 'For the original Ghost, include the model year, current tyre sizes and any changes to the air suspension in your enquiry.',
  phantom: 'Choose your Phantom series to see wheel, suspension and bodywork options. Tell us if your car is an Extended Wheelbase model.',
  'phantom-series-ii': 'Confirm the wheelbase and send a front photo so we can check the existing trim on your Series II before ordering bodywork.',
  'phantom-original': 'Share the model year, wheelbase and existing bumper specification. We can check the mounting requirements for the pieces you want to combine.',
  spectre: 'For the electric Spectre, match the finish of the carbon fibre pieces to the existing trim. Include the wheel sizes if you’re considering lowering the car.',
  wraith: 'Check whether your Wraith has standard arches or an OVERDOSE conversion. Wider arches can change the wheel and spacer specification.',
  dawn: 'Tell us whether the car has standard or widened arches and share the current tyre sizes. We can check compatible wheel and suspension options.',
};
