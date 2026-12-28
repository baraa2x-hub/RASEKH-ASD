// Counts visits and downloads of the Free Setup. Totals per day only: no cookies, no IP, no names.
// The rest of the site is served as plain files and does not pass through here (see wrangler.jsonc).
import { DurableObject } from 'cloudflare:workers';

// SHA-256 of the owner's long random key. The key itself is never in this repo.
const KEY_HASH = 'dcdb89c98cbdd840da694bfc593d7fd6a7f3d58ca3d36736de7a247a09f64e37';
const FREE_ZIP = /^\/downloads\/Rasekh-ASD-Free-Setup-v([\d.]+)\.zip$/;
const BOT = /bot|crawl|spider|slurp|preview|scan|monitor|headless|curl|wget|python|node-fetch|axios|go-http/i;

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());

export class Counter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS counts (day TEXT, kind TEXT, label TEXT, n INTEGER, PRIMARY KEY (day, kind, label))');
  }
  add(day, kind, label = '') {
    this.ctx.storage.sql.exec('INSERT INTO counts VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', day, kind, label);
  }
  all() {
    return this.ctx.storage.sql.exec('SELECT day, kind, label, n FROM counts ORDER BY day').toArray();
  }
}

const counter = (env) => env.COUNTER.get(env.COUNTER.idFromName('site'));

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

async function isOwner(request) {
  const key = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('') === KEY_HASH;
}

// A download must always work, so counting runs beside it and its errors are only logged.
function count(ctx, env, kind, label) {
  ctx.waitUntil((async () => counter(env).add(today(), kind, label))().catch((e) => console.error('count failed', e)));
}

// The Setup zips live in the private R2 bucket under their file name, not in this repo.
// A zip that is not in the bucket falls back to the site's own files.
async function serve(request, env, url) {
  const name = url.pathname.match(/^\/downloads\/([\w.-]+\.zip)$/)?.[1];
  if (!name || (request.method !== 'GET' && request.method !== 'HEAD')) return env.ASSETS.fetch(request);

  const head = await env.DOWNLOADS.head(name);
  if (!head) return env.ASSETS.fetch(request);

  const headers = new Headers({
    'Content-Type': 'application/zip',
    'Content-Length': String(head.size),
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    ETag: head.httpEtag,
  });
  if (request.method === 'HEAD') return new Response(null, { headers });
  if (request.headers.get('If-None-Match') === head.httpEtag) {
    headers.delete('Content-Length');
    return new Response(null, { status: 304, headers });
  }

  // One range only ("bytes=0-", "bytes=500-999", "bytes=-500"): enough for browsers that resume a download.
  const ifRange = request.headers.get('If-Range');
  const m = (!ifRange || ifRange === head.httpEtag) && request.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/);
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, head.size - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), head.size - 1) : head.size - 1;
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${head.size}` } });
    const part = await env.DOWNLOADS.get(name, { range: { offset: start, length: end - start + 1 } });
    headers.set('Content-Length', String(end - start + 1));
    headers.set('Content-Range', `bytes ${start}-${end}/${head.size}`);
    return new Response(part.body, { status: 206, headers });
  }

  const file = await env.DOWNLOADS.get(name);
  return new Response(file.body, { headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/hit') {
      if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin) return json({ ok: false }, 403);
      if (!BOT.test(request.headers.get('User-Agent') || '')) {
        count(ctx, env, 'visit');
        if (url.searchParams.has('new')) count(ctx, env, 'new');
      }
      return json({ ok: true });
    }

    if (url.pathname === '/api/stats') {
      if (!(await isOwner(request))) return json({ ok: false }, 401);
      return json({ ok: true, today: today(), rows: await counter(env).all() });
    }

    const response = await serve(request, env, url);
    const zip = url.pathname.match(FREE_ZIP);
    if (zip && request.method === 'GET' && (response.status === 200 || response.status === 206) && !BOT.test(request.headers.get('User-Agent') || '')) {
      // Range pieces after the first belong to a download that is already counted.
      const range = request.headers.get('Range');
      if (!range || /^bytes=0-/.test(range)) {
        const fromSite = (request.headers.get('Referer') || '').startsWith(url.origin + '/');
        count(ctx, env, fromSite ? 'dl_site' : 'dl_link', zip[1]);
      }
    }
    return response;
  },
};
