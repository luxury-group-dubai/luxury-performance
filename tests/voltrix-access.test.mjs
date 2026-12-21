import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { POST } from './voltrix-route.mjs';
import { productionUploads, reservePreview, editCost } from '../lib/voltrix-access.ts';

const host = 'www.luxuryperformance.com';
const env = {
  NODE_ENV: 'production', VERCEL: '1', VERCEL_ENV: 'production', OPENAI_API_KEY: 'mock',
  VOLTRIX_TURNSTILE_SITE_KEY: 'mock-site', VOLTRIX_TURNSTILE_SECRET_KEY: 'mock-secret',
  KV_REST_API_URL: 'https://ledger.invalid', KV_REST_API_TOKEN: 'mock-redis',
};
const config = productionUploads(env);
const ip = '192.0.2.24';
const valid = { success: true, hostname: host, action: 'voltrix_upload' };
const jpg = await sharp({ create: { width: 960, height: 640, channels: 3, background: '#aaa' } }).jpeg().toBuffer();

function send(headers = {}, body = jpg) {
  return POST(new Request('https://' + host + '/api/voltrix', {
    method: 'POST', body, headers: {
      host, origin: 'https://' + host, 'content-type': 'image/jpeg', 'content-length': String(body.length),
      'x-voltrix-preview': 'prepare', 'x-vercel-forwarded-for': ip, 'x-voltrix-verification': 'proof', ...headers,
    },
  }));
}

function mockServices(t) {
  const before = process.env;
  process.env = { ...env };
  t.after(() => { process.env = before; });
  const mock = { check: valid, result: 'ok', commands: [], edits: 0, checks: 0 };
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      mock.checks++;
      assert.equal(body.get('remoteip'), ip);
      assert.equal(body.get('response'), 'proof');
      return Response.json(mock.check);
    }
    if (url === env.KV_REST_API_URL) {
      assert.ok(!body.includes(ip));
      mock.commands.push(JSON.parse(body));
      return Response.json({ result: mock.result });
    }
    assert.equal(url, 'https://api.openai.com/v1/images/edits');
    mock.edits++;
    if (mock.timeout) throw new DOMException('Timed out', 'TimeoutError');
    return Response.json({ data: [{ b64_json: jpg.toString('base64') }], usage: mock.usage });
  });
  return mock;
}

test('production uploads require all server settings and refuse test widgets and preview deployments', async t => {
  const mock = mockServices(t);
  assert.ok(config);
  for (const key of Object.keys(env).filter(k => k !== 'NODE_ENV')) {
    assert.equal(productionUploads({ ...env, [key]: '' }), null);
  }
  assert.equal(productionUploads({ ...env, VOLTRIX_TURNSTILE_SITE_KEY: '1x00000000000000000000AA' }), null);
  process.env.VERCEL_ENV = 'preview';
  assert.equal((await send()).status, 403);
  assert.equal(mock.checks, 0);
  assert.equal(mock.edits, 0);
});

test('only verified first-party uploads can reserve funds', async t => {
  const mock = mockServices(t);
  for (const headers of [{ origin: 'https://other.invalid' }, { 'x-voltrix-verification': '' },
    { 'x-vercel-forwarded-for': '', 'x-forwarded-for': ip }, { 'sec-fetch-site': 'cross-site' }]) {
    assert.equal((await send(headers)).status, 403);
  }
  assert.equal(mock.checks, 0);
  for (const change of [{ success: false }, { hostname: 'other.invalid' }, { action: 'login' }]) {
    mock.check = { ...valid, ...change };
    assert.equal((await send()).status, 403);
  }
  mock.check = valid;
  assert.equal((await send({}, Buffer.from('invalid'))).status, 400);
  assert.equal(mock.commands.length, 0);
  assert.equal(mock.edits, 0);
});

test('limits and ledger failures block the paid request', async t => {
  const mock = mockServices(t);
  for (const result of ['visitor', 'budget', null, 'unexpected']) {
    mock.result = result;
    assert.equal((await send()).status, result === 'visitor' || result === 'budget' ? 429 : 503);
  }
  assert.equal(mock.edits, 0);
});

test('reserve before generation, settle rounded usage once and keep unknown charges reserved', async t => {
  const mock = mockServices(t);
  mock.usage = { input_tokens: 1001, output_tokens: 4000 };
  const preview = await send();
  assert.equal(preview.status, 200);
  assert.equal(preview.headers.get('cache-control'), 'private, no-store');
  assert.equal(mock.edits, 1);
  const [hold, settle] = mock.commands;
  assert.deepEqual(hold.slice(5, 8), ['3', '100', '1000']);
  assert.equal(hold[3], settle[3]);
  assert.deepEqual(settle.slice(4), [hold[8], '13']);
  assert.equal(editCost(), 100);
  assert.equal(editCost({ output_tokens: 10 }), 100);
  mock.timeout = true;
  assert.equal((await send()).status, 502);
  assert.equal(mock.commands.length, 3);
});

test('visitor identifiers rotate at Dubai midnight and delayed settlement stays on the original day', async t => {
  const mock = mockServices(t);
  const midnight = Date.parse('2026-12-21T00:00:00+04:00');
  const settle = await reservePreview(config, ip, midnight - 1);
  await reservePreview(config, ip, midnight - 2);
  await reservePreview(config, ip, midnight);
  await settle(undefined);
  const [before, sameDay, after, charge] = mock.commands;
  assert.equal(before[4], sameDay[4]);
  assert.notEqual(before[4], after[4]);
  assert.equal(Number(before[9]), midnight / 1000 + 600);
  assert.notEqual(before[3], after[3]);
  assert.equal(before[3], charge[3]);
  assert.equal(charge[5], '100');
});
