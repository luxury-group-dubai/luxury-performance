import { novitecStories } from './novitec-stories';

type NewsPhoto = { src: string; alt: string; framing?: 'close-up' };

export type NewsArticle = {
  slug: string;
  brand: string;
  brandIntroduction?: boolean;
  marque?: string;
  title: string;
  summary: string;
  description: string;
  image: string;
  cardImage: string;
  thumbnailFit?: 'contain';
  heroLogo?: 'valvetronic' | 'capristo' | 'techart' | 'novitec' | 'gintani';
  imageAlt: string;
  heroParallax?: boolean;
  heroPosition?: string;
  detail: string;
  detailHeading?: string;
  detailImages?: readonly NewsPhoto[];
  sections: readonly { heading: string; text: string; image?: NewsPhoto & { caption: string }; link?: { href: string; label: string } }[];
  gallery: readonly string[];
  galleryTheme?: 'dark';
  galleryFrames?: readonly { alt: string; caption: string; wide?: boolean }[];
  link: string;
  linkLabel: string;
  fitmentHref?: string;
  source?: string;
  allocation?: boolean;
};

const techartIntroduction: NewsArticle = {
  slug: 'techart-at-luxury-performance',
  brand: 'TECHART',
  marque: 'Porsche',
  title: 'How TECHART Reworks the Porsche 911 and Cayenne',
  summary: 'From 911 aerodynamics to Cayenne wheels and styling, here’s where to start with TECHART in Dubai.',
  description: 'Explore how TECHART approaches the Porsche 911 and Cayenne, from aerodynamics and wheels to exhaust, with fitment support from Luxury Performance in Dubai.',
  image: '/images/home/techart-gtstreet-r.webp',
  cardImage: '/images/home/techart-gtstreet-r.webp',
  imageAlt: 'TECHART GTstreet R based on the Porsche 911',
  detailHeading: 'Start with the Porsche you drive',
  detail: 'Porsche owners in Dubai can explore TECHART through Luxury Performance in Al Quoz. If the GTstreet R’s rear wing caught your eye, our team can show you what’s available for the Porsche you actually drive and check which parts fit. On a 911, you might start with the exhaust note or the way a set of wheels sits in the arches. On a Cayenne, you might start with how the wheels and bodywork look together. Those are two different briefs, even when the parts come from the same company.',
  sections: [
    {
      heading: 'The 911 starts with the variant',
      text: 'An exhaust changes what you hear from the driver’s seat. A front spoiler or rear wing changes how the car reads from across the street. If one of those is what you’re after, start there. The next question is fitment. A 992 Carrera, Targa and Turbo can share a generation and still call for different parts.',
      link: { href: '/brands/techart/911', label: 'Explore TECHART Porsche 911 parts' },
    },
    {
      heading: 'On the Cayenne, look at the whole car',
      text: 'Start with a side profile. Wheel design, ride height and the shape of the lower body all change how that view comes together. If you’re pairing wheels with a styling package, choose them together. Then check the Cayenne’s generation, powertrain and SUV or Coupé body before settling on a parts list.',
      link: { href: '/brands/techart/cayenne', label: 'Explore TECHART Porsche Cayenne parts' },
    },
    {
      heading: 'From a shortlist to the right parts',
      text: 'Bring the model year, trim and the details you want to change to our team in Dubai. We can confirm which parts fit, check availability and discuss installation support before you order.',
    },
    { heading: "What the GTstreet R tells you", text: "Look at the GTstreet R from the side before looking at it from the back. The rear wing draws the eye, but in profile you can see how much of the effect comes from the relationship between the nose, the wheels and the tail. The car is an illustration of what a coordinated programme looks like. It can also help you decide how far you want to take your own. If the only part that still catches your eye after looking at the whole car is the wheel, that is a useful answer. You can begin with a wheel and judge it against the lines and finish of your Porsche." },
    { heading: "A 911 brief you can actually use", text: "Start with a photograph of your own car from the angle that bothers you. A low front view will tell a different story from the rear three-quarter view you see walking up to it. A front spoiler changes the first of those views. A rear wing plays a much larger role in the second. A change you notice every time you approach the car can be worth more to you than a lengthy list of parts. Put a preferred finish alongside that photograph, especially if you already have carbon or gloss-black trim. That gives you a better way to compare a part than a catalogue thumbnail against a blank background." },
    { heading: "Where wheels and chassis meet", text: "Wheel design is only one part of how a Porsche sits. Look at the space above the tyre and the way the face of the wheel relates to the edge of the arch. If you are considering suspension work, weigh the two decisions together. This matters for a Cayenne that sees multi-storey parking ramps every day, where a change in height can affect how you use the car. Think through the finish in daylight as well. A bright wheel separates clearly from dark paint, while a darker finish puts more visual emphasis on the shape of the body. The photographs that sold you on a wheel often show only one of those conditions." },
    { heading: "What to bring to a fitment conversation", text: "The model year is a good start. The generation, body style and trim are what make that information useful when comparing parts. On a 911, include whether it is a coupé, cabriolet or Targa, and flag any special equipment or previous body changes. For a Cayenne, tell us whether it is an SUV or Coupé and which powertrain it has. A photograph of the area you intend to change can save a round of questions. It helps the team see what is on the car today, especially if a previous owner has already fitted parts. We can then look at the catalogue with those details in hand." },
    { heading: "Decide what comes first", text: "A build can happen in stages. A customer who wants a different exhaust note can start by listening to examples and deciding how the car needs to sound on an ordinary drive. Someone who wants a different stance can start with wheels and discuss ride height at the same time. Bodywork decisions benefit from looking at the whole car first, since changes at the front and rear can affect how each end reads. Bring that priority to Luxury Performance in Al Quoz. From there we can discuss the relevant TECHART parts, what is available and which choices need to be settled together before you order." },
  ],
  gallery: [],
  link: '/brands/techart',
  linkLabel: 'Explore TECHART at Luxury Performance',
};

