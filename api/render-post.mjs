// /blog/<slug>: article page with its own title, canonical, schema and text already in the HTML.
import { article, missingArticle } from '../js/blog-render.mjs';
import { CACHE, getBlog, postHead, send, swap, template } from '../lib/blog-server.mjs';

const HTML = 'text/html; charset=utf-8';
const NOINDEX = '<title>Article not found | Shree Building Solutions</title>\n<meta name="robots" content="noindex">';

export default async function handler(req, res) {
  const slug = String(req.query?.slug ?? '');
  const page = await template('post.html');
  let data = null;
  if (/^[a-z0-9-]{1,80}$/.test(slug)) {
    try { data = await getBlog('/post?slug=' + encodeURIComponent(slug)); }
    catch (e) {
      // Admin app unreachable: send the empty page (js/blog.js retries) and tell search engines to come back.
      console.error(e);
      res.setHeader('Retry-After', '300');
      return send(res, 503, HTML, swap(page, '<!--HEAD-->', '<title>Blog | Shree Building Solutions</title>'), 'no-store');
    }
  }
  if (!data?.post) {
    const html = swap(page, '<!--HEAD-->', NOINDEX).replace(/<!--ARTICLE-->[\s\S]*<!--\/ARTICLE-->/, () => missingArticle);
    return send(res, 404, HTML, html, 'public, max-age=0, s-maxage=60');
  }
  const html = swap(page, '<!--HEAD-->', postHead(data.post)).replace(/<!--ARTICLE-->[\s\S]*<!--\/ARTICLE-->/, () => article(data.post, data.related || []));
  send(res, 200, HTML, html, CACHE);
}
