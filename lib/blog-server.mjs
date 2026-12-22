// Shared by the Vercel functions in /api: fetches posts and fills the page templates.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SITE, esc, img, postUrl } from '../js/blog-render.mjs';

const ORG = { '@id': `${SITE}/#business` };
const PUBLISHER = { '@type': 'Organization', ...ORG, name: 'Shree Building Solutions', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/assets/sbs-logo-full.svg` } };

// Returns null on 404, throws when the admin app can't be reached.
export async function getBlog(path) {
  const base = (process.env.ADMIN_API_URL || 'https://admin.shreebuildingsolutions.in').replace(/\/+$/, '');
  const r = await fetch(base + '/api/public' + path, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Blog API returned ' + r.status);
  return r.json();
}

export const template = (name) => readFile(join(process.cwd(), 'templates', name), 'utf8');

export function send(res, status, type, body, cache) {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', cache);
  res.end(body);
}
export const CACHE = 'public, max-age=0, s-maxage=120, stale-while-revalidate=86400';

// Fails loudly if a template changes and a placeholder disappears.
export function swap(html, find, value) {
  if (!html.includes(find)) throw new Error('Template placeholder missing: ' + find);
  return html.replace(find, () => value);
}

const clip = (s, n) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[\s,.;:]+$/, '') + '…'; };
const jsonLd = (o) => `<script type="application/ld+json">\n${JSON.stringify(o).replace(/</g, '\\u003c')}\n</script>`;
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });

export function postHead(post) {
  const url = postUrl(post.slug);
  const full = `${post.title} | Shree Building Solutions`;
  const title = full.length <= 65 ? full : post.title; // Google cuts long titles; keep the useful part
  const desc = clip(post.excerpt || post.title, 158);
  const image = post.cover?.url ? img(post.cover.url, 1200, 630) : `${SITE}/assets/img/crew-green-epoxy.jpg`;
  const alt = post.cover?.alt || post.title;
  const modified = post.updatedAt || post.publishedAt;
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Shree Building Solutions">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(post.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:alt" content="${esc(alt)}">
<meta property="article:published_time" content="${esc(post.publishedAt)}">
<meta property="article:modified_time" content="${esc(modified)}">
<meta name="twitter:card" content="summary_large_image">
${jsonLd({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'BlogPosting', '@id': `${url}#article`, headline: post.title, description: desc, image: [image], datePublished: post.publishedAt, dateModified: modified, inLanguage: 'en-IN', mainEntityOfPage: url, isPartOf: { '@id': `${SITE}/blog#blog` }, author: { '@type': 'Organization', ...ORG, name: 'Shree Building Solutions', url: `${SITE}/` }, publisher: PUBLISHER },
    crumbs([['Home', `${SITE}/`], ['Blog', `${SITE}/blog`], [post.title, url]]),
  ] })}`;
}

export const listSchema = (posts) => jsonLd({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'Blog', '@id': `${SITE}/blog#blog`, name: 'Shree Building Solutions Blog', url: `${SITE}/blog`, inLanguage: 'en-IN', publisher: PUBLISHER, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', '@id': `${postUrl(p.slug)}#article`, headline: p.title, url: postUrl(p.slug), datePublished: p.publishedAt })) },
  crumbs([['Home', `${SITE}/`], ['Blog', `${SITE}/blog`]]),
] });