const valvetronicHuracan: NewsArticle = {
  slug: 'valvetronic-huracan-valved-exhaust',
  brand: 'Valvetronic Designs',
  marque: 'Lamborghini',
  title: 'Valves Closed or Open? Valvetronic Huracán STO',
  summary: 'Hear how the Huracán STO’s V10 changes with the valves open and closed in Valvetronic’s titanium exhaust demo.',
  description: 'Hear the Lamborghini Huracán STO with a Valvetronic titanium valved exhaust and explore fitment for the Performante, EVO, STO and Tecnica in Dubai.',
  image: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_13.jpg?v=1774631569',
  cardImage: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_13.jpg?v=1774631569',
  imageAlt: 'Valvetronic Designs Huracán titanium exhaust with mirrored pipe routing and a Special Ops centre plate',
  heroParallax: true,
  detailHeading: 'One V10, two settings',
  detailImages: [
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_15.jpg?v=1774631569',
      alt: 'Rear angle of the titanium exhaust showing the paired crossover pipes',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_11.jpg?v=1774631569',
      alt: 'Angled close-up of the titanium exhaust tubing and clamps',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_1.jpg?v=1774631569',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 3',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_5.jpg?v=1774631569',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 4',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_8.jpg?v=1774631568',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 5',
    },
    {
      src: 'https://cdn.shopify.com/s/files/1/0086/6998/6875/files/LAM.STO.F1.TI_17.jpg?v=1774631568',
      alt: 'Valvetronic Huracán STO titanium exhaust, view 6',
    },
  ],
  detail: 'A launch clip tells you how a Huracán sounds for a few seconds. If you drive the car regularly, the quieter moments matter just as much. Valvetronic’s titanium valved exhaust gives the 5.2-litre V10 two settings to work with. The manufacturer demonstrates the system on an STO, with a valve controller fitted.',
  sections: [
    {
      heading: 'Listen to the STO',
      text: 'Listen for the subdued note with the valves closed and the sharper, higher-pitched tone when they open. The footage is Valvetronic’s own demonstration. Changes in engine speed, microphone position and recording level can all affect what you hear in a video.',
      link: { href: 'https://www.youtube.com/watch?v=wUURRKXgLYY', label: 'Watch Valvetronic’s Huracán STO demonstration' },
    },
    {
      heading: 'Check which system you’re hearing',
      text: 'Valvetronic lists the titanium valved system alongside its non-valved True F1 configuration. If being able to switch modes matters to you, look for the valved option when you configure the system. The listing covers the Performante, EVO, STO and Tecnica. Earlier LP 580 and LP 610 cars use a separate listing.',
    },
    {
      heading: 'Choosing an exhaust in Dubai',
      text: 'Tell our Al Quoz team which Huracán you drive and whether the car already has exhaust modifications. We can help confirm the fitment and valve setup, then check availability and discuss installation support.',
    },
    { heading: "How to listen to the demonstration", text: "Start with the parts of the video that sound most like how you drive. The first few seconds of a cold start, a brief rev while parked and a car accelerating past the camera are three different things. A microphone near the tailpipe can make a clip feel louder than a camera across the road, and a phone speaker tends to lose some of the low notes. If you are comparing two clips, play them on the same device at the same volume. Pay attention to the character of the sound as the revs rise. Leave judgments about absolute loudness for footage recorded under comparable conditions." },
    { heading: "What the valve changes", text: "Think about the difference you want to hear in ordinary use. With the valves closed, Valvetronic describes a quieter tone. That is useful if your baseline is a departure from home early in the morning or a drive with a passenger you want to talk to. Opening the valves makes the higher frequencies much more apparent in the manufacturer’s description of the system. Whether that sounds right to you depends on how much time you spend at those engine speeds. A short pull makes a good demonstration. Low-speed driving and the way the engine sounds as you lift off are worth listening to as well." },
    { heading: "Read the variant name carefully", text: "The product title puts True F1 and Valved on the same line. Look at the configuration before you use either phrase to describe the exhaust you want. If your priority is switching between modes, ask us to confirm the valved system and the correct way to control it for your car. If the sound you like comes from a video with additional parts such as headers, mention that clip when you enquire. The rest of the exhaust matters to the result. Knowing what the filmed car was running helps you decide whether its sound is a useful reference for your own setup." },
    { heading: "Which Huracán models are listed", text: "The manufacturer demonstrates the system on a Huracán STO. The listing also names the Performante, EVO and Tecnica. Earlier LP models are listed separately. Use that distinction when looking for a clip or sending through a quote request. If you are unsure what is currently fitted, tell us what you know about the car’s history and send a photo of the exhaust outlets or a part number if you have one. That gives us a more reliable starting point than assuming everything under the car is still factory. It also helps put sound comparisons between different Huracáns in context." },
    { heading: "A sound you can live with", text: "Before committing, think of two real drives you make. One might be a slow trip through town and the other a longer run where you have room to enjoy the engine. Which part of the sound would you change on each drive? If your answers differ, a valved system is worth discussing. Ask about the car at idle, through the rev range and at a steady speed, and take a moment to hear the car from inside if you have the chance. Our team in Al Quoz can help turn those preferences into a shortlist and confirm which system fits before you order." },
  ],
  gallery: [],
  link: '/products/lamborghini-huracan-performante-evo-sto-tecnica-true-f1-valved-exhaust-system?variant=45993027600437',
  linkLabel: 'View the titanium valved catback',
  source: 'https://valvetronic.com/products/lamborghini-huracan-performante-evo-sto-tecnica-true-f1-valved-exhaust-system',
};

