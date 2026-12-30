import Image from 'next/image';
import Link from 'next/link';
import { supplierVehicleHref } from '@/lib/shop/routes';
import { novitecListedVariants } from '@/lib/shop/novitec-variants';
import s from '../catalogue.module.css';

type Advice = { intro: string; question: string; answer: string };
type Overview = Advice & { photo: string; alt: string; guide: string };

// A model page helps compare versions. Each version page deals with a decision
// specific to that car, alongside its existing build photography.
const overviews: Record<string, Overview> = {
  '12cilindri': {
    intro: 'Compare NOVITEC V12 exhausts, carbon fibre and forged wheels for the Ferrari 12Cilindri Coupé and Spider.',
    photo: '/images/novitec-stories/12cilindri-original-3.jpg', alt: 'Silver NOVITEC Ferrari 12Cilindri Coupé in profile',
    guide: 'On the 12Cilindri, the exhaust you choose determines which tips you can use. Decide whether to keep the Ferrari outlets before comparing finishes. For carbon fibre, the front camera and the shape of the rear deck matter as much as the model year.',
    question: 'Do I need the N-LARGO conversion to buy carbon fibre parts?',
    answer: 'No. Both standard body styles have their own selection of parts. The limited N-LARGO conversion uses wider bodywork and a different wheel setup.',
  },
  '296': {
    intro: 'Compare NOVITEC exhausts, tailpipes and carbon parts for the Ferrari 296 GTB, GTS, Speciale and Speciale A.',
    photo: '296-gtb-6', alt: 'Rear view of a red NOVITEC Ferrari 296 GTB',
    guide: 'The central exhaust outlet is the easiest place to see how the 296 versions differ. On the GTB and GTS you can change the surround and insert. The Speciale and Speciale A have their own twin and triple outlet designs.',
    question: 'Which 296 parts should I compare before ordering a front lip?',
    answer: 'Match the bumper to the GTB and GTS range or the Speciale range first. Send a straight-on photo showing the camera and the lower edge if your bumper already has carbon pieces fitted.',
  },
  '458': {
    intro: 'Find NOVITEC exhausts and suspension for the Ferrari 458 Italia, Spider, Speciale and Speciale Aperta.',
    photo: '458-italia-6', alt: 'White NOVITEC Ferrari 458 Italia with three central outlets',
    guide: 'Look at the rear bumper before comparing 458 exhausts. The Italia and Spider have three central outlets. The Speciale and Speciale Aperta place one outlet on each side, and use a different pair of rear exhaust options.',
    question: 'Are the spring sets the same across the 458 range?',
    answer: 'NOVITEC lists separate spring references for the Italia and Spider group and the Speciale models. Check your version and whether the car has a front lift before comparing prices.',
  },
  '488': {
    intro: 'Compare NOVITEC exhausts, wheels and aero for the Ferrari 488 GTB, Spider, Pista and Pista Spider.',
    photo: '488-gtb-1', alt: 'Yellow NOVITEC Ferrari 488 GTB with forged wheels',
    guide: 'For a 488 exhaust, start with the GTB or Pista specification. For bodywork, the roof also matters. A Pista Spider shares its exhaust choices with the Pista, but the folding roof changes what fits around the engine cover.',
    question: 'Why are there two listings for the same 488 wheel design?',
    answer: 'The NF12, for example, comes in two front and rear combinations. The smaller set pairs 20-inch fronts with 21-inch rears. The larger one pairs 21-inch fronts with 22-inch rears.',
  },
  '812': {
    intro: 'Explore NOVITEC exhausts, forged wheels and suspension for the Ferrari 812 Superfast, GTS, Competizione and Competizione A.',
    photo: '812-superfast-1', alt: 'Yellow NOVITEC Ferrari 812 Superfast viewed from the front',
    guide: 'Select your 812 edition first. The Superfast and GTS share rear exhaust options. Both Competizione versions have separate catalogues for their X-pipes, catalysts, wheels and suspension. Check whether your car has a petrol particulate filter (OPF) before choosing catalysts.',
    question: 'How do I know if my 812 has an OPF?',
    answer: 'Ask your workshop to confirm the factory exhaust specification and check what is still fitted. NOVITEC lists separate catalyst sets for cars with and without the filter.',
  },
  f8: {
    intro: 'Compare NOVITEC valved exhausts, carbon fibre and lowering options for the Ferrari F8 Tributo and Spider.',
    photo: 'f8-tributo-6', alt: 'Rear view of the NOVITEC Ferrari F8 Tributo',
    guide: 'The Tributo and Spider share a choice of valved and fixed exhausts. At the rear, compare the tailpipes against the diffuser already on your car. Check the body style again before selecting trim above the engine.',
    question: 'What should I check before lowering an F8?',
    answer: 'Measure clearance at your front lip and check whether your car has a lift system. Compare the sport spring set with the hydraulic adjustment options if you regularly use steep ramps.',
  },
  f12: {
    intro: 'Compare NOVITEC V12 exhausts, X-pipes and suspension parts for the Ferrari F12 Berlinetta and F12tdf.',
    photo: 'f12-berlinetta-1', alt: 'Yellow NOVITEC Ferrari F12 Berlinetta',
    guide: 'The Berlinetta and F12tdf share exhaust options, including the centre X-pipe. Their wings and bumpers differ, so switch to the exact car before choosing a front lip, side panels or suspension.',
    question: 'Can I use a Berlinetta wheel listing for an F12tdf?',
    answer: 'A shared V12 exhaust reference does not establish wheel fitment. Give us the current front and rear sizes and the wheel reference so we can confirm the application for your F12tdf.',
  },
  sf90: {
    intro: 'Compare NOVITEC valved and RACE exhausts, tailpipe finishes and carbon aero for the Ferrari SF90 Stradale and Spider.',
    photo: 'sf90-stradale-2', alt: 'NOVITEC Ferrari SF90 Stradale showing the rear diffuser and twin outlets',
    guide: 'Start with the rear exhaust if you want to change how the SF90 sounds. The finish around the two high-mounted outlets is a separate choice. For the panels above them, match the trim to the Stradale or Spider rear deck.',
    question: 'Can I choose the carbon finish on SF90 tailpipes?',
    answer: 'Yes. Compare gloss and matte carbon covers and the metal finish inside each tip. A close-up of your existing diffuser in daylight helps us match the adjacent trim.',
  },
  roma: {
    intro: 'Compare NOVITEC X-pipes, mesh tailpipes, forged wheels and carbon trim for the Ferrari Roma Coupé and Spider.',
    photo: 'roma-6', alt: 'Blue NOVITEC Ferrari Roma Coupé in profile',
    guide: 'The Roma X-pipe changes the centre section of the exhaust. The mesh tips change what you see at the bumper. For the upper edge of the boot, use the gallery for your roof style to compare the spoiler line.',
    question: 'Can I order the mesh tailpipes on their own?',
    answer: 'NOVITEC lists the pair separately from the X-pipe. Tell us which rear exhaust and diffuser you have so we can check the connections and clearance before you order.',
  },
};

