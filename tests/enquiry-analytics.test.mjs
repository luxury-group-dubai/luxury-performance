import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const calls = [];
let failVercel = false;
function loadModule(name, requireModule) {
  const testModule = { exports: {} };
  const code = ts.transpileModule(readFileSync(new URL(`../lib/${name}.ts`, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function('require', 'module', 'exports', code)(requireModule, testModule, testModule.exports);
  return testModule.exports;
}
const consent = loadModule('analytics-consent');
const { contactChannel, enquirySource, analyticsUrl, trackEnquiryEvent } = loadModule('enquiry-analytics', name => {
  if (name === './analytics-consent') return consent;
  assert.equal(name, '@vercel/analytics');
  return { track: (...args) => {
    if (failVercel) throw new Error('Blocked');
    calls.push(args);
  } };
});

test('recognizes contact links without accepting lookalike WhatsApp hosts', () => {
  assert.equal(contactChannel('https://wa.me/971565155886?text=private'), 'whatsapp');
  assert.equal(contactChannel('https://api.whatsapp.com/send?phone=123'), 'whatsapp');
  assert.equal(contactChannel('tel:+971565155886'), 'phone');
  assert.equal(contactChannel('mailto:info@luxuryperformance.com?subject=private'), 'email');
  for (const href of ['https://wa.me.evil.test', 'https://example.com/?next=https://wa.me', 'javascript:alert(1)', '/contact', 'bad']) {
    assert.equal(contactChannel(href), undefined);
  }
  assert.equal(enquirySource('luper_reply'), 'luper_reply');
  assert.equal(enquirySource('customer private text'), undefined);
});

test('Google analytics runs only on the two production storefront hosts', () => {
  for (const host of ['luxuryperformance.com', 'www.luxuryperformance.com']) {
    assert.equal(consent.isLiveAnalyticsHost(host), true);
  }
  for (const host of ['localhost', 'preview.vercel.app', 'lxpforged.com', 'checkout.luxuryperformance.com', 'luxuryperformance.com.example.org']) {
    assert.equal(consent.isLiveAnalyticsHost(host), false);
  }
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
      localStorage: { getItem: () => 'accepted' },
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

test('enquiry tracking respects first visit, refusal, withdrawal and inaccessible storage', () => {
  const original = globalThis.window;
  const google = [];
  const before = calls.length;
  const state = new Map();
  try {
    globalThis.window = {
      location: new URL('https://www.luxuryperformance.com/contact'),
      gtag: (...args) => google.push(args),
      localStorage: { getItem: key => state.get(key) ?? null, setItem: (key, value) => state.set(key, value) },
    };
    trackEnquiryEvent('phone_click');
    consent.saveAnalyticsConsent('rejected');
    trackEnquiryEvent('phone_click');
    assert.equal(calls.length, before);
    assert.equal(google.length, 0);
    consent.saveAnalyticsConsent('accepted');
    trackEnquiryEvent('phone_click');
    assert.equal(calls.length, before + 1);
    consent.saveAnalyticsConsent('rejected');
    trackEnquiryEvent('phone_click');
    globalThis.window.localStorage.getItem = () => { throw new Error('Unavailable'); };
    trackEnquiryEvent('phone_click');
    assert.equal(calls.length, before + 1);
    assert.equal(google.length, 1);
  } finally {
    if (original === undefined) delete globalThis.window;
    else globalThis.window = original;
  }
});

test('cookie cleanup expires analytics cookies on the host and parent domain while preserving the cart', () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const writes = [];
  try {
    globalThis.window = { location: new URL('https://www.luxuryperformance.com') };
    globalThis.document = {
      get cookie() { return '_ga=sample; _ga_TEST=sample; lxp_shop_cart=sample; preference=sample'; },
      set cookie(value) { writes.push(value); },
    };
    consent.clearAnalyticsCookies();
    assert.deepEqual(writes, ['_ga', '_ga_TEST'].flatMap(name =>
      [`${name}=; Max-Age=0; Path=/`, `${name}=; Max-Age=0; Path=/; Domain=luxuryperformance.com`]));
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
});