const capristo12Cilindri: NewsArticle = {
  slug: 'capristo-ferrari-12cilindri-exhaust',
  brand: 'CAPRISTO',
  marque: 'Ferrari',
  title: 'A Different Voice for the Ferrari 12Cilindri',
  summary: 'CAPRISTO keeps Ferrari’s factory valve actuators. The bigger choice is how much of the exhaust you want to change.',
  description: 'Explore CAPRISTO’s valved Ferrari 12Cilindri exhaust, factory valve control, carbon trim and midpipe options with Luxury Performance in Dubai.',
  image: '/images/capristo-stories/12cilindri-muffler.webp',
  cardImage: '/images/capristo-stories/12cilindri-muffler.webp',
  thumbnailFit: 'contain',
  imageAlt: 'CAPRISTO valved rear exhaust assembly for the Ferrari 12Cilindri',
  heroPosition: 'center 67%',
  detailHeading: 'Start with the rear silencer',
  detail: 'On a 12Cilindri, it is worth deciding when you want to hear more of the V12 before deciding how much exhaust hardware to replace. CAPRISTO’s rear silencer uses the Ferrari’s original electronic valve actuators, so there is a way to change the character at the back of the car while retaining the factory valve hardware. That makes the rear silencer a sensible starting point for an owner who wants to keep the rest of the system as it is.',
  sections: [
    {
      heading: 'Listen to the parts of a drive you know',
      text: 'A full-throttle clip tells you very little about what you will hear on the way out of a garage or at a steady speed. Listen for those moments first. If you find two recordings with a different tone, check what was fitted upstream. An exhaust with a different centre section can sound unlike the same rear silencer on an otherwise standard car. It is also worth finding out whether a recording was made from inside the cabin or behind the tailpipes.',
    },
    {
      heading: 'Choose the centre section separately',
      text: 'CAPRISTO lists a heat-shielded X-pipe and a heat-shielded straight midpipe as separate options. The X-pipe joins the flow from the two banks at a crossover. The straight layout keeps the paths separate through that section. The routing is what distinguishes the two. If a video has convinced you of a particular sound, identify which centre section was fitted before using the clip as a reference.',
      link: { href: '/brands/capristo?make=ferrari&model=ferrari-12cilindri&upgrade=performance-and-exhausts#parts', label: 'Compare CAPRISTO 12Cilindri midpipes' },
    },
    {
      heading: 'What stays factory',
      text: 'The actuators are the motors that move the valves. CAPRISTO supplies the valved rear silencer and specifies that the original Ferrari actuators are reused. If you are comparing quotes, ask which pieces move over from the factory exhaust and which come with the new one. This matters especially if you bought the car used and the previous owner has already changed the rear assembly. Share any fitting invoices you have so the installer can check what is on the car before the order goes through. If you intend to keep the original exhaust for a later sale, ask about storing it and which hardware you will need to refit it.',
    },
    {
      heading: 'Give the rear silencer a fair comparison',
      text: 'CAPRISTO lists this rear silencer (02FE14903010) without public-road approval. Confirm the requirements for your intended use before ordering. To compare the sound, use the same closed course before and after fitting, at similar speeds and in the same drive mode. If the car still has its original centre section, leave it in place for the comparison so you can hear what the rear silencer changes on its own.',
    },
    {
      heading: 'Look at the tailpipes in daylight',
      text: 'The version pictured pairs CAPRISTO’s tips with a carbon-fibre frame. The tips sit within the rear trim, so look at them with the whole bumper in view. A bright finish draws attention to the outlet shape. A darker finish keeps more of the focus on the bodywork. If your Ferrari already has visible carbon, compare the weave and gloss in daylight before settling on the frame.',
    },
    {
      heading: 'Check the fit around the rear trim',
      text: 'Look at where the tips sit before the car goes on the lift. A straight-on photo shows whether the openings read evenly from side to side. A low three-quarter view shows how far the tips sit in or out relative to the trim. Both views are useful to repeat at collection. Ask the installer to check valve operation and listen for rattles once the system has warmed up. If you notice a noise later, note whether it happens on a cold start, after a long drive or at a particular engine speed. That gives the workshop a better chance of reproducing it when the car comes back.',
    },
    {
      heading: 'Specifying your 12Cilindri in Dubai',
      text: 'Tell our Dubai team which version you own, what is currently fitted and where you want the biggest difference in sound. A photograph of the rear and a list of any existing exhaust parts are enough to start. We can check the configuration and discuss installation before you order.',
      link: { href: '/contact', label: 'Ask about your 12Cilindri' },
    },
  ],
  detailImages: [
    { src: '/images/capristo-stories/12cilindri-detail.jpg', alt: 'CAPRISTO exhaust detail for the Ferrari 12Cilindri' },
    { src: '/images/capristo-stories/12cilindri-tip.jpg', alt: 'CAPRISTO exhaust tip for the Ferrari 12Cilindri' },
  ],
  gallery: [],
  link: '/products/capristo-02fe14903010',
  linkLabel: 'View the 12Cilindri valved exhaust',
  source: 'https://capristoexhaust.com/products/ferrari-12cilindri-valved-exhaust-carbon-frame-wicrom-tips-oe-actuators',
};