const specifics: Record<string, Advice> = {
  '12cilindri/coupe': {
    intro: 'Shop NOVITEC exhausts, wheels and the carbon rear spoiler for the Ferrari 12Cilindri Coupé.',
    question: 'Which rear spoiler fits the 12Cilindri Coupé?',
    answer: 'NOVITEC lists the carbon rear spoiler under F6 012 25 for the Coupé. Check the boot edge against the silver car in the gallery if you already have a lip fitted.',
  },
  '12cilindri/spider': {
    intro: 'Explore NOVITEC NF12 wheels, carbon diffuser options and valved V12 exhausts for the Ferrari 12Cilindri Spider.',
    question: 'Which wheels are on the black 12Cilindri Spider?',
    answer: 'The car in the gallery wears NOVITEC NF12 forged wheels with 21-inch fronts and 22-inch rears. Send us the photo to match the finish when ordering.',
  },
  '296/gtb': {
    intro: 'Choose a NOVITEC exhaust, a stainless or carbon-covered tailpipe and side skirts for the Ferrari 296 GTB.',
    question: 'Can I buy a grid insert for my 296 GTB?',
    answer: 'Yes. The grid is an insert for the NOVITEC tailpipe. Choose the tailpipe first, then check the insert finish. If you already have the outlet, send us its part number.',
  },
  '296/gts': {
    intro: 'Explore NOVITEC exhausts, carbon trim and front lift options for the open-top Ferrari 296 GTS.',
    question: 'Can I lower my 296 GTS and still use steep ramps?',
    answer: 'Compare the sport springs with the hydraulic front lift and spring set. Check your existing lift equipment and measure the lowest point of the front lip before deciding.',
  },
  '296/speciale': {
    intro: 'Compare NOVITEC twin and triple tailpipes, RACE exhausts and front spoiler options for the Ferrari 296 Speciale.',
    question: 'What is the difference between Twin and Twin + logo?',
    answer: 'Both have two outlets. Twin + logo adds the NOVITEC lettering between the outlets. Triple changes the layout to three outlets.',
  },
  '296/speciale_a': {
    intro: 'Choose NOVITEC exhausts, twin or triple outlets and forged wheels for the Ferrari 296 Speciale A.',
    question: 'Can I use a 296 GTS grid insert on a Speciale A?',
    answer: 'The grid insert belongs to the GTB and GTS tailpipe range. For the Speciale A, choose between twin outlets, twin outlets with the NOVITEC logo and the triple design.',
  },
  '458/italia': {
    intro: 'Compare NOVITEC exhausts for the Ferrari 458 Italia’s three central outlets, plus forged wheels and sport springs.',
    question: 'Which valved system fits the three-outlet 458 Italia?',
    answer: 'Look for F1 458 21. The Speciale has a different outlet layout and its valved system has a separate part number.',
  },
  '458/spider': {
    intro: 'Find a NOVITEC valved or fixed exhaust for the Ferrari 458 Spider and compare wheel sets and front lift options.',
    question: 'Can I order the 458 Italia exhaust for my Spider?',
    answer: 'The Italia and Spider share the F1 458 21 valved and F1 458 20 fixed systems. Confirm the original three-outlet layout if a previous owner changed the bumper.',
  },
  '458/speciale': {
    intro: 'Explore NOVITEC twin-outlet exhaust options, sport springs and wheel spacers for the Ferrari 458 Speciale.',
    question: 'Which NOVITEC rear exhausts fit the 458 Speciale?',
    answer: 'F1 458 66 is the valved option and F1 458 65 is fixed. Both belong to the Speciale range with the two widely spaced outlets.',
  },
  '458/speciale_aperta': {
    intro: 'Compare NOVITEC exhausts, front lift and spring sets for the open-top Ferrari 458 Speciale Aperta.',
    question: 'Should I use the 458 Spider catalogue for my Speciale Aperta?',
    answer: 'Use the Speciale Aperta selection. Its rear exhaust references match the fixed-roof Speciale, even though the Aperta shares an open roof with the Spider.',
  },
  '488/gtb': {
    intro: 'Explore NOVITEC exhausts, front flaps, rear wings and forged wheel sizes for the Ferrari 488 GTB.',
    question: 'Can I order just the front lip for the 488 GTB?',
    answer: 'The front spoiler lip and front flaps have separate listings. If you plan to combine them, share a photo of the bumper and any carbon pieces already fitted.',
  },
  '488/spider': {
    intro: 'Shop NOVITEC exhausts, wheel sets and suspension for the Ferrari 488 Spider with the standard body.',
    question: 'Does my 488 Spider take the Pista Spider exhaust?',
    answer: 'The standard Spider shares its valved F1 488 41 and fixed F1 488 40 systems with the GTB. The Pista Spider uses the Pista references.',
  },
  '488/pista': {
    intro: 'Compare NOVITEC Pista-specific exhausts, rear spoiler lips and forged wheels for the Ferrari 488 Pista.',
    question: 'Which valved exhaust should I choose for a 488 Pista?',
    answer: 'Start with the Pista system listed under F1 488 65. The standard GTB system uses a different reference. Select the finish to see the exact part number.',
  },
  '488/pista_spider': {
    intro: 'Find NOVITEC rear exhausts, side panels and staggered wheel sets for the Ferrari 488 Pista Spider.',
    question: 'Does the Pista Spider share exhausts with the fixed-roof Pista?',
    answer: 'Yes. The two Pista versions share the valved and fixed systems. Use the Pista Spider listing for rear bodywork around the folding roof.',
  },
  '812/competizione': {
    intro: 'Explore NOVITEC X-pipes, sport catalysts, forged wheels and suspension for the Ferrari 812 Competizione.',
    question: 'Which NOVITEC spacers fit the 812 Competizione?',
    answer: 'NOVITEC lists 10 mm and 15 mm per side for the Competizione. Send us your wheel offsets, tyre sizes and any changes to ride height so we can check clearance on each axle.',
  },
  '812/competizione_a': {
    intro: 'Shop NOVITEC forged wheel sets, sport springs and V12 exhaust upgrades for the open-top Ferrari 812 Competizione A.',
    question: 'Can I fit NOVITEC spacers to the 812 Competizione A with lowered suspension?',
    answer: 'The listed sizes are 10 mm and 15 mm per side. Lowering changes the available clearance. Share your ride height, wheel offsets and tyre sizes so we can check the fit before you order.',
  },
  '812/superfast': {
    intro: 'Shop NOVITEC V12 exhausts, X-pipes and catalysts for the Ferrari 812 Superfast with or without an OPF.',
    question: 'Can I combine an X-pipe and sport catalysts on an 812 Superfast?',
    answer: 'Yes. The X-pipe replaces the centre section. Select the catalysts separately after checking whether your car has a petrol particulate filter (OPF).',
  },
  '812/gts': {
    intro: 'Compare NOVITEC valved V12 exhausts, mesh tailpipes and forged wheel sets for the Ferrari 812 GTS.',
    question: 'Can I change the look of the 812 GTS exhaust outlets?',
    answer: 'NOVITEC offers a pair of mesh-insert tailpipes. Match the finish and check the rear exhaust reference, especially if the car already has an aftermarket system.',
  },
  'f8/tributo': {
    intro: 'Compare NOVITEC exhausts, carbon side panels and suspension options for the Ferrari F8 Tributo.',
    question: 'Can I change the F8 Tributo diffuser without buying a full kit?',
    answer: 'The diffuser attachment is listed individually. Check the bumper and exhaust outlet shape before combining it with carbon and stainless steel tailpipes.',
  },
  'f8/spider': {
    intro: 'Shop NOVITEC tailpipes, valved exhausts and forged wheels for the open-top Ferrari F8 Spider.',
    question: 'Can I change the F8 Spider exhaust sound with the roof down?',
    answer: 'A valved system lets you vary the sound. Check the valve control options with your chosen rear exhaust, particularly if the car already has an aftermarket controller.',
  },
  'f12/berlinetta': {
    intro: 'Shop NOVITEC X-pipes, valved V12 exhausts and front spoiler lips for the Ferrari F12 Berlinetta.',
    question: 'Can I combine a front lip with a lower ride height on the Berlinetta?',
    answer: 'Check the clearance at the nose with your current wheels. Compare sport springs with the hydraulic lift and spring package before deciding how low to go.',
  },
  'f12/tdf': {
    intro: 'Compare NOVITEC valved and fixed exhausts, X-pipes and sport springs for the Ferrari F12tdf.',
    question: 'Which F12 upgrades can I carry over to the F12tdf?',
    answer: 'The rear exhaust and centre X-pipe appear in both catalogues. For spacers or springs, match the part number to the tdf and check the wheels already on the car.',
  },
  'sf90/stradale': {
    intro: 'Explore NOVITEC valved and RACE exhausts, carbon front attachments and forged wheels for the Ferrari SF90 Stradale.',
    question: 'Can I upgrade just the front of my SF90 Stradale?',
    answer: 'The front attachment, flaps and front lid insert are available as individual parts. Send a photo of the nose so we can match any existing carbon trim.',
  },
  'sf90/spider': {
    intro: 'Compare NOVITEC exhausts, carbon-covered tailpipes and suspension options for the Ferrari SF90 Spider.',
    question: 'Can I match the SF90 Spider tips to my carbon diffuser?',
    answer: 'Choose gloss or matte carbon for the cover, then compare the metal finish. A daylight photo of the diffuser helps our team check the match.',
  },
  'roma/coupe': {
    intro: 'Shop NOVITEC centre X-pipes, mesh tailpipes and rear spoiler lips for the Ferrari Roma Coupé.',
    question: 'Which Roma spoiler should I order for the fixed roof?',
    answer: 'Use the Coupé listing and match the boot edge to your car. The Spider’s folding roof changes the rear deck, so confirm the exact reference before ordering.',
  },
  'roma/spider': {
    intro: 'Explore NOVITEC mesh tailpipes, X-pipes, diffuser fins and forged wheels for the Ferrari Roma Spider.',
    question: 'Can I change the Roma Spider diffuser fins separately?',
    answer: 'The diffuser fin has its own listing. Check whether it fits the diffuser on your car before ordering it separately from the main panel.',
  },
  purosangue: {
    intro: 'Compare NOVITEC ESTESO bodywork, forged wheels and V12 exhausts for the Ferrari Purosangue.',
    question: 'Does the Purosangue RACE exhaust have valves?',
    answer: 'NOVITEC offers both valved and non-valved RACE systems. The builder covers the 2023–2025 application. Check your model year and current system before choosing a controller.',
  },
  '849_testarossa': {
    intro: 'Explore NOVITEC RACE and valved exhausts, carbon tailpipes and forged wheels for the Ferrari 849 Testarossa.',
    question: 'Which finishes are available for 849 Testarossa tailpipes?',
    answer: 'Start with stainless steel or gloss carbon. Each has its own finish choices. Check the selected pair against your rear exhaust before ordering.',
  },
  amalfi: {
    intro: 'Compare NOVITEC valved and RACE exhausts, X-pipes, forged wheels and sport springs for the Ferrari Amalfi.',
    question: 'Does the Amalfi RACE system retain valve control?',
    answer: 'Yes. Both the standard and RACE rear systems in the Amalfi catalogue have valves. Check whether you need an additional controller for your setup.',
  },
  daytona_sp3: {
    intro: 'Explore the NOVITEC valved V12 exhaust, sport catalysts and forged wheel sets for the Ferrari Daytona SP3.',
    question: 'Are sport catalysts included with the Daytona SP3 exhaust?',
    answer: 'The valved rear exhaust and sport catalysts have separate part numbers. Add the catalysts in the builder to see their contribution to the parts total.',
  },
  gtc4_lusso: {
    intro: 'Shop NOVITEC V12 exhausts, X-pipes, roof spoilers and forged wheels for the Ferrari GTC4Lusso.',
    question: 'What is the difference between the GTC4Lusso roof and rear spoilers?',
    answer: 'The roof spoiler follows the upper edge of the rear glass. The rear spoiler sits lower on the tailgate. They have separate listings, so check which edge you want to change.',
  },
};

