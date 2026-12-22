/* =========================================================
   Blog: home-page strip, /blog list and /blog/<slug> article.
   Data comes from the admin app's public API, proxied at /api/blog/*
   (see vercel.json rewrites and scripts/dev.mjs).
   /blog and /blog/<slug> normally arrive already filled in by api/render-*.mjs;
   this file then only adds the interactions, and loads the data itself if it is missing.
   ========================================================= */
import { WA, article, card, featuredCard, missingArticle } from './blog-render.mjs';

(() => {
  const API = '/api/blog';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page; // 'blog' | 'post' | undefined (home)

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
    if ($('.featured', featured)) { reveal(); return; } // already rendered by the server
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
      featured.innerHTML = featuredCard(first);
      grid.innerHTML = rest.map(card).join('');
      reveal();
    } catch (e) {
      grid.innerHTML = ''; featured.innerHTML = '';
      state.innerHTML = `<div class="blog-empty"><h2 class="display">The blog didn't load.</h2><p>Please refresh the page in a moment.</p><button class="btn btn-line" onclick="location.reload()">Try again</button></div>`;
    }
  }

  /* ---------- /blog/<slug> ---------- */
  async function postPage() {
    if ($('#prose')) return enhance(true);  // already rendered by the server
    if ($('.post-missing')) return;
    const slug = decodeURIComponent((location.pathname.match(/\/blog\/([^/?#]+)/) || [])[1] || new URLSearchParams(location.search).get('slug') || '');
    const root = $('#article');
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) return missing();
    let data;
    try { data = await getJSON('/post?slug=' + encodeURIComponent(slug)); }
    catch { root.innerHTML = `<section class="post-missing"><div class="wrap"><h1 class="display">This article didn't load.</h1><p>Please refresh the page in a moment.</p><button class="btn btn-line" onclick="location.reload()">Try again</button></div></section>`; return; }
    if (!data?.post) return missing();
    const post = data.post;
    document.title = `${post.title} | Shree Building Solutions`;
    root.innerHTML = article(post, data.related || []);
    enhance(false);
  }
  function enhance(fromServer) {
    // Text already on screen is left alone, so server-rendered articles don't flicker.
    $$('#prose > *').forEach((el, i) => { if (fromServer && el.getBoundingClientRect().top < innerHeight) return; el.classList.add('rv'); el.style.setProperty('--d', Math.min(i, 3) * 0.04 + 's'); });
    $('#copyLink')?.addEventListener('click', async (e) => {
      const s = e.currentTarget.querySelector('span'), link = location.origin + location.pathname;
      try { await navigator.clipboard.writeText(link); s.textContent = 'Copied!'; } catch { s.textContent = link; }
      setTimeout(() => (s.textContent = 'Copy link'), 2000);
    });
    reveal();
  }
  function missing() {
    document.title = 'Article not found | Shree Building Solutions';
    $('#article').innerHTML = missingArticle;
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