const valvetronicIntroduction: NewsArticle = {
  slug: 'valvetronic-at-luxury-performance',
  brandIntroduction: true,
  brand: 'Valvetronic Designs',
  title: 'Valvetronic Designs at Luxury Performance in Dubai, UAE',
  summary: 'Explore Valvetronic exhausts through our Dubai team, from choosing a sound to checking exactly what fits your car.',
  description: 'Meet Valvetronic Designs at Luxury Performance in Dubai. Explore vehicle-specific exhaust systems, valve control and fitment support from our team.',
  image: '/images/valvetronic-stories/exhaust.jpg',
  cardImage: '/images/valvetronic-stories/exhaust.jpg',
  heroLogo: 'valvetronic',
  imageAlt: 'Valvetronic Designs exhaust system photographed by the manufacturer',
  detailHeading: 'A different sound for different drives',
  detail: 'The exhaust you want pulling onto an empty road is often different from the one you want leaving home early. Valvetronic Designs builds exhaust systems around that choice. Through Luxury Performance in Dubai, you can explore the range by car and work through the options with someone who can check what actually fits. The conversation starts with how you drive and what you want to hear from inside the car.',
  sections: [
    {
      heading: 'What the valves do',
      text: 'On a valved system, opening and closing the valves changes how the exhaust flows through the system, which changes what you hear. How the valves are controlled depends on the car and the kit. Some systems work with the car’s existing valve control, while other configurations use separate controls. When you compare systems, ask exactly what comes with the kit and how you will switch settings from the driver’s seat. That is the part you will use every time you drive it.',
    },
    {
      heading: 'Start with the car you have',
      text: 'A model name alone can cover several generations, engines and versions. Tell us the year, engine and exact version, and mention anything already fitted to the exhaust. If you bought the car used and are unsure, photographs and previous fitting invoices can help. That is especially useful when you want to keep some factory pieces or build on an existing setup. Once we know what is on the car, we can narrow the catalogue to the systems that match it.',
      link: { href: '/brands/valvetronic#vehicles', label: 'Browse Valvetronic by vehicle' },
    },
    {
      heading: 'Listen at the speeds you actually use',
      text: 'A full-throttle pass is a good way to hear the engine at the top of the rev range. For a daily car, listen to a cold start, light acceleration and a steady cruise too. Those moments tell you more about how an exhaust will feel over a week of driving. Where possible, compare recordings made on the same model with the same supporting parts. A microphone at the tailpipe picks up a different mix of sounds from one set inside the cabin.',
    },
    {
      heading: 'Decide how much of the system to change',
      text: 'When a vehicle has several options, start by deciding whether you want to change the rear system or build a wider package. Ask which original sections the proposed kit keeps and what else was fitted to the car in any clip you like. If your priority is a stronger note without changing the rest of the car, tell us that early. It helps us discuss a clear starting point and gives you a way to assess the result before adding more parts.',
    },
    {
      heading: 'See the idea on a Huracán',
      text: 'We looked at Valvetronic’s Huracán STO demonstration separately because it gives you a concrete example of how different valve settings can sound on the same car. Use it to hear the idea in practice. The exact sound, hardware and controls will depend on the application you choose.',
      link: { href: '/news/valvetronic-huracan-valved-exhaust', label: 'Read the Huracán STO sound comparison' },
    },
    {
      heading: 'Talk through the setup in Dubai',
      text: 'Send our team your car details, the sound you are aiming for and a link to any recording that captures it. We can walk through the available Valvetronic configurations, check what they replace and discuss installation. If you have one clear priority, like hearing more of the engine under load while keeping a quieter setting for early starts, tell us that first. It makes the shortlist easier to work through.',
    },
  ],
  gallery: [],
  link: '/brands/valvetronic',
  linkLabel: 'Explore Valvetronic at Luxury Performance',
  source: 'https://valvetronic.com/',
};

const capristoIntroduction: NewsArticle = {
  slug: 'capristo-at-luxury-performance',
  brandIntroduction: true,
  brand: 'CAPRISTO',
  title: 'CAPRISTO at Luxury Performance in Dubai, UAE',
  summary: 'A guide to choosing a CAPRISTO exhaust through Luxury Performance in Dubai, from valve control to fitment.',
  description: 'Explore CAPRISTO exhaust systems through Luxury Performance in Dubai. Find out how to compare configurations, check fitment and plan installation.',
  image: '/images/capristo-stories/12cilindri-muffler.webp',
  cardImage: '/images/capristo-stories/12cilindri-muffler.webp',
  heroLogo: 'capristo',
  imageAlt: 'CAPRISTO valved exhaust photographed against a dark backdrop',
  detailHeading: 'Begin with the sound you want',
  detail: 'For some owners, a little more engine note on a winding road is enough. Others want a different character every time they take the car out. That is the useful starting point for a CAPRISTO enquiry in Dubai. Tell us where you want to hear the change and what you like about the car as it is. We can then narrow down the options for your model.',
  sections: [
    { heading: 'Choose how much to change', text: 'A rear silencer, a centre section and a complete exhaust are different jobs. When you have several choices, ask what each quote replaces and which factory hardware stays. On a valved configuration, ask how the valves are operated and which controls are included. Those details matter when comparing prices or listening to an example with different parts fitted.' },
    { heading: 'Compare the same part of the drive', text: 'Ask to hear a setup in situations that resemble the ones you care about. The first seconds of a cold start can tell you about leaving home. A recording at steady speed gives you a better idea of a motorway drive. An acceleration clip is useful for the note as the engine climbs. If there are outside and cabin recordings, listen to both. The microphone at the rear of the car will make the change seem much more immediate than it might from the seat.' },
    { heading: 'Understand the valve control before you buy', text: 'If the listing says the exhaust is valved, find out what that means on your particular car. A system that keeps the factory actuators has a different installation brief from one supplied with separate controls. Ask what is included, which pieces transfer from the old exhaust and how you will operate the valves after fitting. The answer matters if you want to keep the controls familiar, or if an earlier owner has already changed the hardware on the car.' },
    { heading: 'Leave room to judge the first change', text: 'Think about whether you want to make one change now or install a complete system in a single visit. Starting with the rear section can give you a clear comparison when the rest of the car is still standard. If you are already planning several changes, discuss them together so the installer knows what the finished configuration needs to do. Keep the original hardware together if you want the option to return the car to its previous specification. A labelled set is much easier to identify later.' },
    { heading: 'Check the car before ordering', text: 'Start with the exact model, generation and year. If the exhaust has already been changed, send photos or a list of the fitted components. Our Dubai team can use that information to check the configuration and talk through installation. For a closer look at how the choices come together on one car, we have a separate Ferrari 12Cilindri feature.', link: { href: '/news/capristo-ferrari-12cilindri-exhaust', label: 'Read the Ferrari 12Cilindri feature' } },
  ],
  gallery: [],
  link: '/brands/capristo',
  linkLabel: 'Explore CAPRISTO in Dubai',
};

