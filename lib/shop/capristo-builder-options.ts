import type { Section } from './capristo-ferrari-builder';

type Option = Section['options'][number];

function finishKind(name: string) {
  if (name === 'Tailpipe outer material' || name === 'Tip material' || name === 'Tailpipe material') return 'Outer material';
  if (name === 'Tailpipe insert colour' || name === 'Insert colour') return 'Insert colour';
}

export function finishName(value: string) {
  if (value === 'Black chrome-plated aluminium' || value === 'Black chrome aluminium' || value === 'Black chrome-plated') return 'Black chrome';
  if (value === 'Silver-grey') return 'Silver / Grey';
  return value;
}

// Corvette C7 stores the material and insert as a single Shopify option.
// Split it only for display. Each choice still points to a real variant.
function displayFields(option: Option) {
  return option.selectedOptions.flatMap(field => {
    // Polished stainless steel / chrome is one finish, with no separate insert.
    if (field.name !== 'Tip finish' || !/ \/ (Black|Silver-grey|Bronze)$/.test(field.value)) return [field];
    const [material, colour] = field.value.split(' / ');
    return [{ name: 'Tip material', value: material }, { name: 'Insert colour', value: colour }];
  });
}

export function builderOptions(section: Section, sku?: string) {
  const options = section.options.map(part => ({ part, fields: displayFields(part) }));
  const active = options.find(option => option.part.sku === sku);
  const source = active ?? options[0];
  const fields = source.fields.map(({ name, value }, index) => {
    const matching = options.filter(option => option.fields[index]?.name === name &&
      source.fields.slice(0, index).every((field, i) => option.fields[i]?.value === field.value));
    const values = [...new Set(matching.map(option => option.fields[index].value))];
    const choices = values.map(label => {
      const candidates = matching.filter(option => option.fields[index].value === label);
      // Keep compatible finishes and equipment when changing the package.
      const score = (candidate: typeof source) => candidate.fields.slice(index + 1).filter(field =>
        source.fields.some(other => other.name === field.name && other.value === field.value)).length;
      const selected = candidates.reduce((best, item) => score(item) > score(best) ? item : best);
      return { label, part: selected.part };
    });
    return { name, value, choices, finish: finishKind(name) };
  });

  // A finish is part of the selected exhaust, never a separate line item.
  const standalone = !fields.length || !!fields[0].finish;
  const primary = standalone ? [{ label: 'CAPRISTO', part: source.part }] : fields[0].choices;
  const details = active ? fields.slice(standalone ? 0 : 1) : [];
  return { active: active?.part, primary, details };
}

