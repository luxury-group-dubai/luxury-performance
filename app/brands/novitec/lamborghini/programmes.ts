import sources from '@/public/images/novitec-lamborghini/sources.json';

const builds: Record<string, [number, number, string]> = {
  'huracan-evo-rwd': [2, 3, 'The sunset catches the edge of the rear wing on this EVO RWD. The side view shows how far it sits above the engine cover.'],
  'huracan-evo-coupe': [7, 8, 'On the white EVO, the high exhaust outlets leave the lower bumper clear for the diffuser. Look at the rear view before choosing a tailpipe finish.'],
  'huracan-performante-coupe': [7, 5, 'The Performante’s high rear wing is easy to spot. Lower down, dark trim follows the line from the front wheel to the side intake.'],
  'huracan-performante-spyder': [3, 2, 'The low side view of the white Performante Spyder shows the tricolour stripe just above the sill. The close-up shows how it meets the rear wheel arch.'],
  'huracan-base-rwd': [2, 5, 'On this red rear-wheel-drive Huracán, the black front lip extends beyond the lower edge of the bumper. Check the shape of the intakes against your own car.'],
  'huracan-base-coupe': [2, 3, 'The silver Coupé pairs dark wheels with matching trim along the sill. Look at the side view to judge the gap between the tyres and arches.'],
  'huracan-base-spyder': [8, 6, 'On this green Spyder, the open roof draws attention to the deck behind the seats. The lower carbon pieces trace the edge of the doors.'],
  'huracan-sterrato': [2, 5, 'The Sterrato’s wheel arch extensions frame the dark wheels. The close-up shows how the tyre sits inside the arch at the front.'],
  'huracan-tecnica': [2, 5, 'The side view of the Tecnica shows the short rear overhang and raised wing. The close-up brings the carbon trim around the engine cover into view.'],
  'huracan-sto': [6, 8, 'The rear view shows the space between the STO’s wing and the diffuser. At wheel level, the dark finish picks up the exposed carbon around the body.'],
  'temerario': [4, 5, 'The bright wheels on this dark Temerario draw the eye to the stance. Compare the side and rear views to see the change in wheel depth across the two axles.'],
  'revuelto': [4, 5, 'From the front, the carbon edges follow the Revuelto’s pointed nose. The rear angle shows how the upper trim frames the central exhaust outlets.'],
  'urus-se': [3, 5, 'On the Urus SE, the rear spoiler sits just above the tail lights. Compare the rear and side views to see where the dark trim meets the painted panels.'],
  'urus-performante': [1, 4, 'The dark Performante and green Urus S show two different approaches to contrast. On the Performante the wheel finish stands out against the body.'],
  'urus-s': [4, 5, 'On the green Urus S, the rear spoiler and diffuser pick up the black trim around the windows. The side view shows how the sills meet the arches.'],
  'urus-original': [2, 6, 'On this yellow Urus the arches extend beyond the doors. Look at the rear three-quarter view to see the relationship between the rear wheels and the bodywork.'],
  'aventador-ultimae': [1, 5, 'The orange Ultimae is shown here with the roof off. Look at the back of the car to see the vents and carbon edges around the engine cover.'],
  'aventador-svj': [4, 7, 'The green SVJ pairs dark wheels with a low front splitter. From above, the outer corners of the splitter follow the front intakes.'],
  'aventador-s': [7, 5, 'The silver Aventador S shows the contrast between the bronze wheels and the carbon trim. From the side, the wing sits just above the rear deck.'],
  'aventador-sv': [6, 4, 'The rear wing stands clear of the engine cover on this yellow SV. The rear view also shows the dark diffuser beneath the exhaust outlets.'],
  'aventador-sv-roadster': [1, 4, 'With the roof panels out, the upper edge of the yellow SV Roadster runs from the windscreen to the rear buttresses. Black wheels echo the dark carbon details.'],
  'aventador-coupe': [4, 5, 'The dark wheels and side intakes stand out against the white Aventador. The rear three-quarter view shows the width of the wing over the engine cover.'],
  'aventador-roadster': [3, 7, 'The high angle shows how the two sides of the rear deck frame the open cockpit. Compare the profile with the rear view before choosing your spoiler.'],
};

// NOVITEC shares these galleries across body styles. Keep the open-top
// profile in the hero and use the photographed car's name in the gallery.
const sharedGalleries: Record<string, [keyof typeof sources, string]> = {
  'huracan-base-rwd-spyder': ['huracan-base-rwd', 'Huracán RWD Coupé'],
  'huracan-evo-rwd-spyder': ['huracan-evo-rwd', 'Huracán EVO RWD Coupé'],
  'huracan-evo-spyder': ['huracan-evo-coupe', 'Huracán EVO AWD Coupé'],
  'aventador-s-roadster': ['aventador-s', 'Aventador S Coupé'],
  'aventador-svj-roadster': ['aventador-svj', 'Aventador SVJ Coupé'],
};