const techartBrandIntroduction: NewsArticle = {
  slug: 'techart-porsche-upgrades-at-luxury-performance',
  brandIntroduction: true,
  brand: 'TECHART',
  marque: 'Porsche',
  title: 'TECHART at Luxury Performance in Dubai, UAE',
  summary: 'How to plan a TECHART Porsche build in Dubai, from the first carbon detail to a complete specification.',
  description: 'Explore TECHART Porsche upgrades through Luxury Performance in Dubai, with guidance on styling, wheel fitment and planning a complete build.',
  image: '/images/partners/techart-gtstreet-r-rear-detail.webp',
  cardImage: '/images/partners/techart-gtstreet-r-rear-detail.webp',
  heroLogo: 'techart',
  imageAlt: 'Rear bodywork detail of a TECHART GTstreet R',
  detailHeading: 'Start with the Porsche you want to build',
  detail: 'A TECHART build can start with a single change. It might be a set of wheels you want to see in profile or a carbon detail that ties the front and rear together. Through Luxury Performance in Dubai, you can work through the available parts for your Porsche and decide how far to take the build.',
  sections: [
    { heading: 'Look at the car as a whole', text: 'Start by taking a front three-quarter, a side and a rear three-quarter photo of your car. They give you a reference when comparing how a lip, sill or spoiler will change the silhouette. If you are considering wheels, look at the finish next to the paint and any existing carbon. If you are planning the work in stages, decide which part you want to see first.' },
    { heading: 'Pick a view that guides the build', text: 'If the goal is to make the front of a 911 look lower, start by comparing the nose and side profile together. If the rear feels visually busy already, look at how a new spoiler relates to the lights, bumper and exhaust surrounds. On a Cayenne, walk a few steps back to judge the whole shape. A small close-up makes every carbon weave look important. At the distance you usually see the car, the line the part creates can matter more than its surface.' },
    { heading: 'Treat the wheel choice as its own decision', text: 'Look at the wheels from the side and from a three-quarter angle. The finish can change how clearly you see the spokes against the tyre and brake hardware. The sizing and fitment are a separate conversation, so bring the current wheel and tyre details if you have them. If you are also considering a ride-height change, mention how you use the car, including the ramps or car parks you visit regularly. That gives the team something concrete to account for when discussing both changes.' },
    { heading: 'Plan paint and installation early', text: 'Ask which pieces arrive in their final finish and which need preparation or painting. If the car already has exposed carbon, compare samples or close-ups in daylight so you can see how the weave and gloss will look together. Decide whether you want to install everything at once or divide the build into stages. When several pieces meet around a bumper or sill, bringing them into the same discussion makes it easier to check the fit and finish before work starts.' },
    { heading: 'Build the shortlist around fitment', text: 'The generation, body style and trim set the starting point. Tell us what is already fitted and whether you want one part, several changes at once, or a complete package. We can help sort out which parts belong on the same build. Our separate 911 and Cayenne guide is a good place to compare the two model ranges.', link: { href: '/news/techart-at-luxury-performance', label: 'Read the TECHART 911 and Cayenne guide' } },
  ],
  gallery: [],
  link: '/brands/techart',
  linkLabel: 'Explore TECHART in Dubai',
};

const novitecIntroduction: NewsArticle = {
  slug: 'novitec-at-luxury-performance',
  brandIntroduction: true,
  brand: 'NOVITEC',
  title: 'NOVITEC at Luxury Performance in Dubai, UAE',
  summary: 'From individual carbon parts to complete widebody projects, explore NOVITEC through Luxury Performance in Dubai.',
  description: 'Discover NOVITEC at Luxury Performance in Dubai, covering carbon-fibre upgrades, wheels, exhausts and model-specific build planning.',
  image: '/images/novitec-stories/cullinan-overdose-s-intro.jpg',
  cardImage: '/images/novitec-stories/cullinan-overdose-s-intro.jpg',
  heroLogo: 'novitec',
  imageAlt: 'Rolls-Royce Cullinan Overdose S by SPOFEC',
  detailHeading: 'Start with the change you want to see',
  detail: 'A NOVITEC project might begin with a carbon lip, a different wheel finish or a change in exhaust character. The catalogue spans Ferrari, Lamborghini, McLaren and Rolls-Royce, with options that depend on the exact car. Through Luxury Performance in Dubai, you can look at the available parts by model and work out which changes belong together.',
  sections: [
    { heading: 'Individual parts and complete builds', text: 'If you want a more defined nose or rear profile, compare the individual carbon pieces first. Wheels and suspension bring their own fitment questions. A widebody conversion ties those decisions together, since the bodywork changes the proportions you are working with. The 12Cilindri N-LARGO feature shows how that looks when the arches, sills and wheels are considered as a package.', link: { href: '/news/novitec-ferrari-12cilindri-n-largo', label: 'Read the Ferrari 12Cilindri N-LARGO feature' } },
    { heading: 'Compare carbon in daylight', text: 'The weave and clear finish tell you one thing when you are standing close. The edge of a carbon lip or sill tells you more about the effect from across the road. Take a side photo of your car in daylight before choosing where to start. A bright paint colour can make a dark edge stand out, while a darker car may give the same piece a quieter effect. If carbon is already on the car, look at how the new part and existing finish will meet.' },
    { heading: 'Look at wheel fitment in context', text: 'The wheel finish can be a visual decision, but fitment starts with the car and the bodywork it will sit under. A wheel chosen for a standard body is a different brief from one being considered alongside widened arches. Tell us if you are changing springs or bodywork as part of the same project. A side view of the car on level ground gives us a baseline for how the tyre sits in the opening and what you want the finished stance to look like.' },
    { heading: 'Keep a reference for the exhaust note', text: 'If a particular clip is what brought you to NOVITEC, save it before you start comparing catalogue options. Find out which model was filmed, what parts were on it and whether you are hearing a microphone at the tailpipe or a recording from the cabin. Then describe what you like about it. A stronger note while accelerating is a different brief from wanting an audible change at low engine speeds. The more specific that reference is, the easier it is to discuss a configuration you will enjoy on the road.' },
    { heading: 'Plan around how you use the car', text: 'Tell our Dubai team what you drive, what is already fitted and whether you want to do the work in stages. If you are considering springs, mention steep ramps you use regularly. If sound is the priority, tell us when you want to hear more of the engine. Those details help us check fitment and discuss a shortlist that suits the car and the way you drive it.' },
  ],
  gallery: [],
  link: '/brands/novitec',
  linkLabel: 'Explore NOVITEC in Dubai',
};

