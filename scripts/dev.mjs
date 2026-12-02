// Zero-dependency local dev server for the static site.
//   npm run dev  → http://localhost:3000
// Mirrors vercel.json: clean URLs, /blog/<slug> → post.html,
// and /api/blog/* is proxied to the admin app's public API (ADMIN_API_URL, default http://localhost:3001).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const loaded = [];
for (const f of ['.env.local', '.env', 'env.local.txt']) { // first value wins
  if (!existsSync(join(ROOT, f))) continue;
  loaded.push(f);
  for (const line of readFileSync(join(ROOT, f), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const PORT = Number(process.env.PORT) || 3000;
const ADMIN = (process.env.ADMIN_API_URL || 'http://localhost:3001').replace(/\/+$/, '');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};

async function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (/^\/blog\/[^/]+\/?$/.test(p)) p = '/post.html'; // article pages
  const clean = normalize(p).replace(/^([/\\])+/, '');
  let file = join(ROOT, clean);
  if (!file.startsWith(ROOT)) return null;
  try {
    const s = await stat(file);
    if (s.isDirectory()) file = join(file, 'index.html');
    await stat(file);
    return file;
  } catch {
    try { await stat(file + '.html'); return file + '.html'; } catch { return null; } // cleanUrls, like Vercel
  }
}

async function proxyBlog(req, res) {
  const target = ADMIN + req.url.replace(/^\/api\/blog/, '/api/public');
  try {
    const r = await fetch(target);
    res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' });
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: `Admin API not reachable at ${ADMIN}. Start the admin app (npm run dev in the admin repo).` }));
  }
}

createServer(async (req, res) => {
  if (req.url.startsWith('/api/blog/')) return proxyBlog(req, res);
  const file = await resolveFile(req.url || '/');
  if (!file) {
    const body = await readFile(join(ROOT, '404.html')).catch(() => 'Not found');
    res.writeHead(404, { 'Content-Type': TYPES['.html'] });
    return res.end(body);
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(await readFile(file));
}).listen(PORT, () => {
  console.log(`\n  settings from: ${loaded.join(', ') || 'none'}\n  Shree Building Solutions — dev server\n  ➜  http://localhost:${PORT}\n  blog API → ${ADMIN}/api/public\n`);
});
