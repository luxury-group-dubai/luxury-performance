// File numbers follow NOVITEC's own galleries. Source URLs are recorded with the WebPs.
type Build = { hero: number; detail: number; lead: string; count?: number; portraits?: number[] };
const builds: Record<string, Build> = {
  'sf90-stradale': { hero: 1, detail: 5, portraits: [5, 8], lead: 'Yellow brake calipers show through the black spokes on this red SF90 Stradale. A strip of carbon runs back from the front wheel along the sill.' },
  'sf90-spider': { hero: 6, detail: 8, portraits: [5, 8], lead: 'With the roof down, the yellow Spider has a low, uninterrupted profile. The dark wheels pick up the black trim around the windscreen and rear deck.' },
  '812-superfast': { hero: 4, detail: 5, portraits: [5, 8], lead: 'The side view of the yellow Superfast shows the proportions best. The bonnet stretches well past the front wheels, with a short sweep of glass over the rear axle.' },
  '812-competizione': { hero: 1, detail: 5, portraits: [5, 8], lead: 'Follow the red stripe over the roof to the slatted rear deck. The side view shows how the dark forged wheels sit under the arches of this grey 812 Competizione.' },
  '812-competizione-a': { hero: 2, detail: 6, portraits: [5, 8], lead: 'The open cockpit and twin buttresses distinguish this green 812 Competizione A. The side view shows the wheel clearance, with a closer look at the front wheel and brake caliper below.' },
  '812-gts': { hero: 1, detail: 5, portraits: [5, 8], lead: 'The red GTS pairs an open cockpit with a pair of sculpted buttresses. The rear three-quarter view shows where they meet the deck above the tail lights.' },
  'f8-tributo': { hero: 1, detail: 7, portraits: [4, 7], lead: 'On this dark F8 Tributo, the carbon details almost disappear in shadow. The light across the rear bumper brings out the edges of the diffuser and the round exhaust outlets.' },
  'f8-spider': { hero: 2, detail: 8, portraits: [5, 8], lead: 'Viewed from above, the open cockpit and engine cover give the F8 Spider its shape. A dark finish carries across the wheels and lower bodywork.' },
  '296-gtb': { hero: 4, detail: 8, portraits: [5, 8], lead: 'On the red GTB, the deep side intake starts just behind the door. Dark trim along the sill draws the eye back to the rear wheel.' },
  '296-gts': { hero: 4, detail: 5, portraits: [5], lead: 'This silver GTS is photographed with its roof down. The side view shows how closely the tyres sit beneath the arches, a useful reference when choosing wheels and springs together.' },
  '296-speciale': { hero: 6, detail: 5, portraits: [5, 8], lead: 'The yellow Speciale carries a dark stripe down the centre of the bonnet. Around the nose, the contrasting lower edge makes the shape of the front bumper particularly clear.' },
  '458-italia': { hero: 3, detail: 4, portraits: [4, 5], lead: 'Black wheels against white paint give this 458 Italia its contrast. From the rear, the three central exhaust outlets sit between the two sides of the diffuser.' },
  '458-spider': { hero: 5, detail: 3, count: 7, lead: 'The yellow 458 Spider pairs a dark cabin with matching wheels. Follow the bodywork behind the seats to see where the roof folds away.' },
  '458-speciale': { hero: 7, detail: 8, lead: 'The 458 Speciale has its own front and rear bodywork. From behind, the two exhaust outlets sit high on either side of the diffuser.' },
  '458-speciale-aperta': { hero: 3, detail: 2, count: 6, lead: 'The white stripe on this blue Speciale Aperta runs across the bonnet and continues behind the open cabin. The rear view shows how the engine cover differs from the fixed-roof Speciale.' },
  '488-gtb': { hero: 3, detail: 6, lead: 'The broad side intakes frame the rear wheels on this yellow 488 GTB. The low front view shows how the lower lip follows the two openings in the bumper.' },
  '488-spider': { hero: 6, detail: 8, lead: 'Set against the water, the yellow Spider shows its side profile with the roof down. The dark wheels stand out against the sweep of the rear arches.' },
  '488-pista': { hero: 1, detail: 3, lead: 'The contrast between silver paint and dark trim makes the Pista’s lower bodywork easy to follow, from the front splitter to the cutaway behind the rear wheel.' },
  'roma': { hero: 1, detail: 5, portraits: [5, 8], lead: 'On this blue Roma, the long bonnet flows into a low roofline. The side profile shows how the wheels sit within the arches on the finished car.' },
  'roma-spider': { hero: 4, detail: 5, portraits: [8], lead: 'The open Roma Spider has a broad rear deck behind the seats. The dark paint gives the grille and lower trim a more subtle finish.' },
  'f12-berlinetta': { hero: 4, detail: 3, lead: 'On the yellow Berlinetta, the front wing channels air from the bonnet along the door. Seen side-on, that line continues towards the rear wheel.' },
  'f12-tdf': { hero: 5, detail: 2, count: 6, lead: 'Look just behind the front wheel on the blue F12tdf. The openings in the wing and the shape of the sill distinguish it from the Berlinetta.' },
  '849-testarossa': { hero: 1, detail: 5, lead: 'On the black 849 Testarossa, the silver wheels stand out first. The rear three-quarter view shows the shape of the tail and the space around the exhaust outlets.' },
  amalfi: { hero: 4, detail: 8, portraits: [5], lead: 'The grey Amalfi sits on bright multi-spoke wheels. The side view is a useful starting point for comparing the front and rear wheel sizes and the gap above each tyre.' },
  'daytona-sp3': { hero: 4, detail: 5, portraits: [5, 8], lead: 'The dark finish on this Daytona SP3 brings out the curves of the front wings. From the rear, the horizontal slats frame the central exhaust outlets.' },
  'gtc4-lusso': { hero: 4, detail: 5, portraits: [5, 8], lead: 'The GTC4Lusso carries its roofline almost to the tailgate. The rear view shows how the exhaust outlets sit beneath the paired tail lights.' },
  purosangue: { hero: 7, detail: 5, portraits: [5, 8], lead: 'See the Purosangue from wheel height, then from above. The wider arches on the ESTESO build change how the wheels sit in relation to the body.' },
};

