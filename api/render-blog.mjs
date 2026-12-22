// /blog: list of articles, with the links already in the HTML.
import { card, featuredCard } from '../js/blog-render.mjs';
import { CACHE, getBlog, listSchema, send, swap, template } from '../lib/blog-server.mjs';

export default async function handler(req, res) {
  let html = await template('blog.html');
  let posts = [], cache = CACHE;
  try { posts = (await getBlog('/posts'))?.posts || []; }
  catch (e) { console.error(e); cache = 'no-store'; } // js/blog.js then loads the list itself
  html = swap(html, '<!--SCHEMA-->', listSchema(posts));
  if (posts.length) {
    html = swap(html, '<!--FEATURED-->', featuredCard(posts[0]));
    html = swap(html, '<!--POSTS-->', posts.slice(1).map(card).join(''));
  }
  send(res, 200, 'text/html; charset=utf-8', html, cache);
}
