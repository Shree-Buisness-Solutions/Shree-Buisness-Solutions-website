// /sitemap.xml: home, blog and every published article. New posts appear automatically.
import { SITE, esc, postUrl } from '../js/blog-render.mjs';
import { CACHE, getBlog, send } from '../lib/blog-server.mjs';

export default async function handler(req, res) {
  let posts;
  try { posts = (await getBlog('/posts'))?.posts || []; }
  catch (e) {
    // Better a "try later" than a sitemap that has lost its articles.
    console.error(e);
    res.setHeader('Retry-After', '300');
    return send(res, 503, 'text/plain; charset=utf-8', 'Sitemap temporarily unavailable', 'no-store');
  }
  const day = (p) => new Date(p.updatedAt || p.publishedAt).toISOString();
  const newest = posts.map(day).sort().at(-1);
  const row = (loc, mod, image) => `  <url><loc>${esc(loc)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}${image ? `<image:image><image:loc>${esc(image)}</image:loc></image:image>` : ''}</url>`;
  const rows = [row(`${SITE}/`), row(`${SITE}/blog`, newest), ...posts.map((p) => row(postUrl(p.slug), day(p), p.cover?.url))];
  send(res, 200, 'application/xml; charset=utf-8', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.join('\n')}
</urlset>
`, CACHE);
}