export function ferrariAdvice(model: string, body?: string): Advice {
  return specifics[body ? model + '/' + body : model] ?? overviews[model];
}

export function ferrariIntro(model: string, body?: string) {
  return ferrariAdvice(model, body).intro + ' We offer UAE fitting and GCC delivery.';
}

export function FerrariOverviewGuide({ model, name, bodies }: { model: string; name: string; bodies: string[] }) {
  const { guide, photo, alt } = overviews[model];
  const versions = novitecListedVariants('ferrari', model).filter(v => bodies.includes(v.key));
  return <section className={s.guide} id="discover" aria-labelledby="model-guide-title">
    <div>
      <h2 id="model-guide-title" className={s.marqueTitle}>NOVITEC Ferrari {name} <span>in the UAE &amp; GCC</span></h2>
      <p>{guide}</p>
      <p>Compare parts and fitment for the {versions.map((v, index) =>
        <span key={v.key}>{index > 0 && (index === versions.length - 1 ? ' or ' : ', ')}
          <Link prefetch={false} href={supplierVehicleHref('novitec', 'ferrari', model, v.key)}>{v.name}</Link>
        </span>)}. Our Dubai team can check the selected parts against your car and quote for fitting or GCC delivery.</p>
    </div>
    <Image className={s.marquePhoto} src={photo.startsWith('/') ? photo : '/images/novitec-ferrari/' + photo + '.webp'}
      alt={alt} width={1280} height={854} sizes="(max-width: 700px) 92vw, 46vw" />
  </section>;
}