export function sectionDescription(section: Section, part?: Option) {
  const { name } = section;
  if (!part) {
    if (name === 'Tailpipes') return 'Keep the factory tailpipes.';
    if (name === 'Bypass valve kit') return 'Keep the factory bypass valve.';
    if (name.startsWith('Manifolds')) return 'Keep the original exhaust manifolds.';
    if (/muffler|exhaust|silencer/i.test(name) && !/^centre/i.test(name)) return 'Keep the factory exhaust in place.';
    if (/cat replacement/i.test(name)) return 'Keep the original catalytic converters.';
    if (/catalyst|downpipe/i.test(name)) return 'Keep the original catalytic converters.';
    if (/GPF|OPF/.test(name)) return 'Keep the original particulate filters.';
    return 'Keep the factory centre section.';
  }
  if (part.note) return part.note;
  if (name === 'Cat and OPF replacement') return 'These pipes replace the catalysts and particulate filters.';
  if (/silencer replacement/i.test(name)) return 'Replace the factory silencer with connecting pipes.';
  if (name === 'Centre section') return 'Choose the pipework between the catalysts and rear muffler.';
  if (name === 'Muffler replacement') return 'Choose the pipe on its own or a package that includes a sport downpipe.';
  if (name === 'Catless manifolds') return 'These manifolds replace the original catalysts. For motorsport use only.';
  if (name === 'OPF sport catalysts') return 'These sport catalysts replace the original particulate filters.';
  switch (part.handle) {
    case 'capristo-02bm07403014': return 'The 200-cell pipes require the original centre and rear mufflers.';
    case 'capristo-02bm11603002': return 'These replacement pipes require the CAPRISTO exhaust system.';
    case 'capristo-02au09403002': return 'These pipes fit only the CAPRISTO exhaust system.';
    case 'capristo-02mb07503004': return 'These pipes require a CAPRISTO rear muffler.';
    case 'capristo-02mb02003007': return 'These pipes fit the factory exhaust.';
    case 'capristo-02mb02003006': return 'These pipes fit an existing CAPRISTO exhaust.';
    case 'capristo-porsche-911-992-gt3-complete-exhaust': return 'Includes manifolds, 250-cell catalysts and bevel-cut tailpipes.';
    case 'capristo-porsche-911-991-2-carrera-rear-muffler': return part.sku.startsWith('LP-02PO03903027-')
      ? 'Requires factory PSE. ECE approval applies only to the Coupé.' : 'The OPF version includes EVCU-1 valve control.';
    case 'capristo-02la01303005': return 'Retains the original valve control. ECE approval excludes the Roadster.';
    case 'capristo-02la01303011': return 'The SVJ rear muffler includes a remote control for the vacuum valves.';
    case 'capristo-02la04303001': return 'Choose one of three fixed sound levels. This muffler has no valves.';
    case 'capristo-lamborghini-gallardo-500-520-rear-muffler': return part.sku === '02LA06903001'
      ? 'The ECE version is for the Gallardo 500 Coupé only.' : 'Includes a remote control kit for the 500 or 520.';
    case 'capristo-lamborghini-gallardo-lp-rear-muffler': return part.sku === '02LA06803002'
      ? 'Includes catalysts and CES-3 control. ECE approval excludes the Spyder.' : 'The EVCU-1 version comes without catalysts.';
    case 'capristo-lamborghini-gallardo-superleggera-rear-silencer': return 'Select the valve controller and whether to include matching tailpipes.';
    case 'capristo-lamborghini-murcielago-complete-exhaust': return 'Includes manifolds, 250-cell catalysts, mufflers, tailpipe shells and EVCU-1 control.';
    case 'capristo-lamborghini-revuelto-valved-rear-muffler': return 'For cars without a particulate filter. The electronic valves and heat shields are included.';
    case 'capristo-02la14303011': return 'These heat-shielded pipes replace the catalysts and particulate filters.';
    case 'capristo-02am05003014': return 'These pipes replace the petrol particulate filters.';
    case 'capristo-02am05003007': return 'These pipes fit after the catalytic converters.';
    case 'capristo-02be09803001': return 'Includes a CES-3 controller and centre muffler replacement pipes.';
    case 'capristo-02be04103001':
    case 'capristo-02be03503001': return 'An ECE-approved replacement for the factory rear muffler.';
    case 'capristo-02ma09303001': return 'Includes centre muffler replacement pipes and EVCU-1 valve control.';
    case 'capristo-02fe03203001': return 'A fixed-sound exhaust with polished stainless steel tailpipes.';
    case 'capristo-02fe05803004': return 'For carburettor cars without factory catalysts. Includes the EVCU-1 controller.';
    case 'capristo-ferrari-308-328-us-valved-exhaust': return 'For US cars originally fitted with catalysts. Includes the EVCU-1 controller. For motorsport use only.';
    case 'capristo-ferrari-308-328-mondial-exhaust': return 'For cars without catalysts. Choose valve control or a fixed sound level. For motorsport use only.';
    case 'capristo-02fe03003001': return 'The Sound 1/3 exhaust comes with ECE approval.';
    case 'capristo-02fe03003005': return 'Replace the original bypass valve and vacuum actuator.';
    case 'capristo-02fe05905004': return 'Includes both manifolds and the pre-catalyst replacement pipes.';
    case 'capristo-02fe05905001': return 'Left and right manifolds for cars without factory catalysts.';
    case 'capristo-ferrari-testarossa-1985-1987-exhaust': return 'For cars without factory catalysts. The matching adapters are included.';
    case 'capristo-02fe02703001': return 'The rear muffler includes both catalyst replacement pipes. For motorsport use only.';
    case 'capristo-02fe08303001': return 'The California T exhaust includes a remote control kit.';
    case 'capristo-ferrari-california-sport-catalysts': return 'Choose straight pipes or an X-pipe, with or without heat protection. For motorsport use only.';
    case 'capristo-02fe13903001': return 'Includes a programmable CES-3 controller for the exhaust valves.';
    case 'capristo-02fe06503001': return 'Replace the factory exhaust with the complete CAPRISTO F50 system.';
    case 'capristo-02fe06403003':
    case 'capristo-02fe06403009': return 'Retain the factory valve controls with the CAPRISTO exhaust.';
    case 'capristo-02fe08303009': return 'These downpipes include heat protection and 250-cell catalysts.';
    case 'capristo-02fe08303008': return 'Straight pipes replace the centre silencer. For track use only.';
  }
  const value = part.selectedOptions.map(o => o.value).join(' ');
  if (part.selectedOptions[0]?.name === 'Secondary catalysts') {
    return 'CES-3 keeps the factory secondary catalysts. EVCU-1 replaces them.';
  }
  if (name === 'Centre muffler replacement') return 'Replace the centre section between the catalysts and the rear muffler.';
  if (/cat replacement pipes/i.test(name) || value.includes('Replacement pipes') || value === 'Catless')
    return 'These pipes replace the catalytic converters. For motorsport use only.';
  if (name === 'Complete exhaust') return 'The quoted price covers the full exhaust and your selected catalysts.';
  if (/catalyst|downpipe/i.test(name) && !/muffler/i.test(name)) {
    return /100-cell/.test(value) ? 'The 100-cell core is more open than the 250-cell option. For motorsport use only.'
      : 'Sport catalysts replace the factory converters. The cell count describes the density of the core.';
  }
  if (name === 'X-pipe') return 'An X-shaped crossover connects the two exhaust paths ahead of the rear muffler.';
  if (name === 'Manifolds') return 'Replace the factory manifolds where the exhaust gases leave the engine.';
  if (name === 'Tailpipes') return 'Choose the outer material and insert colour for the exhaust outlets.';
  if (name === 'Valved GPF replacement pipes') return 'These valved pipes replace the petrol particulate filters. For motorsport use only.';
  if (name === 'OPF replacement pipes') return 'These pipes replace the petrol particulate filter. For motorsport use only.';
  if (name === 'Rear muffler') return 'Replace the factory rear muffler and select the matching valve control.';
  if (/catless/.test(name)) return 'The rear muffler comes with pipes that replace the catalysts. For motorsport use only.';
  if (/Non-valved/.test(value)) return 'Choose a fixed sound level. This exhaust has no switchable valves.';
  if (/Without muffler/.test(value)) return 'This configuration removes the rear muffler.';
  if (name === 'Rear muffler and OPF pipes') return 'The rear muffler and OPF pipes are supplied together.';
  if (/with sport cats/.test(name)) return 'The rear muffler, sport catalysts and selected tailpipes are priced together.';
  if (name === 'Valved exhaust' && /sport cats/.test(value)) return 'This system includes sport catalysts. No separate catalyst set is needed.';
  if (value.includes('OPF replacement')) return 'This package includes the rear muffler and OPF replacement pipes.';
  if (value.includes('Rear silencer only')) return 'Change the rear silencer and keep the original catalysts. Select the valve type fitted to your car.';
  if (value.includes('2WD') || value.includes('4WD')) return 'Match the valve type and drivetrain to your car. The price includes the rear silencer and catalysts.';
  if (/Valved|CES-3/.test(name + ' ' + value)) return 'Exhaust valves change the sound by switching the path gases take through the system.';
  return 'Choose the finish of the tailpipes supplied with this exhaust.';
}
