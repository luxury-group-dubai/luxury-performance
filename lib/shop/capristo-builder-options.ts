import type { Section } from './capristo-ferrari-builder';

type Option = Section['options'][number];

function finishKind(name: string) {
  if (name === 'Tailpipe outer material' || name === 'Tip material') return 'Outer material';
  if (name === 'Tailpipe insert colour' || name === 'Insert colour') return 'Insert colour';
}

export function finishName(value: string) {
  if (value === 'Black chrome-plated aluminium' || value === 'Black chrome aluminium') return 'Black chrome';
  if (value === 'Silver-grey') return 'Silver / Grey';
  return value;
}

// Corvette C7 stores the material and insert as a single Shopify option.
// Split it only for display. Each choice still points to a real variant.
function displayFields(option: Option) {
  return option.selectedOptions.flatMap(field => {
    if (field.name !== 'Tip finish' || !field.value.includes(' / ')) return [field];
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
    if (/muffler|exhaust|silencer/i.test(name) && !/centre/i.test(name)) return 'Keep the factory exhaust in place.';
    if (/catalyst|downpipe/i.test(name)) return 'Keep the original catalytic converters.';
    if (/GPF|OPF/.test(name)) return 'Keep the original particulate filters.';
    return 'Keep the factory centre section.';
  }
  if (part.note) return part.note;
  switch (part.handle) {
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
  if (value.includes('Replacement pipes')) return 'These pipes replace the catalytic converters. For motorsport use only.';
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
  if (name === 'Centre muffler replacement') return 'Replace the centre section between the catalysts and the rear muffler.';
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
