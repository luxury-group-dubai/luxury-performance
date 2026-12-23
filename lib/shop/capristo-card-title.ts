// Compare complete vehicle names, keeping the original casing and trim text on the card.
function key(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[- ]/g, '').toLowerCase();
}

function consumeName(text: string, name: string) {
  const target = key(name);
  for (const word of text.matchAll(/\S+/g)) {
    const end = word.index + word[0].length;
    const prefix = key(text.slice(0, end));
    if (prefix === target) return text.slice(end).trimStart();
    if (!target.startsWith(prefix)) break;
  }
  return text;
}

function compactPart(name: string) {
  return name
    .replace(/^Exhaust System with Bypass Valves and Metal Heat Shield$/, 'Valved Exhaust with Metal Heat Shield')
    .replace(/^Exhaust System with Electronic Valves(?= - |$)/, 'Electronic Valved Exhaust')
    .replace(/^Exhaust System with Vacuum-operated Valves(?= - |$)/, 'Vacuum-Valved Exhaust')
    .replace(/^Freely Configurable Tailpipes$/, 'Configurable Tailpipes')
    .replace(/^GPF Replacement Pipes with Electric Flaps$/, 'Valved GPF Replacement Pipes')
    .replace(/^3-Piece Engine Bay Cover Full Carbon$/, 'Carbon Engine Bay Cover (3-Piece)')
    .replace(/^Side Skirts Made of Carbon$/, 'Carbon Side Skirts')
    .replace(/^Design Package with Twin Tailpipes and Carbon Trim$/, 'Twin Tailpipes & Carbon Trim Kit')
    .replace(/^Front Spoiler (Left|Right)$/, 'Front Spoiler ($1)');
}

export function capristoCardTitle(title: string, selectedMake?: string, model?: string, productMake?: string) {
  const make = selectedMake ?? productMake;
  if (!make || make === 'Universal') return title;
  // Imported titles use both "Ferrari 296 Midpipes" and "Midpipes for Ferrari 296".
  const stripMake = (text: string) => {
    if (make === 'Mercedes-Benz' || make === 'Mercedes') {
      return text.replace(/^Mercedes(?:-Benz)?(?:-|\s+|$)/, '');
    }
    return consumeName(text, make);
  };
  let afterMake = stripMake(title);
  const source = title.includes(' for ') ? title : title.replace(/ \(for ([^()]+)\)$/, ' for $1');
  const split = afterMake === title ? source.indexOf(' for ') : -1;
  if (split >= 0) {
    if (/ (?:not approved|only|suitable)$/i.test(source.slice(0, split))) return title;
    const vehicle = source.slice(split + 5);
    afterMake = stripMake(vehicle);
    if (afterMake === vehicle) return title;
  }
  if (afterMake === title) return title;

  const modelText = afterMake.replace(/^AMG /, '');
  const modelName = make === 'Ferrari' && model === 'F430' && /^430\b/.test(modelText) ? '430' : model;
  const afterModel = modelName ? consumeName(modelText, modelName) : modelText;
  // Never leave a dangling connector or drop another model from a shared part.
  const remaining = afterModel === modelText || /^(?:and\b|or\b|[&/,–-])/i.test(afterModel) ? afterMake : afterModel;
  if (split < 0) return selectedMake && remaining ? remaining : title;
  const part = compactPart(source.slice(0, split));
  // Put fitment before the two-line cutoff. Keep installation notes with the part.
  if (!model) {
    const vehicle = selectedMake ? afterMake : source.slice(split + 5);
    const [car, note = ''] = vehicle.split(/ (?=\(for\b)/i, 2);
    return [car, part, note].filter(Boolean).join(' ');
  }
  if (!remaining) return part;
  return part + (remaining.startsWith('(') ? ' ' : ' for ') + remaining;
}
