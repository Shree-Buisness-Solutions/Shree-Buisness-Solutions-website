/* =========================================================
   Blog markup, shared by the browser (js/blog.js) and the server
   (api/*.mjs), so both always produce the same page.
   ========================================================= */
export const WA = '919982155510';
export const SITE = 'https://shreebuildingsolutions.in';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '');
export const img = (url, w, h) => {
  if (!url) return '';
  if (!/res\.cloudinary\.com\/.+\/image\/upload\//.test(url)) return url;
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_fill,g_auto,w_${w}${h ? ',h_' + h : ''}/`);
};
export const postUrl = (slug) => `${SITE}/blog/${encodeURIComponent(slug)}`;

export const card = (p, i = 0) => `
    <a class="post-card rv" style="--d:${(i % 3) * 0.07}s" href="/blog/${encodeURIComponent(p.slug)}">
      <div class="pc-img">${p.cover?.url ? `<img src="${esc(img(p.cover.url, 720, 450))}" alt="${esc(p.cover.alt || p.title)}" loading="lazy" width="720" height="450">` : ''}</div>
      <div class="pc-body">
        <div class="pc-meta"><span>${fmtDate(p.publishedAt)}</span><i></i><span>${p.readingMinutes || 1} min read</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.excerpt)}</p>
        <span class="read-more">Read article <span aria-hidden="true">→</span></span>
      </div>
    </a>`;

export const featuredCard = (first) => `
        <a class="featured rv" href="/blog/${encodeURIComponent(first.slug)}">
          <div class="f-img">${first.cover?.url ? `<img src="${esc(img(first.cover.url, 1200, 800))}" alt="${esc(first.cover.alt || first.title)}" width="1200" height="800">` : ''}</div>
          <div class="f-body">
            <span class="f-tag">Latest</span>
            <div class="pc-meta"><span>${fmtDate(first.publishedAt)}</span><i></i><span>${first.readingMinutes || 1} min read</span></div>
            <h2 class="display">${esc(first.title)}</h2>
            <p>${esc(first.excerpt)}</p>
            <span class="read-more">Read article <span aria-hidden="true">→</span></span>
          </div>
        </a>`;

export function article(post, related = []) {
  const url = postUrl(post.slug);
  const waShare = 'https://wa.me/?text=' + encodeURIComponent(post.title + ' ' + url);
  const waAsk = `https://wa.me/${WA}?text=` + encodeURIComponent(`Hi, I read "${post.title}" on your website and have a question about my site.`);
  return `
      <section class="article-top">
        <div class="wrap">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/blog">Blog</a></nav>
          <header class="article-head">
            <h1 class="display rv">${esc(post.title)}</h1>
            <p class="lead rv" style="--d:.08s">${esc(post.excerpt)}</p>
            <div class="byline rv" style="--d:.14s"><span class="who"><img src="/assets/sbs-logo.svg" alt="">Shree Building Solutions</span><i></i><time datetime="${esc(post.publishedAt)}">${fmtDate(post.publishedAt)}</time><i></i><span>${post.readingMinutes || 1} min read</span></div>
          </header>
          ${post.cover?.url ? `<figure class="article-cover rv-wipe"><picture><img src="${esc(img(post.cover.url, 1600, 800))}" srcset="${esc(img(post.cover.url, 800, 400))} 800w, ${esc(img(post.cover.url, 1600, 800))} 1600w, ${esc(img(post.cover.url, 2400, 1200))} 2400w" sizes="(max-width:1280px) 100vw, 1280px" alt="${esc(post.cover.alt || post.title)}" width="1600" height="800"></picture></figure>` : ''}
        </div>
      </section>
      <div class="wrap article-wrap">
        <div>
          <article class="prose" id="prose">${post.html}</article>
          <div class="article-cta rv">
            <div><h3 class="display">Seeing the same problem on your site?</h3><p>Send two or three photos. We'll tell you the cause and the fix.</p></div>
            <a class="btn btn-wa" href="${esc(waAsk)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>Send photos on WhatsApp</a>
          </div>
        </div>
        <aside class="article-side">
          <div class="share"><h4>Share</h4><div class="btns">
            <a href="${esc(waShare)}" target="_blank" rel="noopener"><svg aria-hidden="true" style="color:#25D366"><use href="#wa"/></svg>WhatsApp</a>
            <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21H9z"/></svg>LinkedIn</a>
            <button type="button" id="copyLink"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg><span>Copy link</span></button>
          </div></div>
          <div class="side-cta"><h4>Free site advice</h4><p>Leak or worn floor? Our team replies on WhatsApp.</p><a class="btn btn-wa" href="${esc(waAsk)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>+91 99821 55510</a></div>
        </aside>
      </div>
      ${related.length ? `<section class="sec related"><div class="wrap"><div class="sec-head"><h2 class="display rv">More from the blog</h2><a class="all-link rv" href="/blog">All articles <span aria-hidden="true">→</span></a></div><div class="post-grid">${related.map(card).join('')}</div></div></section>` : ''}`;
}

export const missingArticle = `<section class="post-missing"><div class="wrap"><h1 class="display">We couldn't find that article.</h1><p>It may have been moved or taken down.</p><a class="btn btn-line" href="/blog">Browse all articles</a></div></section>`;