export function buildPhotos(key: string) {
  const [series, pictured] = sharedGalleries[key] ?? [key];
  if (!Object.hasOwn(builds, series)) return;
  const [hero, detail, lead] = builds[series];
  const source = sources[series as keyof typeof sources];
  const src = (i: number) => '/images/novitec-lamborghini/' + series + '-' + i + '.webp';
  return { hero: pictured ? undefined : src(hero), detail: src(detail), pictured, lead,
    photos: source.photos.map((_, i) => src(i + 1)), portraits: source.portraits.map(src) };
}

export const guides: Record<string, string> = {
  huracan: 'Shop NOVITEC Huracán parts in Dubai. Choose your version to see its gallery and matching parts, or browse the full range below.',
  'huracan-evo': 'Choose your Huracán EVO by drivetrain and body style to see the NOVITEC build and parts for your car.',
  'huracan-base': 'Choose the LP 580-2 (RWD) or LP 610-4 (AWD) in Coupé or Spyder form to see the matching NOVITEC parts.',
  'huracan-performante': 'Choose the Huracán Performante Coupé or Spyder to see its NOVITEC gallery and parts.',
  'huracan-sterrato': 'Tell us your current wheel and tyre sizes and whether you plan to keep the factory ride height on your Sterrato.',
  'huracan-sto': 'For the STO, include a rear photo and any changes to the exhaust or diffuser so we can check the mounting points.',
  'huracan-tecnica': 'For the Tecnica, send a front and rear photo showing any carbon trim already fitted to the bumpers.',
  aventador: 'The Roadster has removable roof panels and its own rear deck. Start with the roof style for carbon parts. For wheels, check the hub as well. NOVITEC offers both centre-lock wheels and designs that recreate the look on a different mounting.',
  'aventador-coupe': 'Confirm the original bumper and front lift specification. A photo from ground level helps us identify the lower lip and check any existing attachments.',
  'aventador-roadster': 'For rear wings and luggage lids, send a rear view and a close-up of the original mounts. Include details of the hydraulic lift if you’re also ordering suspension parts.',
  'aventador-s': 'Check the wheel mounting and whether the car already has a rear wing. A rear photo helps us identify the mounts for a single or double wing.',
  'aventador-s-roadster': 'Include a photo of the deck behind the seats and the removable panels. The gallery shows an S Coupé, so use the Roadster references for the roof area.',
  'aventador-sv': 'Check the existing carbon around the side windows and engine cover. Tell us if the side intakes or rear wing have been replaced.',
  'aventador-sv-roadster': 'Send a photo of the roof panels and side windows. Check the side intake reference separately from the roof guide.',
  'aventador-svj': 'For exhaust parts, tell us whether the SVJ still has its original catalysts. Include the current rear system reference if it has already been changed.',
  'aventador-svj-roadster': 'Include the model year and a photo of the rear deck. The gallery shows an SVJ Coupé. Use the Roadster references for your car.',
  'aventador-ultimae': 'Specify Coupé or Roadster and include any changes to the rear spoiler mechanism. Check for roof restrictions on the scoop and engine cover parts.',
  urus: 'An ESTESO conversion changes the width of the arches. Choose your kit before settling on a wheel offset. For exhausts, the hybrid SE has its own rear system and X-pipe.',
  'urus-original': 'Confirm the bumper style and whether your Urus has a tow bar. If you already have ESTESO arches, include their reference when ordering additional panels.',
  'urus-performante': 'Check the body width before ordering spacers. The catalogue distinguishes between the standard arches and the wider ESTESO kit.',
  'urus-s': 'Tell us whether the car still has its original suspension. Include the current ride height if you’re considering a CAN-Tronic module.',
  'urus-se': 'For an exhaust order, confirm the hybrid SE and send a photo of the outlets. If you plan to fit ESTESO bodywork, include the diffuser specification too.',
  revuelto: 'For carbon fibre parts, send photos of the existing trim so we can check the finish and which pieces are already fitted.',
  temerario: 'Send the model year and factory equipment list with your part number. Include any changes to the exhaust or wheels.',
};

export const covers: Record<string, string> = { huracan: 'huracan-tecnica', 'huracan-evo': 'huracan-evo-coupe',
    'huracan-performante': 'huracan-performante-coupe', 'huracan-base': 'huracan-base-coupe',
    urus: 'urus-se', aventador: 'aventador-ultimae' };