const gintaniIntroduction: NewsArticle = {
  slug: 'gintani-at-luxury-performance',
  brandIntroduction: true,
  brand: 'Gintani',
  title: 'Gintani at Luxury Performance in Dubai, UAE',
  summary: 'Explore Gintani exhausts through our Dubai team, with advice on sound, configuration and fitment for your car.',
  description: 'Discover Gintani at Luxury Performance in Dubai. Explore vehicle-specific exhaust systems and get help choosing the right configuration.',
  image: '/images/partners/gintani-svj-flames-cinematic.webp',
  cardImage: '/images/partners/gintani-svj-flames-cinematic.webp',
  heroLogo: 'gintani',
  imageAlt: 'Red Lamborghini Aventador SVJ with a Gintani exhaust at night',
  detailHeading: 'The sound is only part of the decision',
  detail: 'A Gintani clip rarely leaves much doubt about why someone clicked. The useful question comes after the first listen. What was fitted to the car, and how much of what you heard would you want on your own? Gintani develops vehicle-specific exhaust systems and ECU calibrations in Simi Valley, California. Through Luxury Performance in Dubai, you can browse our Gintani exhaust range and work through the details for your car before ordering.',
  sections: [
    {
      heading: 'Find out what the recording is telling you',
      text: 'If you have a favourite clip, save it and tell us where in the recording the sound gets interesting. A brief full-throttle pass tells you something about the note under load. A cold start or a low-speed pull tells you more about how the exhaust will feel on a regular drive. If you can hear a steady cruise from inside the cabin, listen to that as well. Compare clips at a similar playback volume, and check whether the car in the video had other exhaust parts fitted.',
    },
    {
      heading: 'Work from the exact version of your car',
      text: 'Start with the model, model year and trim, then list any changes already made to the exhaust. Two cars that look similar can have different hardware, and a modified car can bring different fitment questions from one that is still standard. If you do not know what is fitted, a photo of the rear and any invoices you received with the car are useful. We can use those details to narrow down the options and check the listing before you place an order.',
    },
    {
      heading: 'Know what the package includes',
      text: 'Ask which sections are supplied, what carries over from the factory system and which parts are purchased separately. If the listing offers more than one configuration, have the exact version confirmed before trying to compare prices. The same applies if you are planning work in stages. A clear list of what the first install changes gives you a useful baseline if you want to revisit it later. If you want to retain the original hardware, tell the installer before the work begins so it can be set aside together.',
    },
    {
      heading: 'Plan the first drive after fitting',
      text: 'Take a familiar route after installation and give yourself time to hear the car as it warms up. Pay attention to the stretches you usually drive at a steady speed and the moments when you naturally let the engine rev. If anything sounds unexpected, note the engine speed and whether the car was warm. That gives the installer something specific to check, and it helps you understand the new sound in the places where you will actually hear it.',
    },
    {
      heading: 'Bring your brief to our Dubai team',
      text: 'Share the car details and describe when you want to hear more of the engine. It might be under acceleration, during a weekend drive, or simply when you start the car. If you have a recording in mind, send it along with any details you have about the setup. Our team can help compare the Gintani exhaust options we list, confirm fitment and discuss local installation support before you commit.',
      link: { href: '/brands/gintani#vehicles', label: 'Browse Gintani exhausts by vehicle' },
    },
  ],
  gallery: [],
  link: '/brands/gintani',
  linkLabel: 'Explore Gintani in Dubai',
  source: 'https://www.gintani.com/',
};

const gintaniSvjPhotos = [
  { src: 'https://cdn.shopify.com/s/files/1/0245/4333/0400/products/SVJValveless.png?v=1678652592&width=1200', alt: 'Gintani non-valved exhaust system for the Aventador SVJ and Ultimae', caption: 'The SVJ and Ultimae share this non-valved layout. Gintani also offers a switchable version.' },
  { src: 'https://cdn.shopify.com/s/files/1/0245/4333/0400/products/F1.png?v=1678652592&width=1200', alt: 'Gintani Aventador SVJ and Ultimae full exhaust assembly', caption: 'Gintani hand TIG-welds the rear section and header pipes from 304 stainless steel.' },
  { src: '/images/gintani-stories/svj-heat-shielded-pipes.webp', alt: 'Pair of heat-shielded Gintani Aventador SVJ exhaust pipes' },
  { src: '/images/gintani-stories/svj-logo-detail.webp', alt: 'Gintani exhaust welds and logo plate on the Aventador SVJ system', framing: 'close-up' },
] as const;

