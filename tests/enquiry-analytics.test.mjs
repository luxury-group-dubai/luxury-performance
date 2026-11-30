import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const calls = [];
let failVercel = false;
const module = { exports: {} };
const code = ts.transpileModule(readFileSync(new URL('../lib/enquiry-analytics.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
new Function('require', 'module', 'exports', code)(() => ({ track: (...args) => {
  if (failVercel) throw new Error('Blocked');
  calls.push(args);
} }), module, module.exports);
const { contactChannel, enquirySource, analyticsUrl, trackEnquiryEvent } = module.exports;

test('recognizes contact links without accepting lookalike WhatsApp hosts', () => {
  assert.equal(contactChannel('https://wa.me/971565155886?text=private'), 'whatsapp');
  assert.equal(contactChannel('https://api.whatsapp.com/send?phone=123'), 'whatsapp');
  assert.equal(contactChannel('tel:+971565155886'), 'phone');
  for (const href of ['https://wa.me.evil.test', 'https://example.com/?next=https://wa.me', 'javascript:alert(1)', '/contact', 'bad']) {
    assert.equal(contactChannel(href), undefined);
  }
  assert.equal(enquirySource('luper_reply'), 'luper_reply');
  assert.equal(enquirySource('customer private text'), undefined);
});

test('removes prefilled enquiry details from analytics URLs', () => {
  assert.equal(analyticsUrl('https://www.luxuryperformance.com/contact?vehicle=private&details=secret#message'),
    'https://www.luxuryperformance.com/contact');
});

test('records only source and path, isolates previews, and survives blocked analytics', () => {
  const google = [];
  const original = globalThis.window;
  try {
    globalThis.window = {
      location: new URL('https://www.luxuryperformance.com/contact?name=private&details=secret'),
      gtag: (...args) => google.push(args),
    };
    trackEnquiryEvent('whatsapp_click', { source: 'contact_form' });
    assert.deepEqual(calls.at(-1), ['whatsapp_click', { source: 'contact_form', page_path: '/contact' }]);
    assert.equal(google.at(-1)[2].page_location, 'https://www.luxuryperformance.com/contact');
    assert.doesNotMatch(JSON.stringify([...calls, ...google]), /private|secret/);
    globalThis.window.location = new URL('http://localhost:3011/contact');
    trackEnquiryEvent('luper_open');
    assert.equal(google.length, 1);
    failVercel = true;
    globalThis.window.location = new URL('https://www.luxuryperformance.com/contact');
    globalThis.window.gtag = () => { throw new Error('Blocked'); };
    assert.doesNotThrow(() => trackEnquiryEvent('whatsapp_click', { source: 'contact_form' }));
    delete globalThis.window;
    assert.doesNotThrow(() => trackEnquiryEvent('luper_open'));
  } finally {
    failVercel = false;
    if (original === undefined) delete globalThis.window;
    else globalThis.window = original;
  }
});
