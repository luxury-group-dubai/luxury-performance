import { createHmac, randomUUID } from 'node:crypto';
import { isIP } from 'node:net';

const dailyCents = 1000;
const perVisitor = 3;
// Reserve before the paid call, including concurrent edits. Missing usage,
// timeouts and failed settlements keep the full reservation until reset.
const reserveCents = 100;
const host = 'www.luxuryperformance.com';

export function productionUploads(env: NodeJS.ProcessEnv = process.env) {
  const siteKey = env.VOLTRIX_TURNSTILE_SITE_KEY?.trim();
  const secret = env.VOLTRIX_TURNSTILE_SECRET_KEY?.trim();
  const url = env.KV_REST_API_URL;
  const token = env.KV_REST_API_TOKEN;
  if (env.VERCEL_ENV !== 'production' || env.VERCEL !== '1' || !env.OPENAI_API_KEY ||
      !siteKey || !secret || !url?.startsWith('https://') || !token ||
      /^[123]x0{10}/.test(siteKey) || /^[123]x0{10}/.test(secret)) return null;
  return { siteKey, secret, url, token };
}
type Settings = NonNullable<ReturnType<typeof productionUploads>>;

export function permittedOrigin(request: Request, local: boolean) {
  const hostname = request.headers.get('host');
  if (!hostname || request.headers.get('sec-fetch-site') === 'cross-site') return false;
  if (local ? !/^(localhost|127\.0\.0\.1):3000$/.test(hostname) : hostname !== host) return false;
  return request.headers.get('origin') === (local ? 'http://' : 'https://') + hostname;
}

export async function verifiedVisitor(request: Request, config: Settings) {
  const token = request.headers.get('x-voltrix-verification')?.trim();
  // Only use Vercel's overwritten address. Never trust a browser-provided forwarding chain.
  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim();
  if (!token || token.length > 2048 || !ip || !isIP(ip)) return null;
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body: new URLSearchParams({ secret: config.secret, response: token, remoteip: ip }),
    redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Verification unavailable');
  const check = await response.json();
  if (check.success !== true || check.hostname !== host || check.action !== 'voltrix_upload') return null;
  return ip;
}

// A single Redis hash per Dubai day. Reserve and settle within the same key
// even when a generation crosses midnight. A settlement can only run once.
const reserve = `
local spent = tonumber(redis.call('HGET', KEYS[1], 'cents') or '0')
local count = tonumber(redis.call('HGET', KEYS[1], ARGV[1]) or '0')
if count >= tonumber(ARGV[2]) then return 'visitor' end
if spent + tonumber(ARGV[3]) > tonumber(ARGV[4]) then return 'budget' end
if redis.call('HSETNX', KEYS[1], ARGV[5], ARGV[3]) ~= 1 then return 'duplicate' end
redis.call('HINCRBY', KEYS[1], 'cents', ARGV[3])
redis.call('HINCRBY', KEYS[1], ARGV[1], 1)
redis.call('EXPIREAT', KEYS[1], ARGV[6])
return 'ok'`;

const settle = `
local held = redis.call('HGET', KEYS[1], ARGV[1])
if not held then return 'closed' end
redis.call('HINCRBY', KEYS[1], 'cents', tonumber(ARGV[2]) - tonumber(held))
redis.call('HDEL', KEYS[1], ARGV[1])
return 'ok'`;

async function ledger(config: Settings, script: string, day: string, ...args: (string | number)[]) {
  const response = await fetch(config.url, {
    method: 'POST', headers: { Authorization: 'Bearer ' + config.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', script, '1', day, ...args.map(String)]),
    cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Voltrix quota unavailable');
  const data = await response.json();
  if (data.error || !data.result) throw new Error('Invalid quota response');
  return data.result;
}

// gpt-image-2.6-flare, one non-streaming edit. Conservatively bill all input
// at the higher image rate ($8/M), output at $30/M and round up to cents.
export function editCost(usage?: { input_tokens: number; output_tokens: number }) {
  if (!usage || !Number.isSafeInteger(usage.input_tokens) || !Number.isSafeInteger(usage.output_tokens)
    || usage.input_tokens <= 0 || usage.output_tokens <= 0) return reserveCents;
  return Math.ceil((usage.input_tokens * 8 + usage.output_tokens * 30) / 10000);
}

export async function reservePreview(config: Settings, ip: string, now = Date.now()) {
  const offset = 4 * 3600;
  const date = Math.floor((now / 1000 + offset) / 86400);
  const day = 'voltrix:uploads:v1:' + date;
  const expires = (date + 1) * 86400 - offset + 600;
  const visitor = createHmac('sha256', config.secret).update(day + ':' + ip).digest('hex');
  const id = randomUUID();
  const decision = await ledger(config, reserve, day, visitor, perVisitor, reserveCents, dailyCents, id, expires);
  if (decision === 'visitor' || decision === 'budget') return decision as 'visitor' | 'budget';
  if (decision !== 'ok') throw new Error('Quota reservation refused');
  return async (usage: Parameters<typeof editCost>[0]) => {
    const cost = editCost(usage);
    if (cost > reserveCents) console.error('Voltrix cost exceeded its reserve', cost);
    await ledger(config, settle, day, id, cost);
  };
}
