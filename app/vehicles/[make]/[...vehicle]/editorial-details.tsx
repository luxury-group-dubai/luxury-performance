import type { ReactNode } from 'react';

type PartLink = (handle: string, label: string) => ReactNode;

export const editorialDetails: Readonly<Partial<Record<string, (part: PartLink) => ReactNode>>> = {
  'ferrari/mondial': part => <>
    CAPRISTO lists two systems without catalytic converters. One uses {part('capristo-02fe05803001', 'a fixed exhaust path')} and the other has {part('capristo-02fe05803002', 'vacuum-operated valves')}. Check your Mondial’s original catalyst configuration with our Dubai team before choosing either system.
  </>,
  'ferrari/12cilindri/spider': part => <>
    For a change to the stance, the {part('novitec-ferrari-12cilindri-f5-012-31', 'sport spring set')} retains the original suspension, including the factory lift where fitted. Pair the visual comparison with a look at the {part('novitec-air-intake-front-fenders-carbon-12cilindri', 'front fender intakes')}. They sit where you can see the weave from the driver’s side as you approach the car.
  </>,
  'ferrari/296/speciale_a': part => <>
    The {part('novitec-ferrari-296-f1-296-28', 'stainless steel tailpipes')} and {part('novitec-ferrari-296-f6-296-23', 'side air inlet')} give you two different ways to pick up details in the bodywork. Check the outlet design against the existing surround and ask which finish is shown on the example car.
  </>,
  'ferrari/296/speciale': part => <>
    Compare the {part('novitec-ferrari-296-f5-296-31', 'sport spring set')} with the {part('novitec-ferrari-296-f5-296-30', 'hydraulic front lift and spring package')}. The second option brings the lift equipment into the same decision. Our Dubai team can check your factory specification before you choose between them.
  </>,
  'ferrari/296/gtb': part => <>
    The {part('novitec-ferrari-296-f6-296-54', 'rear spoiler')} follows the original profile of the GTB. For a change lower down, compare the {part('capristo-03fe13810006', 'carbon rear diffuser')} with the trim around the exhaust. A daylight photograph of your own car makes the contrast easier to judge.
  </>,
  'ferrari/296/gts': part => <>
    The {part('capristo-03fe13810007', 'three-piece engine bay cover')} is a good place to start when matching several surfaces at once. Compare its finish with the {part('novitec-ferrari-296-f6-296-54', 'rear spoiler')} and ask which sections of the factory trim remain visible once the covers are fitted.
  </>,
  'ferrari/458/italia': part => <>
    The {part('capristo-03fe00410021', 'carbon rear diffuser')} frames the area below the outlets. If you’re also changing the {part('novitec-ferrari-458-f1-458-20', 'exhaust system')}, give our Al Quoz team both part numbers so we can check the combination against your rear bumper.
  </>,
  'ferrari/458/spider': part => <>
    For a change in appearance, look at the {part('capristo-03fe00410021', 'carbon rear diffuser')} from a low rear angle. Before ordering, check whether the car still has its original bumper and whether the tips project beyond the surrounding trim.
  </>,
  'ferrari/458/speciale': part => <>
    Compare the finish of the {part('capristo-03fe00410020', 'rear diffuser')} with the {part('capristo-03fe00410014', 'front intake flaps')}. On a car with factory carbon already fitted, a close-up of the weave beside the painted bodywork is more useful than a full-car studio photograph.
  </>,
  'ferrari/458/speciale_aperta': part => <>
    The {part('novitec-ferrari-458-f1-458-65', 'fixed-sound exhaust')} is one option listed for the Speciale and Speciale Aperta. If you prefer to vary the sound, look at the valved entries in the catalogue and check which controls are included with each system.
  </>,
  'ferrari/488/pista': part => <>
    Look at the {part('capristo-03fe08710048lg', 'carbon rear wing')} and the {part('novitec-ferrari-488-f6-488-13', 'spoiler lip')} as two different ways of finishing the tail. A side view shows the change in height, while a photograph from above shows how much carbon you’ll see against the paint.
  </>,
  'ferrari/488/pista_spider': part => <>
    Start with the {part('capristo-03fe08710013', 'engine bonnet')} if the aim is to alter the view across the rear deck. For a smaller change along the trailing edge, compare the {part('novitec-ferrari-488-f6-488-13', 'spoiler lip')} with the profile of the original panel.
  </>,
  'ferrari/488/gtb': part => <>
    The {part('capristo-03fe08710010', 'side intake panel')} picks out a small area behind the door. The {part('capristo-03fe08710050', 'side sills')} carry the finish along a much longer line between the wheels. Consider them in profile before deciding which surface to change first.
  </>,
  'ferrari/488/spider': part => <>
    From the side, the {part('novitec-ferrari-488-f6-488-05', 'rear wing')} changes the silhouette above the tail. The {part('novitec-ferrari-488-f6-488-50', 'side air outlets')} draw attention to the edges of the rear bodywork. Ask how each piece meets the original trim on your Spider.
  </>,
  'ferrari/812/gts': part => <>
    The {part('novitec-ferrari-812-f6-812-30', 'rear spoiler lip')} sits along the trailing edge of the GTS. If you’re considering a change at the other end too, check the {part('novitec-ferrari-812-f6-812-20', 'front spoiler lip')} against the clearance available at the entrance to your garage.
  </>,
  'ferrari/812/superfast': part => <>
    For the {part('novitec-ferrari-812-f4-812-22', 'NF11 wheel set')}, confirm the mounting arrangement as well as the dimensions. The {part('novitec-ferrari-812-f4-812-70', 'NF9 wheels')} offer another spoke pattern to compare against the colour of the brake calipers and the finish on the side trim.
  </>,
  'ferrari/f8/tributo': part => <>
    Compare the {part('novitec-cover-engine-bonet-f8', 'engine bonnet cover')} with the {part('novitec-rearspoiler-lip-f8', 'rear spoiler lip')} in a single view. Ask which surfaces each part covers, particularly if you want to preserve a strip of paint between the engine bay and the tail.
  </>,
  'ferrari/f8/spider': part => <>
    The {part('capristo-03fe12310009', 'engine bonnet top cover')} and {part('novitec-rearspoiler-lip-f8', 'rear spoiler lip')} draw attention to different parts of the deck. A photograph taken just above the roofline will help our team confirm which top cover matches your existing panels.
  </>,
  'ferrari/f12/tdf': part => <>
    The {part('novitec-ferrari-f12-f5-222-03', 'sport springs')} are one way to change the relationship between the body and the wheels. Before ordering, let our Al Quoz team know whether the suspension is original and whether the car has a front lift.
  </>,
  'ferrari/f12/berlinetta': part => <>
    For an N-LARGO conversion, the {part('novitec-ferrari-f12-f6-222-45', 'N-LARGO bonnet air intakes')} sit high enough to catch the light from above. If your aim is to change the outline of the car instead, the {part('novitec-ferrari-f12-f6-222-26', 'rear spoiler lip')} adds a detail along the boot edge.
  </>,
  'ferrari/roma/coupe': part => <>
    Look at the {part('novitec-ferrari-roma-f6-333-68', 'rear wing cover')} from above and the {part('capristo-03fe13010002', 'diffuser')} from a lower angle. The first changes a single surface on the boot, while the second affects how the outlets sit visually against the bumper.
  </>,
  'ferrari/roma/spider': part => <>
    At the rear, the {part('novitec-ferrari-roma-f1-333-33', 'tailpipe set')} includes a mesh insert. Ask our team to compare the insert with your existing bumper and the {part('novitec-ferrari-roma-f6-333-65', 'spoiler lip')} if you’re planning a coordinated finish across the tail.
  </>,
  'ferrari/sf90/stradale': part => <>
    Compare the {part('novitec-cover-engine-bay-visible-carbon-coupe-ferrari-sf90', 'engine bay cover')} with the {part('novitec-roofspoiler-visible-carbon-coupe-only-ferrari-sf90', 'roof spoiler')}. They sit on different planes, so the same carbon finish can look quite different in direct sunlight. Ask for detail images taken from the same angle.
  </>,
  'ferrari/sf90/spider': part => <>
    The {part('novitec-cover-engine-bay-visible-carbon-spider-ferrari-sf90', 'engine bay cover')} and {part('novitec-cover-boot-lid-visible-carbon-spider-ferrari-sf90', 'boot lid cover')} are listed separately. Use the boundaries of the panels on your own Spider to decide where you want the weave to end and the original paint to show.
  </>,
  'lamborghini/aventador/ultimae': part => <>
    Look at the {part('novitec-lamborghini-aventador-l6-111-25', 'side window intakes')} and {part('novitec-lamborghini-aventador-l6-111-69', 'air intake')} in profile. Before specifying either, ask us to check which panels the kit includes and whether the configuration is intended for your roof and existing trim.
  </>,
  'lamborghini/aventador/svj': part => <>
    The {part('capristo-02la01303018', 'configurable tailpipes')} give you a way to change the appearance of the outlets. Check the silencer connection and the finish of the trim immediately around the tips before selecting your configuration.
  </>,
  'lamborghini/aventador/svj_roadster': part => <>
    Start with the {part('novitec-lamborghini-aventador-l6-111-25', 'side window intakes')} and check the edges against the existing trim. Our Dubai team can compare the part number with photographs of your Roadster and confirm what comes in the set.
  </>,
  'lamborghini/aventador/s': part => <>
    The {part('novitec-lamborghini-aventador-l6-111-65', 'front spoiler lip')} sits low across the nose. The {part('novitec-lamborghini-aventador-l6-111-68', 'side panels')} carry that line back along the doors. If the car has already been lowered, discuss the lip and ride height together before ordering.
  </>,
  'lamborghini/aventador/s_roadster': part => <>
    The {part('novitec-lamborghini-aventador-l6-111-43', 'Roadster roof air guide')} sits close to the transition between the open cabin and the rear bodywork. Compare it with the {part('novitec-lamborghini-aventador-l6-111-25', 'side window intakes')} to see how much of that area you want to pick out.
  </>,
  'lamborghini/aventador/sv': part => <>
    At the rear, the {part('novitec-lamborghini-aventador-l6-111-82', 'wing')} and {part('novitec-lamborghini-aventador-l6-111-77', 'extended side intake')} affect the profile at different heights. Check the exact wing specification against the equipment already on your SV before choosing any additional aero pieces.
  </>,
  'lamborghini/aventador/sv_roadster': part => <>
    Compare the {part('novitec-lamborghini-aventador-l6-111-78', 'roof air guide')} with the {part('novitec-lamborghini-aventador-l6-111-77', 'extended side intake')} from behind the doors. For an SV Roadster with existing carbon, send a close photograph of the adjoining panel so our team can help check the finish.
  </>,
  'lamborghini/aventador/coupe': part => <>
    The {part('novitec-lamborghini-aventador-l6-111-25', 'side window intakes')} extend the detail beside the glass, while the {part('novitec-lamborghini-aventador-l6-111-33', 'side air intakes')} sit lower on the body. A three-quarter view shows how the two areas line up with the original door panels.
  </>,
  'lamborghini/aventador/roadster': part => <>
    The {part('novitec-lamborghini-aventador-l6-111-43', 'roof air guide')} is listed for the Roadster. Check the finish against the {part('novitec-lamborghini-aventador-l6-111-25', 'side window intakes')} if you’re planning to change both. Our team can help identify which panels remain original around the roof mounts.
  </>,
  'lamborghini/huracan/evo': part => <>
    The {part('novitec-lamborghini-huracan-l6-222-76', 'front spoiler for rear-wheel drive cars')} illustrates why that distinction matters. The {part('novitec-lamborghini-huracan-l6-222-70', 'front strut')} excludes the rear-wheel drive version. Confirm the drivetrain before using either reference in a parts enquiry.
  </>,
  'lamborghini/huracan/performante': part => <>
    The {part('novitec-lamborghini-huracan-l6-222-65', 'roof intake')} excludes the Spyder. For a change at the back of the car, the {part('novitec-lamborghini-huracan-l6-222-64', 'rear wing attachment')} is a separate listing. Check it against the existing wing and your exact body style before ordering.
  </>,
  'lamborghini/huracan/sto': part => <>
    The {part('novitec-lamborghini-huracan-l1-222-31', 'carbon and stainless steel tailpipes')} change the finish immediately around the outlets. The {part('novitec-lamborghini-huracan-l6-222-25', 'side panels')} introduce a longer detail along the body. Ask for close photographs if you’re matching an existing carbon package.
  </>,
  'lamborghini/huracan/sterrato': part => <>
    The {part('novitec-lamborghini-huracan-l4-222-07', 'NL5 wheels')} have a centre-lock look. Check the actual mounting arrangement and the sizes for each axle before selecting a finish. For an upper body detail, the {part('novitec-lamborghini-huracan-l6-222-73', 'rear wing')} is also listed for the Sterrato.
  </>,
  'lamborghini/huracan/tecnica': part => <>
    Compare the {part('novitec-lamborghini-huracan-l6-222-25', 'side panels')} with the original lower edge of the doors. If sound is the priority, listen to a Tecnica with the {part('novitec-lamborghini-huracan-l1-222-52', 'valved exhaust')} and check which other exhaust components were fitted for the recording.
  </>,
  'lamborghini/huracan/base': part => <>
    The {part('novitec-lamborghini-huracan-l4-222-05', 'NL5 wheels')} give the Huracán a centre-lock look. Ask our team to check the mounting hardware and front and rear sizes against your particular LP specification before choosing tyres or adding spacers.
  </>,
  'lamborghini/urus/se': part => <>
    The {part('novitec-lamborghini-urus-l6-333-26', 'rear diffuser')} and {part('novitec-lamborghini-urus-l6-333-25', 'rear spoiler')} sit at opposite ends of the tailgate view. For a more understated change along the doors, the {part('novitec-urus-l6-333-93', 'side panels')} follow the original profile of the SE.
  </>,
  'lamborghini/urus/performante': part => <>
    The {part('novitec-urus-l6-333-87', 'primed bonnet')} gives you a starting point for a painted finish. At the other end of the car, compare the {part('novitec-urus-l6-333-56', 'roof spoiler')} with the shape of the existing upper tailgate trim.
  </>,
  'lamborghini/urus/s': part => <>
    Compare the {part('novitec-urus-l6-333-88', 'carbon bonnet')} with the {part('novitec-urus-l6-333-87', 'primed bonnet')} before deciding where to carry the paint colour. Discuss the finish with the workshop at the same time as the parts so the quote covers both stages.
  </>,
  'lamborghini/urus/original': part => <>
    Compare the two references directly. There’s a {part('l6-333-99', 'diffuser for cars with a tow bar')} and a {part('l6-333-73', 'separate version for cars without one')}. If the bumper was changed previously, send us a photo of the lower mounting area.
  </>,
  'mclaren/570s/coupe': part => <>
    The {part('novitec-mclaren-570s-c6-570-17', 'air intake')} and {part('novitec-mclaren-570s-c6-570-11', 'side panels')} pick out details above and below the door line. Ask our team which surfaces they cover if your car already has a factory exterior carbon package.
  </>,
  'mclaren/570s/spider': part => <>
    Check the {part('novitec-mclaren-570s-c6-570-18', 'side intake cover')} against the existing aperture in the rear quarter. If you plan to extend the same finish along the bottom edge of the car, compare it with the {part('novitec-mclaren-570s-c6-570-11', 'side panel set')}.
  </>,
  'mclaren/600lt/coupe': part => <>
    The {part('novitec-mclaren-600lt-c6-600-10', 'air intake')} is a useful reference when comparing the Coupé and Spider catalogues. Before ordering, check the exact panel it replaces and whether any existing trim around the opening will remain visible.
  </>,
  'mclaren/600lt/spider': part => <>
    For a visual change, compare the {part('novitec-mclaren-600lt-c4-600-82', 'MC3 wheel and tyre set')} with the {part('novitec-mclaren-600lt-c4-600-92', 'MC4 package')}. Look at the two designs from the side with the brake calipers visible. Check the tyre specification for each axle before ordering.
  </>,
  'mclaren/720s/coupe': part => <>
    The {part('novitec-mclaren-720s-c6-720-33', 'roof scoop')} is listed for the Coupé. Compare its finish with the {part('novitec-mclaren-720s-c6-720-17', 'centre intake cover')} in a view looking down the length of the car. That angle shows where each piece meets the surrounding paint.
  </>,
  'mclaren/720s/spider': part => <>
    Take a look at the {part('novitec-mclaren-720s-c6-720-57', 'side intakes')} and the {part('novitec-mclaren-720s-c6-720-54', 'exhaust tailpipe cover')}. Both are visible in a rear three-quarter view, but they meet different surfaces. Our team can help match the finish of any existing trim.
  </>,
  'mclaren/750s/coupe': part => <>
    Use the {part('novitec-mclaren-750s-c6-750-64', 'ten-piece side intake set')} as a reference when comparing the upper and lower sections. The {part('novitec-mclaren-750s-c6-750-61', 'side panels')} are a separate item, so check which surfaces you want covered before asking for a package price.
  </>,
  'mclaren/750s/spider': part => <>
    The {part('novitec-mclaren-750s-c6-750-84', 'six-piece side intake set')} is the starting point for the Spider. Compare the finish with the {part('novitec-tailpipes-black-carbon-mclaren-750s', 'carbon-covered tailpipes')} if you want a matching detail at the centre of the rear bumper.
  </>,
  'mclaren/765lt/coupe': part => <>
    The {part('novitec-mclaren-720s-c6-720-33', 'roof scoop')} is specific to the fixed roof. Look at the {part('novitec-mclaren-720s-c6-720-52', 'side air intakes')} in the same light to compare the finish across the upper bodywork before choosing both pieces.
  </>,
  'mclaren/765lt/spider': part => <>
    Compare the {part('novitec-mclaren-720s-c6-720-57', 'side air intakes')} with the {part('novitec-mclaren-720s-c6-720-13', 'trunk lid intakes')}. They are sold separately, so check which set is visible from the angle you have in mind before choosing the finish.
  </>,
  'mclaren/artura/coupe': part => <>
    The {part('novitec-mclaren-artura-c6-200-73', 'rear wing')} and {part('novitec-mclaren-artura-c6-200-74', 'spoiler lip')} offer two different profiles for the tail. Compare each with the height of the original deck and ask which mounting points the installation uses before settling on one.
  </>,
  'mclaren/artura/spider': part => <>
    If the visual change matters as much as the sound, look at the {part('novitec-mclaren-artura-c1-200-40', 'carbon tailpipes')} alongside the {part('novitec-mclaren-artura-c6-200-76', 'rear diffuser')}. Check the connections on your current silencer before deciding on a different outlet finish.
  </>,
  'rolls_royce/cullinan/series_ii': part => <>
    Start with the {part('spofec-overdose-s2-widebody-kit-rolls-royce-cullinan-series-ii', 'OVERDOSE S2 widebody kit')} and establish which exterior panels are included. The {part('spofec-rearspoiler-visible-carbon-rolls-royce-cullinan-series-ii', 'rear spoiler')} also has its own listing. Check the contents of the package before ordering any additional pieces separately.
  </>,
  'rolls_royce/cullinan/series_i': part => <>
    Compare the {part('spofec-aerodynamics-overdose-kit-pu-rim-cullinan-series-i', 'OVERDOSE')} and {part('spofec-aerodynamics-overdose-s-kit-pu-rim-cullinan-series-i', 'OVERDOSE S')} packages against your original panels. Ask for the contents of each set and the wheel dimensions used on the photographed car before deciding on the width and finish.
  </>,
  'rolls_royce/ghost/ii_series_ii': part => <>
    The {part('novitec-spofec-carbon-fibre-front-bumper-r6-111-51', 'SPOFEC front bumper')} and {part('novitec-spofec-carbon-fibre-side-panel-set-r6-111-42', 'carbon fibre side panels')} are separate entries. Ask which pieces will carry the body colour and which areas can remain exposed carbon when planning the finish with your workshop.
  </>,
  'rolls_royce/ghost/ii': part => <>
    Look at the edge of the {part('novitec-spofec-carbon-fibre-front-bumper-r6-111-41', 'front bumper')} alongside the {part('novitec-spofec-carbon-fibre-side-panel-set-r6-111-42', 'side panels')}. A side view at the height of the wheel centres makes it easier to see how the two pieces follow the line beneath the doors.
  </>,
  'rolls_royce/ghost/series_ii': part => <>
    For the SP3 design, compare the {part('novitec-spofec-sp3-individual-wheel-r4-111-05', 'individual wheel')} with the {part('novitec-spofec-sp3-wheel-and-tyre-set-r4-111-55', 'wheel and tyre set')}. If you need just one, include the axle position and the existing wheel markings so we can identify the correct reference.
  </>,
  'rolls_royce/ghost/original': part => <>
    Start by comparing the {part('novitec-spofec-sp2-wheel-and-tyre-set-r4-111-50', 'SP2')} and {part('novitec-spofec-sp4-wheel-and-tyre-set-r4-111-73', 'SP4 wheel and tyre sets')}. The spoke pattern changes how much of the brake assembly you see. Ask which tyre sizes are included when comparing package prices.
  </>,
  'rolls_royce/phantom/original': part => <>
    Compare the {part('novitec-spofec-carbon-fibre-front-bumper-r6-222-01', 'SPOFEC front bumper')} and {part('novitec-spofec-carbon-fibre-rear-bumper-r6-222-04', 'rear bumper')} with the original sill line. The {part('novitec-spofec-carbon-fibre-side-panel-set-r6-222-03', 'side panel set')} is listed separately, so check the correct length for your wheelbase before planning all three pieces together.
  </>,
  'rolls_royce/phantom/series_ii': part => <>
    The {part('novitec-spofec-carbon-fibre-side-panel-set-r6-222-03', 'carbon side panels')} change a long stretch of the lower body. For a smaller accent, the {part('novitec-spofec-carbon-fibre-rear-spoiler-lip-r6-222-05', 'rear spoiler lip')} follows the boot edge. Decide which panels you’d like to keep in the original paint before requesting a finishing quote.
  </>,
  'rolls_royce/spectre': part => <>
    Put the {part('spofec-complete-set-wheels-tyres-sp2-solid-colors-10-0j-x-24j-with-295-30-r24-spectre', 'SP2 wheels')} and {part('spofec-complete-set-wheels-tyres-sp4-solid-colors-10-0j-x-24j-with-295-30-r24-spectre', 'SP4 wheels')} side by side and look at how much space each design leaves between the spokes. Check the specifications for the front and rear axles before settling on the colour.
  </>,
  'ferrari/849_testarossa': part => <>
    Start with the {part('novitec-ferrari-849-testarossa-f1-849-11', 'valved system')}, then compare the {part('novitec-ferrari-849-testarossa-f1-849-55', 'gloss carbon')} and {part('novitec-ferrari-849-testarossa-f1-849-50', 'stainless steel tailpipes')}. Ask our team to confirm which outlet reference accompanies your chosen system and which visible surfaces will change.
  </>,
  'ferrari/amalfi': part => <>
    The {part('novitec-ferrari-amalfi-f1-333-70', 'tailpipe set')} is listed separately from the {part('novitec-ferrari-amalfi-f1-333-51', 'valved exhaust')}. If you’re considering both, tell us which rear trim is already on the car so we can check the combination and quote for the right fittings.
  </>,
  'ferrari/daytona_sp3': part => <>
    The {part('novitec-ferrari-daytona-sp3-f1-999-10', 'valved exhaust')} is one starting point for the V12. For a change in profile, compare the {part('novitec-ferrari-daytona-sp3-f4-999-81', 'NF12')} and {part('novitec-ferrari-daytona-sp3-f4-999-30', 'NF9 wheels')} against the original wheel arches and note the sizes for both axles.
  </>,
  'ferrari/purosangue': part => <>
    For carbon bodywork, compare the {part('capristo-03fe144010001', 'three-piece front spoiler')} with the {part('capristo-03fe144010002', 'rear diffuser')}. Confirm which bumper is on your Purosangue first. An ESTESO conversion has its own references, and a photograph of the arches helps identify the package.
  </>,
  'ferrari/599': part => <>
    The {part('capristo-02fe02703001', 'CAPRISTO package')} lists the valve-controlled muffler and additional pipes together. Ask us to check the intended use of each component and whether there’s an option that retains the equipment on your 599.
  </>,
  'mclaren/620r': part => <>
    The {part('mclaren-570s-valved-exhaust', 'F1 race system')} is listed for the 570S and 620R. Share the specifications of any existing exhaust work and the noise limits for your track event when discussing the package with our team.
  </>,
  'mclaren/675lt': part => <>
    The {part('capristo-02ml11103001', 'CAPRISTO package')} includes downpipes as well as the rear muffler. If you want to keep the existing front sections, ask our Dubai team to check whether a separate rear assembly is available for your car.
  </>,
  'audi/r8': part => <>
    The {part('capristo-10au00810009', 'front spoiler and fins kit')} groups the pieces around the nose. At the other end of the car, check the {part('capristo-03au00810011', 'carbon rear diffuser')} against your exhaust outlet layout. The generation and bumper specification matter for both selections.
  </>,
  'porsche/911': part => <>
    For example, {part('techart-front-spoiler-i-for-porsche-911-991-1', 'TECHART Front Spoiler I')} is listed here for the 991.1. The {part('gintani-porsche-992-gt3-gt3rs', 'Gintani exhaust')} carries a different application for the 992 GT3 and GT3 RS. Read the generation and trim together before choosing a part.
  </>,
  'porsche/cayenne': part => <>
    The {part('techart-front-spoiler-i-for-porsche-cayenne-e3-1-e3-2', 'TECHART front spoiler')} lists the E3.1 and E3.2. Use the individual configuration for your bumper and send us a front three-quarter photo if the car already has a SportDesign package or other styling changes.
  </>,
  'jaguar/f_type': part => <>
    Compare the {part('capristo-02ja02803023', 'electronic valve system')} with the {part('capristo-02ja02803031', 'vacuum-operated system')}. If you’re also considering the sports catalyst options, check that the cell count and drivetrain are shown together on the configuration you choose.
  </>,
  'lamborghini/temerario': part => <>
    Compare the {part('novitec-lamborghini-temerario-l4-555-10', 'NL5')}, {part('novitec-lamborghini-temerario-l4-555-30', 'NL6')} and {part('novitec-lamborghini-temerario-l4-555-50', 'NL7 wheels')} in the same finish. All three have a centre-lock look. Have our team confirm the mounting hardware and the dimensions for each axle before choosing tyres.
  </>,
  'lamborghini/revuelto': part => <>
    The {part('novitec-stainless-steel-tailpipes-set-black-revuelto', 'stainless steel tailpipes')} and the {part('novitec-rearwing-revuelto', 'rear spoiler')} both sit high in the rear view. If sound is the priority, start instead with the {part('novitec-power-optimized-exhaust-system-with-flap-regulation-stainless-steel-heat-protected-revuelto', 'valved exhaust')} and confirm which outlets it uses.
  </>,
};