export const programmes: Record<string, { name: string; question: string; fitment: string }> = {
  sf90: { name: 'SF90', question: 'Can I use Stradale parts on an SF90 Spider?', fitment: 'The Spider has a retractable roof and a different rear deck. Check the exact version on the listing before ordering rear panels, spoilers or engine covers.' },
  '812': { name: '812', question: 'Which 812 bodywork fits my car?', fitment: 'Choose your exact edition before ordering rear panels or roof trim. The Competizione has a fixed roof and the Competizione A has a removable roof panel. Check the part number against your edition even if the part looks similar to one for the Superfast or GTS.' },
  f8: { name: 'F8', question: 'Are the F8 Tributo and Spider rear panels interchangeable?', fitment: 'The fixed roof and folding hardtop use different rear panels. For a spoiler or engine cover, match the listing to the body style and send us a photo of any existing carbon trim.' },
  '296': { name: '296', question: 'Which 296 version should I choose?', fitment: 'Choose GTB or GTS for the standard car. The Speciale and open-top Speciale A have their own listings. Check the front bumper and camera openings before choosing a lip.' },
  '458': { name: '458', question: 'Does a part for the Italia fit a 458 Speciale?', fitment: 'The Speciale and Speciale Aperta have different exhaust outlets and bumper shapes from the Italia and Spider. Check the application on each listing before combining parts.' },
  '488': { name: '488', question: 'How do I choose between the 488 and Pista catalogues?', fitment: 'Start with the exact version on your registration. The Pista has its own aerodynamic parts, and rear bodywork also depends on whether your car has a folding roof.' },
  roma: { name: 'Roma', question: 'What changes between the Roma Coupé and Spider?', fitment: 'The Spider’s folding roof changes the shape of the rear deck. Check spoiler fitment against the body style and confirm whether your car has a factory lift before ordering springs.' },
  f12: { name: 'F12', question: 'Do Berlinetta upgrades fit the F12tdf?', fitment: 'Look for an explicit F12tdf application. The front wings and bumpers differ from the Berlinetta. For suspension, also check whether the factory lift is fitted.' },
  '849_testarossa': { name: '849 Testarossa', question: 'What should I check when ordering exhaust tips?', fitment: 'Choose the exhaust system first, then match the tailpipes to its outlets. Send our team the reference numbers together so we can check the combination and finish.' },
  purosangue: { name: 'Purosangue', question: 'Do I need the ESTESO widebody for these upgrades?', fitment: 'You can order individual upgrades for a standard Purosangue. The ESTESO arches change the clearance at the wheels, so check the body specification before choosing offsets or spacers.' },
  amalfi: { name: 'Amalfi', question: 'Does the factory lift affect spring selection?', fitment: 'Check whether your Amalfi has the factory lift before choosing lowering springs. Share your tyre sizes and any existing spacers so we can check clearance at the same time.' },
  daytona_sp3: { name: 'Daytona SP3', question: 'How do I specify a wheel set for my Daytona SP3?', fitment: 'Compare the front and rear wheel dimensions separately. Ask us to check the tyre sizes and confirm whether tyres are included in the selected set.' },
  gtc4_lusso: { name: 'GTC4Lusso', question: 'Which GTC4Lusso exhaust fits my car?', fitment: 'Tell us whether you have the V12 or the GTC4Lusso T. The engine and factory exhaust configuration determine which components to order.' },
};

export function buildPhotos(model: string, body?: string) {
  const key = (model === 'roma' && body === 'coupe' ? model : [model, body].filter(Boolean).join('-')).replaceAll('_', '-');
  const build = builds[key];
  if (!build) return;
  const src = (index: number) => '/images/novitec-ferrari/' + key + '-' + index + '.webp';
  return {
    hero: src(build.hero), detail: src(build.detail), lead: build.lead,
    portraits: build.portraits?.map(src),
    photos: Array.from({ length: build.count ?? 8 }, (_, i) => src(i + 1)),
  };
}