const gintaniAventadorSvj: NewsArticle = {
  slug: 'gintani-lamborghini-aventador-svj-exhaust',
  brand: 'Gintani',
  marque: 'Lamborghini',
  title: 'Gintani’s V12 Exhaust for the Aventador SVJ',
  summary: 'What comes with Gintani’s SVJ and Ultimae system, and how to choose between valved and non-valved configurations.',
  description: 'Explore the Gintani exhaust for the Lamborghini Aventador SVJ and Ultimae, including valved and non-valved options and fitment support in Dubai.',
  image: '/images/partners/gintani-svj-flames-cinematic.webp',
  cardImage: '/images/partners/gintani-svj-flames-cinematic.webp',
  imageAlt: 'Rear view of a red Lamborghini Aventador SVJ at night',
  heroParallax: true,
  detailHeading: 'What you hear as the revs climb',
  detail: 'The Aventador SVJ’s V12 sounds very different in a garage from how it does at the top of a gear. The low notes that fill the cabin at idle give way to a much sharper sound under load. If a Gintani clip caught your attention, listen to the stretch between those two moments. That is where you can hear how quickly the tone changes and decide whether it is the sound you want from your own car.',
  sections: [
    {
      heading: 'What comes with the system',
      image: gintaniSvjPhotos[1],
      text: 'Gintani lists a rear section and header pipes for the SVJ and Ultimae. The system is built to order from 304 stainless steel with TIG-welded joints. Ask what is already fitted before comparing quotations. Two cars can wear the same tailpipes and have different hardware farther upstream, which changes how useful the comparison is. Gintani lists ECU calibration separately, so discuss it separately when planning the build.',
    },
    {
      heading: 'Valved or non-valved?',
      image: gintaniSvjPhotos[0],
      text: 'Gintani offers both configurations for this exhaust. If you want a choice in how the car sounds, ask how the valves are controlled on your specification and what you can expect with them closed. If you are considering the non-valved version, listen to a steady-speed recording as well as a pull through the gears. A clip recorded behind the car captures a different sound from the one you will hear in the seat.',
    },
    {
      heading: 'Compare recordings that tell you something',
      text: 'Start with the stock car if you can. A warm idle, a steady run and a pull through a gear give you three useful references. On the modified car, look for the same three moments. A recording filmed in a garage can make idle feel bigger because the walls reflect the sound. An outside microphone near the tips puts the exhaust front and centre, while an in-car recording also picks up tyre noise and the way the cabin filters the sound. Those recordings answer different questions. If the clip has a list of modifications, read it before drawing conclusions about the exhaust itself. Another set of headers, a different calibration or even a different valve setting can make two seemingly similar SVJs sound quite different.',
    },
    {
      heading: 'What to check for an Ultimae',
      text: 'Gintani lists the Ultimae alongside the SVJ for this full system. When you ask for a quote, give the full model name and tell us whether it is a coupé or Roadster. A photo of the rear bumper and close-ups of the current exhaust and outlets are helpful if the car has already been modified. Those details give us something concrete to compare with the proposed setup. The aim is to agree which parts are being supplied, what must be checked at installation and how the chosen valve configuration will work on your particular car.',
    },
    {
      heading: 'Plan the installation as part of the quote',
      text: 'Ask the installer to look at the work as a full system change. The quotation should identify the hardware included and any separate labour or calibration you are discussing. It is also worth asking which of the original parts can be kept for future use. If the car has a track booking, include that date early in the enquiry. Gintani builds these systems to order, so confirm the lead time against the exact specification and allow time for delivery and installation. For a track with a sound limit, check its testing procedure before choosing a configuration. The venue may measure a stationary car and a car under load differently.',
    },
    {
      heading: 'Confirm the car before ordering',
      text: 'Send our Dubai team the model year, the exact Aventador version and any exhaust work already carried out. Photos of the current hardware help us check the specification and discuss the installation before you order. Gintani lists this system for closed-circuit use. If your car is used on the road, tell us up front so we can discuss suitable options. If you are still comparing setups, tell us what you want to change about the sound you have today. A specific example from a recording gives us a better starting point for the conversation.',
      link: { href: '/contact', label: 'Ask about Aventador fitment' },
    },
  ],
  gallery: [],
  galleryTheme: 'dark',
  detailImages: gintaniSvjPhotos,
  link: '/products/gintani-aventador-svj-ultimae',
  linkLabel: 'View the SVJ / Ultimae exhaust',
  source: 'https://www.gintani.com/exhaust/lamborghini-aventador-svj-exhaust',
};

const cullinanMedia = '/images/novitec-stories/cullinan-overdose-s';
const cullinanPhotos = {
  rearQuarter: { src: `${cullinanMedia}/hero-rear-three-quarter.webp`, alt: 'White Rolls-Royce Black Badge Cullinan in rear three-quarter view, showing the SPOFEC OVERDOSE S rear arches' },
  frontQuarter: { src: `${cullinanMedia}/front-three-quarter.webp`, alt: 'Front three-quarter view of the white SPOFEC Cullinan with its widened front arches and black wheels' },
  profile: { src: `${cullinanMedia}/side-profile.webp`, alt: 'Side profile of the lowered Cullinan showing how the sill joins the front and rear arch extensions', caption: 'Below the doors, a deeper sill carries the line of the front arch all the way to the rear wheel.' },
  wheel: { src: `${cullinanMedia}/sp3-wheel.webp`, alt: 'Close-up of the black 24-inch SPOFEC SP3 forged wheel on the Cullinan', caption: 'SPOFEC and Vossen designed the 24-inch SP3 wheel to fill the wider arches of the OVERDOSE S.' },
  rearDetail: { src: `${cullinanMedia}/rear-detail.webp`, alt: 'Cullinan rear corner showing the tail lamp, flared arch and integrated exhaust outlet' },
  rearWidth: { src: `${cullinanMedia}/rear-width.webp`, alt: 'Rear view of the Cullinan showing how far the white wheel arches extend beyond the tailgate' },
};

