/* =========================================================
   Blog: home-page strip, /blog list and /blog/<slug> article.
   Data comes from the admin app's public API, proxied at /api/blog/*
   (see vercel.json rewrites and scripts/dev.mjs).
   ========================================================= */
(() => {
  const API = '/api/blog';
  const WA = '919982155510';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page; // 'blog' | 'post' | undefined (home)
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const img = (url, w, h) => {
    if (!url) return '';
    if (!/res\.cloudinary\.com\/.+\/image\/upload\//.test(url)) return url;
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_fill,g_auto,w_${w}${h ? ',h_' + h : ''}/`);
  };

  async function getJSON(path) {
    const res = await fetch(API + path, { headers: { Accept: 'application/json' } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Blog unavailable (' + res.status + ')');
    return res.json();
  }

  /* ---------- reveal on scroll (for content added later) ---------- */
  let io = null;
  function reveal(root = document) {
    const els = $$('.rv:not(.in), .rv-wipe:not(.in)', root);
    if (RM || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    io = io || new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 });
    els.forEach((e) => io.observe(e));
  }

  const card = (p, i = 0) => `
    <a class="post-card rv" style="--d:${(i % 3) * 0.07}s" href="/blog/${encodeURIComponent(p.slug)}">
      <div class="pc-img">${p.cover?.url ? `<img src="${esc(img(p.cover.url, 720, 450))}" alt="${esc(p.cover.alt || p.title)}" loading="lazy" width="720" height="450">` : ''}</div>
      <div class="pc-body">
        <div class="pc-meta"><span>${fmtDate(p.publishedAt)}</span><i></i><span>${p.readingMinutes || 1} min read</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.excerpt)}</p>
        <span class="read-more">Read article <span aria-hidden="true">→</span></span>
      </div>
    </a>`;
  const skeletons = (n) => Array.from({ length: n }, () => '<div class="sk-card" aria-hidden="true"><div class="a"></div><div class="b"></div><div class="c"></div><div class="d"></div></div>').join('');

  /* ---------- home strip ---------- */
  async function homeStrip() {
    const sec = $('#homeBlog'); if (!sec) return;
    try {
      const data = await getJSON('/posts?limit=3');
      const posts = data?.posts || [];
      if (!posts.length) return; // stay hidden until the first post exists
      $('#homeBlogGrid').innerHTML = posts.map(card).join('');
      sec.hidden = false; reveal(sec);
    } catch { /* blog offline: keep the section hidden */ }
  }

  /* ---------- /blog ---------- */
  async function listPage() {
    const featured = $('#featured'), grid = $('#postGrid'), state = $('#blogState');
    grid.innerHTML = skeletons(3);
    try {
      const data = await getJSON('/posts');
      const posts = data?.posts || [];
      if (!posts.length) {
        grid.innerHTML = ''; featured.innerHTML = '';
        state.innerHTML = `<div class="blog-empty rv"><h2 class="display">First articles are on the way.</h2><p>We're writing up site stories, flooring guides and waterproofing tips. In the meantime, send us photos of your floor or leak and we'll tell you what's going on.</p><a class="btn btn-wa" href="https://wa.me/${WA}?text=Hi%2C%20I%20have%20a%20question%20about%20my%20site." target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>Ask on WhatsApp</a></div>`;
        reveal(); return;
      }
      const [first, ...rest] = posts;
      featured.innerHTML = `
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
      grid.innerHTML = rest.map(card).join('');
      reveal();
    } catch (e) {
      grid.innerHTML = ''; featured.innerHTML = '';
      state.innerHTML = `<div class="blog-empty"><h2 class="display">The blog didn't load.</h2><p>Please refresh the page in a moment.</p><button class="btn btn-line" onclick="location.reload()">Try again</button></div>`;
    }
  }

  /* ---------- /blog/<slug> ---------- */
  function setMeta(post) {
    const url = location.origin + '/blog/' + post.slug;
    document.title = `${post.title} | Shree Building Solutions`;
    const set = (sel, attr, val) => { let m = $(sel); if (!m) { m = document.createElement('meta'); const [k, v] = sel.match(/\[(\w+)="([^"]+)"\]/).slice(1); m.setAttribute(k, v); document.head.appendChild(m); } m.setAttribute(attr, val); };
    set('meta[name="description"]', 'content', post.excerpt);
    set('meta[property="og:title"]', 'content', post.title);
    set('meta[property="og:description"]', 'content', post.excerpt);
    set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:type"]', 'content', 'article');
    if (post.cover?.url) set('meta[property="og:image"]', 'content', img(post.cover.url, 1200, 630));
    let can = $('link[rel="canonical"]'); if (!can) { can = document.createElement('link'); can.rel = 'canonical'; document.head.appendChild(can); } can.href = url;
    const ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.excerpt, image: post.cover?.url ? [img(post.cover.url, 1200)] : undefined, datePublished: post.publishedAt, dateModified: post.updatedAt, mainEntityOfPage: url, author: { '@type': 'Organization', name: 'Shree Building Solutions' }, publisher: { '@type': 'Organization', name: 'Shree Building Solutions', logo: { '@type': 'ImageObject', url: location.origin + '/assets/sbs-logo.svg' } } });
    document.head.appendChild(ld);
  }

  async function postPage() {
    const slug = decodeURIComponent((location.pathname.match(/\/blog\/([^/?#]+)/) || [])[1] || new URLSearchParams(location.search).get('slug') || '');
    const root = $('#article');
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) return missing();
    let data;
    try { data = await getJSON('/post?slug=' + encodeURIComponent(slug)); }
    catch { root.innerHTML = `<section class="post-missing"><div class="wrap"><h1 class="display">This article didn't load.</h1><p>Please refresh the page in a moment.</p><button class="btn btn-line" onclick="location.reload()">Try again</button></div></section>`; return; }
    if (!data?.post) return missing();
    const post = data.post;
    setMeta(post);
    const url = location.origin + '/blog/' + post.slug;
    const waShare = 'https://wa.me/?text=' + encodeURIComponent(post.title + ' ' + url);
    const waAsk = `https://wa.me/${WA}?text=` + encodeURIComponent(`Hi, I read "${post.title}" on your website and have a question about my site.`);
    root.innerHTML = `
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
      ${data.related?.length ? `<section class="sec related"><div class="wrap"><div class="sec-head"><h2 class="display rv">More from the blog</h2><a class="all-link rv" href="/blog">All articles <span aria-hidden="true">→</span></a></div><div class="post-grid">${data.related.map(card).join('')}</div></div></section>` : ''}`;
    $$('#prose > *').forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--d', Math.min(i, 3) * 0.04 + 's'); });
    $('#copyLink')?.addEventListener('click', async (e) => {
      const s = e.currentTarget.querySelector('span');
      try { await navigator.clipboard.writeText(url); s.textContent = 'Copied!'; } catch { s.textContent = url; }
      setTimeout(() => (s.textContent = 'Copy link'), 2000);
    });
    reveal();
  }
  function missing() {
    document.title = 'Article not found | Shree Building Solutions';
    $('#article').innerHTML = `<section class="post-missing"><div class="wrap"><h1 class="display">We couldn't find that article.</h1><p>It may have been moved or taken down.</p><a class="btn btn-line" href="/blog">Browse all articles</a></div></section>`;
  }

  /* ---------- site chrome on blog pages (home page uses main.js) ---------- */
  function chrome() {
    const mb = $('.menu-btn'), mnav = $('#mnav');
    const close = () => { mnav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); };
    mb?.addEventListener('click', () => { const o = mnav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    $$('a', mnav).forEach((a) => a.addEventListener('click', close));
    const top = $('#top'), pf = $('.paintline .fill'), pr = $('.paintline .roller');
    let t = false;
    const onScroll = () => { t = false; const h = document.documentElement.scrollHeight - innerHeight; const p = h > 0 ? scrollY / h : 0; pf.style.width = p * 100 + '%'; pr.style.left = p * 100 + '%'; top.classList.toggle('scrolled', scrollY > 10); };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
    const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
    const bub = $('#bubble');
    if (bub) { let closed = false; setTimeout(() => { if (!closed) bub.classList.add('show'); }, 6000); setTimeout(() => bub.classList.remove('show'), 16000); $('#bubbleX').addEventListener('click', () => { closed = true; bub.classList.remove('show'); }); }
    reveal();
  }

  if (page === 'blog') { chrome(); listPage(); }
  else if (page === 'post') { chrome(); postPage(); }
  else homeStrip();
})();
