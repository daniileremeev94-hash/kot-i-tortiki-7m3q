/**
 * Cloudflare Worker: API рейтинга для игры «Кот и Тортики».
 *
 * Привязка KV:  LB   (создать: wrangler kv namespace create LB)
 * Переменные:   ALLOWED_ORIGINS — список origin'ов через запятую (см. wrangler.toml)
 *               RL_SALT         — необязательная соль для хеширования IP (wrangler secret put RL_SALT)
 *
 * Эндпоинты:
 *   GET  /scores  -> { v: 1, scores: [{ p, n, d, t }, ...] }   (топ-200, только чтение)
 *   POST /score   тело { v: 1, p, n, d } -> { v: 1, ok: true, scores: [...] }
 *
 * Каждый игрок хранится под своим ключом score:<pid>, поэтому один клиент
 * не может перезаписать или удалить чужие записи (в отличие от старого
 * «общего JSON-бакета»). Рекорд только повышается, ник можно сменить
 * при том же расстоянии.
 */

const MAX_ENTRIES = 200;
const NAME_MAX = 16;
const PID_RE = /^p-[a-z0-9-]{6,48}$/;
const NAME_RE = /^[\p{L}\p{N} '-]+$/u;
const BAD_CTRL_RE = /[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\ufeff]/;
const MAX_DIST = 999999;
const MAX_BODY = 1024;
const RATE_LIMIT_PER_MIN = 12;
const KV_PREFIX = 'score:';
const RATE_PREFIX = 'rl:';

/* Короткий список грубых корней (основная фильтрация — на клиенте). */
const BAD_ROOTS = [
  'fuck', 'shit', 'bitch', 'cunt', 'asshole', 'dick', 'pussy', 'whore', 'slut',
  'nigger', 'nigga', 'faggot', 'retard', 'porn', 'hitler', 'nazi',
  'pizd', 'ebal', 'yebal', 'suka', 'blya', 'huy', 'hui', 'mudak', 'gandon', 'dolboeb',
  'pendej', 'mierda', 'puta', 'puto', 'cabron', 'verga', 'zorra', 'chinga', 'maricon'
];

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

function corsHeaders(origin, env) {
  const h = { 'Vary': 'Origin' };
  if (origin && allowedOrigins(env).includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'content-type, accept';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

function json(data, status, origin, env, extra) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer'
    }, corsHeaders(origin, env), extra || {})
  });
}

function cleanName(raw) {
  if (typeof raw !== 'string') return null;
  let s = raw.normalize('NFC').replace(/[\u2019\u2018`\u00b4]/g, "'").replace(/\s+/g, ' ').trim();
  if (!s || s.length > NAME_MAX) return null;
  if (BAD_CTRL_RE.test(s)) return null;
  if (!NAME_RE.test(s)) return null;
  const letters = s.replace(/[^\p{L}]/gu, '');
  if (letters.length < 2) return null;
  const low = s.toLowerCase().replace(/[\u0451]/g, '\u0435');
  if (BAD_ROOTS.some(w => low.includes(w))) return null;
  return s;
}

async function ipHash(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || '';
  const data = new TextEncoder().encode(ip + '|' + String(env.RL_SALT || 'cat-cakes-lb'));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function rateLimited(request, env) {
  const minute = Math.floor(Date.now() / 60000);
  const key = RATE_PREFIX + (await ipHash(request, env)) + ':' + minute;
  const cur = parseInt(await env.LB.get(key), 10) || 0;
  if (cur >= RATE_LIMIT_PER_MIN) return true;
  await env.LB.put(key, String(cur + 1), { expirationTtl: 120 });
  return false;
}

async function listScores(env) {
  const out = [];
  let cursor;
  do {
    const res = await env.LB.list({ prefix: KV_PREFIX, cursor, limit: 1000 });
    const keys = (res.keys || []).map(k => k.name);
    if (keys.length) {
      const map = await env.LB.get(keys, 'json');
      if (map) for (const v of map.values()) if (v) out.push(v);
    }
    cursor = res.list_complete ? null : res.cursor;
  } while (cursor);
  out.sort((a, b) => b.d - a.d || a.t - b.t);
  return out.slice(0, MAX_ENTRIES).map(e => ({ p: e.p, n: e.n, d: e.d, t: e.t }));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      if (!origin || !allowedOrigins(env).includes(origin)) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    }

    if (url.pathname === '/scores' && request.method === 'GET') {
      if (!env.LB) return json({ ok: false, error: 'kv_not_configured' }, 500, origin, env);
      const scores = await listScores(env);
      return json({ v: 1, scores }, 200, origin, env);
    }

    if (url.pathname === '/score' && request.method === 'POST') {
      if (!origin || !allowedOrigins(env).includes(origin)) {
        return json({ ok: false, error: 'origin_not_allowed' }, 403, origin, env);
      }
      if (!env.LB) return json({ ok: false, error: 'kv_not_configured' }, 500, origin, env);

      const declaredLen = Number(request.headers.get('content-length') || 0);
      if (declaredLen > MAX_BODY) return json({ ok: false, error: 'too_large' }, 413, origin, env);
      const ct = (request.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) return json({ ok: false, error: 'bad_content_type' }, 415, origin, env);

      if (await rateLimited(request, env)) {
        return json({ ok: false, error: 'rate_limited' }, 429, origin, env, { 'retry-after': '60' });
      }

      const text = await request.text();
      if (text.length > MAX_BODY) return json({ ok: false, error: 'too_large' }, 413, origin, env);
      let body = null;
      try { body = JSON.parse(text); } catch (e) { body = null; }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json({ ok: false, error: 'bad_json' }, 400, origin, env);
      }

      const p = typeof body.p === 'string' ? body.p : '';
      if (!PID_RE.test(p)) return json({ ok: false, error: 'bad_pid' }, 400, origin, env);
      const n = cleanName(body.n);
      if (!n) return json({ ok: false, error: 'bad_name' }, 400, origin, env);
      const d = Number(body.d);
      if (!Number.isInteger(d) || d < 1 || d > MAX_DIST) {
        return json({ ok: false, error: 'bad_distance' }, 400, origin, env);
      }

      const key = KV_PREFIX + p;
      const prev = await env.LB.get(key, 'json');
      let entry;
      if (prev && prev.d > d) {
        entry = prev; // рекорд не понижаем
      } else if (prev && prev.d === d) {
        entry = { p, n, d, t: prev.t || Date.now() }; // смена ника при том же рекорде
      } else {
        entry = { p, n, d, t: Date.now() };
      }
      if (!prev || entry !== prev) {
        await env.LB.put(key, JSON.stringify(entry), { expirationTtl: 60 * 60 * 24 * 90 });
      }

      const scores = await listScores(env);
      return json({ v: 1, ok: true, scores }, 200, origin, env);
    }

    return json({ ok: false, error: 'not_found' }, 404, origin, env);
  }
};