const cullinanOverdoseS: NewsArticle = {
  slug: 'novitec-rolls-royce-cullinan-overdose-s',
  brand: 'NOVITEC',
  marque: 'Rolls-Royce',
  title: 'Why NOVITEC Made the Rolls-Royce Cullinan 12 cm Wider',
  summary: 'On the SPOFEC OVERDOSE S, the rear arches reach six centimetres farther out on each side. The best view of this Black Badge is from behind.',
  description: 'See how NOVITEC’s SPOFEC OVERDOSE S reshapes the Rolls-Royce Black Badge Cullinan with wider arches, 24-inch forged wheels and a lower ride height.',
  image: cullinanPhotos.rearQuarter.src,
  imageAlt: cullinanPhotos.rearQuarter.alt,
  cardImage: cullinanPhotos.rearQuarter.src,
  detailHeading: 'Start at the tailgate',
  detail: 'Stand directly behind the white Cullinan in these photographs and trace a line down from either tail lamp. Before your eye reaches the tyre, the body has swept another hand’s breadth outwards. Those broad white shoulders are the work of SPOFEC, the Rolls-Royce division of NOVITEC. The initials come from the first two letters of each word in Spirit of Ecstasy, the little figure at the other end of the bonnet. Here the subject is the Black Badge Cullinan, and the conversion is called OVERDOSE S. It adds ten centimetres across the front arches and twelve across the rear, bringing the body to 2.12 metres at its widest point.',
  sections: [
    {
      heading: 'Where the extra width goes',
      text: 'Walk round to the nose and the grille looks much as you remember it. The real change starts below the headlamps. SPOFEC replaces the entire front bumper, spreading the mesh intakes into the corners under the new arches. In the side view you can follow the edge of that bumper round the front wheel and into a deeper sill beneath the doors. The sill then sweeps out to meet the wider rear arch. That connecting piece does a lot of visual work on a car with this much distance between its axles. Cover the bottom half of the side photograph and you still have the tall glass and straight roofline of a familiar Cullinan. Uncover it and the whole car seems to sit differently.',
      image: cullinanPhotos.profile,
      link: { href: '/products/spofec-aerodynamics-overdose-s-kit-pu-rim-cullinan-series-i', label: 'View the Cullinan OVERDOSE S body kit' },
    },
    {
      heading: 'A wheel face big enough for the arch',
      text: 'Widen the arches and the next decision is what to put inside them. SPOFEC and Vossen developed the SP3, a forged 24-inch wheel with a broad, almost closed face. On the white Black Badge the dark finish picks up the grille and the window surrounds. A polished face would catch the light across a much larger area, changing which part of the car you notice first. The detail photograph also explains a small surprise in the specification. The rear bodywork flares farther than the front, yet all four rims measure ten inches across and use a 295/30 R24 tyre. The visible difference in width comes from the shape of the body. You can see it most clearly looking forward along the flank from the rear wheel.',
      image: cullinanPhotos.wheel,
    },
    {
      heading: 'What the 40 mm drop changes',
      text: 'There are two narrow bands above each wheel in the profile shot. One is the black tyre sidewall. The other is the gap between the tyre and the painted arch. The tyre’s 30-series marking means its nominal sidewall height is 30 per cent of its 295 mm width, or about 89 mm. The gap above it is where the suspension comes in. SPOFEC pairs the SP3 setup with a control module for the factory air suspension, lowering the Cullinan by roughly 40 mm. If you already own one, picture the ramp into your usual parking space. Those four centimetres are worth considering alongside the way the wheel fills the arch.',
    },
    {
      heading: 'Behind the rear bumper',
      text: 'The exhaust outlets sit inside the new rear bumper, one on either side of the diffuser. They give the eye a pair of reference points low down on a tall, square tail. The sound is a separate choice. SPOFEC offers a stainless-steel sports exhaust with optional butterfly valves, so the driver can change the V12’s voice while the outlets look the same from the street. The company also offers its N-TRONIC engine module. On the twin-turbo Black Badge it quotes 520 kW and 1,060 Nm. Peak torque arrives at 1,800 rpm, long before the engine reaches peak power at 5,400 rpm. Those are figures for the tuned engine. The OVERDOSE S body kit can be specified on its own.',
    },
    {
      heading: 'OVERDOSE S or S2?',
      text: 'The car photographed here is the original-generation Black Badge Cullinan. For this shape, the OVERDOSE S widebody carries SPOFEC part number R6 333 03. The later Cullinan Series II has a separate kit called OVERDOSE S2. A useful clue when you’re looking through photographs is the front lighting. On the Series II, the daytime running lights extend vertically towards the lower bumper. For a fitment enquiry, send our Dubai team the year, exact model and a front three-quarter photograph of your car. If it’s the car in this gallery that caught your eye, include the side view as well. That shows us the combination of bodywork, wheels and ride height you have in mind.',
    },
  ],
  gallery: [],
  detailImages: [cullinanPhotos.rearWidth, cullinanPhotos.wheel, cullinanPhotos.rearDetail, cullinanPhotos.profile, cullinanPhotos.rearQuarter, cullinanPhotos.frontQuarter],
  link: '/brands/novitec/rolls-royce/cullinan/series-i',
  linkLabel: 'Shop NOVITEC parts for the original Cullinan',
  fitmentHref: '/contact',
  source: 'https://www.novitecgroup.com/en/news/spofec-rolls-royce-cullinan-overdose-s/',
};

// Keep the original NOVITEC stories in their existing editorial order.
const novitecNews: readonly NewsArticle[] = novitecStories.map(story => ({
  slug: `novitec-${story.marque.toLowerCase()}-${story.slug}`,
  brand: 'NOVITEC',
  marque: story.marque,
  title: `NOVITEC ${story.marque} ${story.model}`,
  summary: story.summary,
  description: story.description,
  image: story.image,
  cardImage: 'cardImage' in story ? story.cardImage : `/images/novitec-stories/${story.slug === 'urus-se' ? 'urus-se-card-angle' : `${story.slug}-card`}.jpg`,
  imageAlt: `${story.marque} ${story.model} by NOVITEC`,
  detailHeading: story.detailHeading,
  detail: story.detail,
  sections: story.sections,
  gallery: 'gallery' in story ? story.gallery : Array.from({ length: 8 }, (_, i) => `/images/novitec-stories/${story.slug}-original-${i + 1}.jpg`),
  galleryFrames: 'galleryFrames' in story ? story.galleryFrames : undefined,
  link: story.link,
  linkLabel: story.linkLabel,
  fitmentHref: 'fitmentHref' in story ? story.fitmentHref : undefined,
  source: story.source,
  allocation: story.slug === '12cilindri' || story.slug === '12cilindri-n-largo',
}));

export const newsArticles: readonly NewsArticle[] = [
  cullinanOverdoseS,
  gintaniAventadorSvj,
  capristo12Cilindri,
  valvetronicHuracan,
  techartIntroduction,
  ...novitecNews,
  gintaniIntroduction,
  novitecIntroduction,
  techartBrandIntroduction,
  capristoIntroduction,
  valvetronicIntroduction,
];

export function legacyNovitecNewsSlug(slug: string) {
  const story = novitecStories.find(item => item.slug === slug);
  return story ? `novitec-${story.marque.toLowerCase()}-${story.slug}` : undefined;
}
