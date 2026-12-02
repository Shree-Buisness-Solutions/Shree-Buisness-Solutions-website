/* =========================================================
   Shree Building Solutions — page interactions
   ========================================================= */
(() => {
  document.documentElement.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const WA = '919982155510';

  /* ---------- year ---------- */
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- mobile menu ---------- */
  const mb = $('.menu-btn'), mnav = $('#mnav');
  const closeMenu = () => { mnav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', 'Open menu'); };
  mb.addEventListener('click', () => { const o = mnav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); });
  $$('a', mnav).forEach((a) => a.addEventListener('click', closeMenu));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- scroll reveal ---------- */
  const revealEls = $$('.rv, .rv-line, .rv-wipe, .rv-scene');
  if (RM || !('IntersectionObserver' in window)) revealEls.forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((e) => io.observe(e));
  }

  /* ---------- header: paint progress + active nav ---------- */
  const top = $('#top'), pf = $('.paintline .fill'), pr = $('.paintline .roller');
  const navLinks = $$('.nav a[href^="#"]');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false;
  function onScroll() {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight; const p = h > 0 ? scrollY / h : 0;
    pf.style.width = p * 100 + '%'; pr.style.left = p * 100 + '%';
    top.classList.toggle('scrolled', scrollY > 10);
    let cur = null; sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s; });
    navLinks.forEach((a) => a.classList.toggle('active', cur && a.getAttribute('href') === '#' + cur.id));
    updateWP();
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- flooring stack ---------- */
  const STACKS = {
    epoxy: { foot: 'Used at <b>Borosil, Jaipur</b> and in warehouses, production halls, pharma units and showrooms.', layers: [
      ['Concrete slab, ground and repaired', 'Diamond grinding opens the surface; cracks and pits are filled.', '#A9ADA8'],
      ['Epoxy primer', 'Seals the pores and locks the system to the slab.', '#D9A441'],
      ['Epoxy self-levelling body coat', 'Poured and spread to a flat, seamless layer.', '#1F7A5A'],
      ['Epoxy topcoat', 'Glossy, chemical-resistant, easy to clean.', '#2A946D'],
      ['Line marking', 'Walkways, bays and lanes in safety colours.', '#F5C518']] },
    pu: { foot: 'Used at the <b>Nuclear Fuel Complex, Rawatbhatta</b>, and at RBI Jaipur and RBI Chandigarh.', layers: [
      ['Concrete slab, ground and repaired', 'Moisture checked, surface ground, joints treated.', '#A9ADA8'],
      ['PU primer', 'Bonds the system and blocks pinholes.', '#D9A441'],
      ['4 mm PU flooring', 'Tougher against impact and temperature change than epoxy.', '#5E7180'],
      ['PU topcoat', 'Holds its colour under UV and heavy traffic.', '#7389A0'],
      ['Line marking', 'Lanes and zones as per the plant layout.', '#F5C518']] },
  };
  const stack = $('#stack'), lst = $('#layers'); let stackOpen = false;
  const applyGap = () => $$('.slab', stack).forEach((s, i) => (s.style.transform = `translateZ(${i * (stackOpen ? (innerWidth < 600 ? 34 : 50) : 5)}px)`));
  function renderStack(k) {
    const d = STACKS[k]; stack.innerHTML = ''; lst.innerHTML = '';
    d.layers.forEach((L, i) => {
      const s = document.createElement('div'); s.className = 'slab';
      s.style.background = i === 4 ? `repeating-linear-gradient(90deg,transparent 0 28%,${L[2]} 28% 32%,transparent 32% 68%,${L[2]} 68% 72%,transparent 72%)` : L[2];
      if (i === 4) s.style.boxShadow = 'none';
      if (i === 0) { s.style.backgroundImage = 'radial-gradient(rgba(0,0,0,.15) 1px,transparent 1.4px)'; s.style.backgroundSize = '8px 8px'; }
      stack.appendChild(s);
      const li = document.createElement('li'); li.tabIndex = 0;
      li.innerHTML = `<span class="n">${i + 1}</span><div><b>${L[0]}</b><span>${L[1]}</span></div>`;
      const hl = (on) => { s.classList.toggle('hl', on); li.classList.toggle('hl', on); };
      li.addEventListener('mouseenter', () => hl(true)); li.addEventListener('mouseleave', () => hl(false));
      li.addEventListener('focus', () => hl(true)); li.addEventListener('blur', () => hl(false));
      li.addEventListener('click', () => { $$('.slab').forEach((x) => x.classList.remove('hl')); $$('.layers-list li').forEach((x) => x.classList.remove('hl')); hl(true); });
      lst.appendChild(li);
    });
    $('#sysFoot').innerHTML = d.foot;
    requestAnimationFrame(applyGap);
  }
  new IntersectionObserver((e) => { if (e[0].isIntersecting) { stackOpen = true; applyGap(); } }, { threshold: .4 }).observe($('.stack-stage'));
  $$('.sys-tabs button').forEach((b) => b.addEventListener('click', () => { $$('.sys-tabs button').forEach((x) => x.setAttribute('aria-selected', x === b)); renderStack(b.dataset.sys); }));
  renderStack('epoxy');
  addEventListener('resize', applyGap);

  /* ---------- waterproofing pinned scene ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const rclips = [1, 2, 3, 4].map((i) => $('#r' + i + ' rect'));
  const wpLi = $$('#wpSteps li'), dripsG = $('#drips'), rainG = $('#rain');
  const leaks = [232, 416, 592]; let sealedUpTo = 80;
  // Auto-plays while visible: each step lays its coat, then the sealed roof holds, then it resets.
  const STEP = 2.2, HOLD = 3.2, CYCLE = STEP * 4 + HOLD; let wpT = 0;
  wpLi.forEach((li) => li.style.setProperty('--dur', STEP + 's'));
  function setWP(seg) {
    rclips.forEach((rc, i) => rc.setAttribute('width', 640 * clamp(seg - i, 0, 1)));
    const cur = seg >= 4 ? -1 : Math.floor(seg);
    wpLi.forEach((li, i) => { li.classList.toggle('on', i === cur); li.classList.toggle('done', i < cur || seg >= 4); });
    sealedUpTo = 80 + 640 * clamp(seg - 2, 0, 1);
    const done = sealedUpTo >= 720;
    $('#damp').style.opacity = done ? 0 : 1; $('#sealedTxt').style.opacity = done ? 1 : 0; $('#rainTxt').style.opacity = done ? 0 : 1; $('#puddle').style.opacity = done ? .2 : .75;
  }
  function updateWP() {}
  const rainDrops = []; for (let i = 0; i < 70; i++) { const l = svgEl('line', { stroke: '#9FC2F0', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .55 }, rainG); rainDrops.push({ l, x: Math.random() * 800, y: Math.random() * 200, v: 380 + Math.random() * 200 }); }
  const dripList = []; let dripT = 0;
  function roofRain(dt) {
    rainDrops.forEach((d) => { d.y += d.v * dt; d.x -= d.v * dt * .12; const stop = d.x > 60 && d.x < 740 ? 168 : 560; if (d.y > stop) { d.y = -20 - Math.random() * 60; d.x = Math.random() * 860; } d.l.setAttribute('x1', d.x); d.l.setAttribute('y1', d.y); d.l.setAttribute('x2', d.x + 2.4); d.l.setAttribute('y2', d.y - 18); });
    dripT -= dt; if (dripT <= 0) { dripT = .35; leaks.forEach((x) => { if (x > sealedUpTo) { const c = svgEl('ellipse', { cx: x, cy: 240, rx: 3.2, ry: 4.5, fill: '#6FA6F2' }, dripsG); dripList.push({ c, y: 240, v: 0 }); } }); }
    for (let i = dripList.length - 1; i >= 0; i--) { const d = dripList[i]; d.v += 900 * dt; d.y += d.v * dt; d.c.setAttribute('cy', d.y); if (d.y > 526) { d.c.remove(); dripList.splice(i, 1); } }
  }
  let wpOn = false; new IntersectionObserver((e) => (wpOn = e[0].isIntersecting)).observe($('#roofsvg'));
  if (RM) setWP(4);
  else { setWP(0); let last = performance.now(); const loop = (t) => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (wpOn) { wpT = (wpT + dt) % CYCLE; setWP(Math.min(4, wpT / STEP)); roofRain(dt); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

  /* ---------- resin shader ---------- */
  (function () {
    const cv = $('#resinGL'); let gl; try { gl = cv.getContext('webgl', { premultipliedAlpha: false }); } catch (e) { gl = null; } if (!gl) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
    void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*2.2;
      float d=distance(uv,m);p+=.35*vec2(sin(d*14.-t*2.),cos(d*14.-t*2.))*exp(-d*5.);
      vec2 q=vec2(fbm(p+t*.05),fbm(p+vec2(5.2,1.3)-t*.04));float f=fbm(p+2.*q+t*.03);
      vec3 deep=vec3(.04,.25,.18),mid=vec3(.12,.48,.35),hi=vec3(.75,.95,.85);
      vec3 c=mix(deep,mid,smoothstep(.2,.7,f));
      float spec=pow(smoothstep(.55,.9,f+q.x*.3),6.);c+=hi*spec*.9;
      c+=vec3(.9,.8,.3)*smoothstep(.985,1.,sin(p.x*3.+f*6.))*.15;
      c*=.85+.25*uv.y;gl_FragColor=vec4(c,1.);}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return;
    gl.useProgram(pg);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ur = gl.getUniformLocation(pg, 'r'), ut = gl.getUniformLocation(pg, 't'), um = gl.getUniformLocation(pg, 'm');
    let mx = .5, my = .5, tx = .5, ty = .5, on = false;
    const mv = (x, y) => { const r = cv.getBoundingClientRect(); tx = (x - r.left) / r.width; ty = 1 - (y - r.top) / r.height; };
    cv.parentElement.addEventListener('pointermove', (e) => mv(e.clientX, e.clientY));
    cv.parentElement.addEventListener('touchmove', (e) => { const t = e.touches[0]; mv(t.clientX, t.clientY); }, { passive: true });
    const size = () => { const dpr = Math.min(1.5, devicePixelRatio || 1); cv.width = cv.clientWidth * dpr * .6; cv.height = cv.clientHeight * dpr * .6; gl.viewport(0, 0, cv.width, cv.height); };
    size(); addEventListener('resize', size);
    new IntersectionObserver((e) => (on = e[0].isIntersecting)).observe(cv);
    const t0 = performance.now();
    const draw = (t) => { mx += (tx - mx) * .06; my += (ty - my) * .06; gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, RM ? 10 : (t - t0) / 1000); gl.uniform2f(um, mx, my); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    if (RM) { draw(0); return; }
    const loop = (t) => { if (on) draw(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  })();

  /* ---------- clients ---------- */
  const TYPES = {
    all: ['All sectors', '#1E2427'],
    defence: ['Defence & government', '#4D5B3A'],
    energy: ['Energy & refineries', '#2C6BD6'],
    industry: ['Industry & plants', '#1F7A5A'],
    institutions: ['Banks & institutions', '#7A4B8C'],
    hospitality: ['Hotels & infrastructure', '#C2741A'],
  };
  const CLIENTS = [
    { n: 'Chambal River Front', p: 'Kota, Rajasthan', t: 'hospitality', d: 'Recently completed project on the Chambal River Front.', done: true },
    { n: 'Military Station, Shobhaser', p: 'Bikaner · MES', t: 'defence', d: 'SBS and APP torch-on membrane waterproofing across the station buildings.' },
    { n: 'Army Cantonment, Dappar', p: 'Ambala · MES', t: 'defence', d: 'SBS membrane roof waterproofing.' },
    { n: 'Nuclear Fuel Complex', p: 'Rawatbhatta', t: 'defence', d: 'Polyurethane (PU) industrial flooring.' },
    { n: 'JDA Ramniwas Garden parking', p: 'Jaipur · JDA', t: 'defence', d: 'Deck waterproofing for both phases of the city parking.' },
    { n: 'IOCL refinery buildings', p: 'Barauni, Bihar', t: 'energy', d: 'Polyurethane waterproofing and Dr Fixit Torchshield APP membrane.' },
    { n: 'Cairn Energy, Raageshwari gas terminal', p: 'Barmer', t: 'energy', d: 'Dr Fixit Flexi PU 270i roof waterproofing and Hydroshield PUD waterproofing-cum-SRI coat.' },
    { n: 'HMEL refinery', p: 'Bathinda, Punjab', t: 'energy', d: 'Dr Fixit Flexi PU 270i roof waterproofing.' },
    { n: 'Hindustan Zinc', p: 'Chanderia, Chittorgarh', t: 'energy', d: 'Roof waterproofing with polyurethane.' },
    { n: 'Borosil India', p: 'Jaipur', t: 'industry', d: 'Epoxy and PU industrial flooring.' },
    { n: 'Ambuja Cement plant', p: 'Nagaur', t: 'industry', d: 'Dr Fixit Torchshield P4160 APP membrane on plant buildings.' },
    { n: 'UML project', p: 'Rewari', t: 'industry', d: 'Podium slab waterproofing.' },
    { n: 'Reserve Bank of India', p: 'Jaipur', t: 'institutions', d: 'Hybrid polyurea, staff colony repairs and waterproofing, 4 mm PU flooring.' },
    { n: 'Reserve Bank of India', p: 'Chandigarh', t: 'institutions', d: 'Waterproofing-cum-SRI coat at the staff colony and 4 mm PU flooring.' },
    { n: 'MNIT hostels, with Ramky Infrastructure', p: 'Jaipur', t: 'institutions', d: "Terrace waterproofing of the boys' and girls' hostels." },
    { n: 'Westin Hotel', p: 'Jaipur', t: 'hospitality', d: 'PUF roof insulation.' },
    { n: 'Bisalpur water supply, with L&T', p: 'Rajasthan', t: 'hospitality', d: 'Waterproofing of reservoirs and channels.' },
  ];
  const clTabs = $('#clTabs'), clList = $('#clList'); let clF = 'all';
  CLIENTS.forEach((c, i) => {
    const li = document.createElement('li'); li.className = 'cl'; li.dataset.t = c.t; li.style.setProperty('--c', TYPES[c.t][1]);
    li.innerHTML = `<div><b>${c.n}${c.done ? ' <em class="new">Recently completed</em>' : ''}</b><small>${c.p}</small></div><p>${c.d}</p><span class="tag">${TYPES[c.t][0]}</span>`;
    clList.appendChild(li);
  });
  Object.entries(TYPES).forEach(([k, v]) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', k === 'all');
    b.innerHTML = (k === 'all' ? '' : `<i style="background:${v[1]}"></i>`) + v[0];
    b.addEventListener('click', () => {
      clF = k; $$('button', clTabs).forEach((x) => x.setAttribute('aria-pressed', x === b));
      let n = 0; $$('.cl', clList).forEach((li) => { const show = clF === 'all' || li.dataset.t === clF; li.classList.toggle('hide', !show); li.classList.remove('enter'); if (show && !RM) { void li.offsetWidth; li.style.setProperty('--i', n++); li.classList.add('enter'); } });
    });
    clTabs.appendChild(b);
  });

  /* ---------- WhatsApp form ---------- */
  let need = 'Industrial floor';
  $$('#needChips button').forEach((b) => b.addEventListener('click', () => { $$('#needChips button').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); need = b.textContent; }));
  $('#waForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim();
    const lines = ['Hi Shree Building Solutions,', `I need help with: ${need}`];
    if (v('#fName')) lines.push(`Name: ${v('#fName')}`);
    if (v('#fCity')) lines.push(`City: ${v('#fCity')}`);
    if (v('#fArea')) lines.push(`Area: about ${v('#fArea')} m²`);
    if (v('#fNote')) lines.push(v('#fNote'));
    lines.push('I will share photos here.');
    window.open(`https://wa.me/${WA}?text=` + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  /* ---------- floating bubble ---------- */
  const bub = $('#bubble'); let bubClosed = false;
  setTimeout(() => { if (!bubClosed) bub.classList.add('show'); }, 5000);
  setTimeout(() => bub.classList.remove('show'), innerWidth < 600 ? 11000 : 16000);
  $('#bubbleX').addEventListener('click', () => { bubClosed = true; bub.classList.remove('show'); });

  onScroll();
})();
