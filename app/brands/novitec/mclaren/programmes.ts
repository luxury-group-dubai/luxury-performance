import sources from '@/public/images/novitec-mclaren/sources.json';

export const covers: Record<string, string> = {
  '750s': '750s-spider', artura: 'artura-coupe', '765lt': '765lt-spider',
  '720s': '720s-coupe', '600lt': '600lt-coupe', '570s': '570s-coupe',
};

const builds: Record<keyof typeof sources, [number, number, string]> = {
  '750s-coupe': [4, 3, 'Follow the roofline down to the side intakes on the black 750S. The roof scoop and ten-piece intake set are both specific to the Coupé.'],
  '750s-spider': [1, 3, 'The purple Spider shows the rear deck with the roof down. Look just behind the doors for the shorter intake surrounds. NOVITEC lists the six-piece set for this body.'],
  artura: [1, 2, 'The rear view of this Artura shows where the wing sits above the high exhaust outlets. Compare the trailing edge of your own engine cover before ordering carbon fibre trim.'],
  '765lt-spider': [1, 2, 'The roof is down on this silver 765LT Spider. From the back you can see how the raised wing sits over the four central exhaust outlets.'],
  '765lt-coupe': [7, 6, 'From above, you can trace the line of the roof into the engine cover. The rear view shows how little space there is between the exhaust outlets and the wing.'],
  gt: [2, 1, 'The side view shows how the long glass tail changes the proportions of the GT. Look at the lower edge of the sill and the gap between the tyres and arches when planning wheel and spring changes.'],
  senna: [3, 4, 'The side profile puts the rear wing in perspective. For the Senna, start with the wheel specification and compare the exhaust options against the system already on your car.'],
  '720s-spider': [3, 6, 'With the top folded away, the twin buttresses frame the engine cover. Check the shape of the centre intake before ordering trim for the Spider.'],
  '720s-coupe': [4, 1, 'The overhead view shows the glass roof and the area behind the cabin. On the Coupé, the centre intake cover carries a different reference from the Spider part.'],
  '600lt-coupe': [1, 3, 'The profile of this grey 600LT shows the line from the front splitter to the side skirt. Compare the wheel position in the arches if you’re considering lowering springs.'],
  '600lt-spider': [4, 8, 'NOVITEC shares several photographs across the two 600LT builds. For the Spider, match the part number to your roof type before choosing carbon trim behind the seats.'],
  '570s-coupe': [1, 3, 'On the orange 570S the dark side intake stands out against the door. Look at the profile to see how the sill follows that opening towards the rear wheel.'],
  '570s-spider': [1, 7, 'The overhead view shows the roof folded into the rear deck of this white 570S Spider. Check the existing trim around the openings behind the seats before choosing carbon pieces.'],
};

export function buildPhotos(key: string) {
  const series = (key === 'artura-spider' || key === 'artura-coupe' ? 'artura' : key) as keyof typeof sources;
  if (!Object.hasOwn(builds, series)) return;
  const [hero, detail, lead] = builds[series];
  const source = sources[series];
  // NOVITEC uses the same originals on both 600LT pages. Store each file once.
  const photos = source.photos.map((url, i) => {
    const shared = series === '600lt-spider' ? sources['600lt-coupe'].photos.indexOf(url) : -1;
    const asset = shared < 0 ? series + '-' + (i + 1) : '600lt-coupe-' + (shared + 1);
    return '/images/novitec-mclaren/' + asset + '.webp';
  });
  const pictured = key === 'artura-spider' ? 'Artura Coupé' : series === '600lt-spider' ? '600LT' : undefined;
  return { hero: pictured ? undefined : photos[hero - 1], detail: photos[detail - 1], pictured, lead,
    photos, portraits: source.portraits.map(index => photos[index - 1]) };
}

export const guides: Record<string, string> = {
  '750s': 'Choose the Coupé for the fixed roof or the Spider for the retractable roof. The two cars take different side air intakes.',
  '750s-coupe': 'The Coupé side air intake set has ten pieces (C6 750 64). The roof scoop (C6 750 63) is a separate item.',
  '750s-spider': 'The Spider takes the six-piece intake set (C6 750 84). Send a side photo if your car already has carbon intake covers.',
  artura: 'Both Artura body styles have a RACE exhaust and a choice of metal or carbon-covered outlets. For the rear bodywork, the roof matters. The raised wing in the gallery is specific to the Coupé.',
  'artura-coupe': 'Check the rear deck and any existing carbon around the diffuser. For tailpipes, choose the metal finish and whether you want a gloss or matte carbon cover.',
  'artura-spider': 'Include a photo of the rear bumper and the trim behind the seats. Check any existing carbon around the side windows before choosing covers.',
  '765lt': 'Select the body style first. Check the factory carbon options around the roof and engine cover before ordering additional trim.',
  '720s': 'Check the body style and the trim around the engine cover. The centre air intake cover differs between the Coupé and Spider.',
  '600lt': 'Compare the fixed-roof Coupé and retractable-roof Spider catalogues. Include any changes to the wheels or suspension when asking us to check fitment.',
  '570s': 'Choose the fixed-roof Coupé or the open-top Spider. If you drive a 570GT, ask us to check the exact application before ordering.',
  '570s-coupe': 'Tell us if the car has factory carbon around the intakes or a replacement front bumper. The 570GT has a separate fitment.',
  '570s-spider': 'Check the side intake covers and the lower rear bumper trim. A side photo helps us identify the correct Spider parts.',
  '600lt-coupe': 'Check the existing top-exit exhaust and catalysts. For wheels, include the current tyre sizes and any lowering springs or spacers.',
  '600lt-spider': 'Check the clearance around the top-exit exhaust. If you’ve changed the rear deck trim, include a photo with the roof down.',
  '720s-coupe': 'Include an overhead photo of the centre intake and the existing carbon around the engine cover. Check the roof style on each intake listing.',
  '720s-spider': 'Tell us which diffuser fins and flaps are already on the car. A rear photo helps us check which of those pieces you can keep.',
  '765lt-coupe': 'Include a photo of the factory carbon around the roof and engine cover. Check the finish of the intake surrounds before choosing additional trim.',
  '765lt-spider': 'Check the side intake surrounds and the carbon around the rear deck. For the exhaust, include a close-up of all four outlets.',
  gt: 'Confirm that your car is the McLaren GT. The 570GT is a different model. Share the model year and current wheel sizes for a fitment check.',
  senna: 'Send your Senna’s model year and current exhaust specification. For a wheel order, include the front and rear tyre sizes and your preferred finish.',
};
