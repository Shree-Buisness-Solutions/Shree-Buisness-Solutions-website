/* =========================================================
   Hero scene: a monsoon morning. One worker seals the roof
   (leaks inside stop), another lays an industrial floor below.
   Light palette. Pauses when off-screen.
   ========================================================= */
(() => {
  const scene = document.getElementById('scene');
  if (!scene) return;
  const stage = scene.querySelector('.stage');
  const svg = document.getElementById('city');
  const cv = document.getElementById('rainC');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s) => document.querySelector(s);
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pts = (a) => a.map((p) => p.join(',')).join(' ');
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); // stable skyline

  /* ---------- worker figure ---------- */
  function makeWorker(parent, vest) {
    const g = el('g', {}, parent); const C = '#2B3A55', SK = '#7A4B2E';
    g.innerHTML = `<ellipse cx="40" cy="2" rx="90" ry="9" fill="rgba(30,36,39,.22)"/>
    <g class="body">
     <g class="lb"><path d="M0 -92 L5 -50 L0 -12" stroke="#1E2A40" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9 -13 h28 a7 7 0 0 1 7 7 v6 h-35z" fill="#111"/></g>
     <path d="M10 -146 L28 -124 L46 -112" stroke="#22304A" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <g class="lf"><path d="M0 -92 L5 -50 L0 -12" stroke="${C}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9 -13 h28 a7 7 0 0 1 7 7 v6 h-35z" fill="#16191c"/></g>
     <path d="M-15 -86 L15 -86 L21 -148 Q8 -161 -9 -154 Z" fill="${C}"/>
     <path d="M-13 -100 L15 -100 L20 -146 Q8 -157 -7 -152 Z" fill="${vest}"/>
     <path d="M-12 -112 L16 -112 M-10 -127 L18 -127" stroke="#E4E9EC" stroke-width="4"/>
     <rect x="6" y="-164" width="9" height="10" fill="${SK}"/><circle cx="13" cy="-174" r="12.5" fill="${SK}"/>
     <path d="M-1 -176 A14.5 14.5 0 0 1 28 -176 Z" fill="#F4F4EF"/><rect x="-3" y="-177" width="35" height="4" rx="2" fill="#DCDCD4"/>
     <g class="af"><g class="tool"></g><path d="M12 -146 L30 -126 L48 -114" stroke="${C}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="-114" r="6" fill="${SK}"/></g>
    </g>`;
    return { g, lf: g.querySelector('.lf'), lb: g.querySelector('.lb'), af: g.querySelector('.af'), body: g.querySelector('.body'), tool: g.querySelector('.tool'), phase: 0 };
  }
  const TOOLS = {
    grind: [`<line x1="48" y1="-114" x2="108" y2="-46" stroke="#5A6267" stroke-width="5"/><rect x="92" y="-36" width="54" height="26" rx="6" fill="#F5C518"/><rect x="108" y="-56" width="24" height="22" rx="5" fill="#3A4249"/><rect x="86" y="-11" width="66" height="9" rx="3" fill="#2A2F33"/>`, 150],
    roll: [`<line x1="48" y1="-114" x2="120" y2="-14" stroke="#8A9096" stroke-width="5"/><path d="M120 -14 h8" stroke="#5A6267" stroke-width="4"/><circle cx="130" cy="-11" r="11" style="fill:var(--rc)"/><circle cx="130" cy="-11" r="11" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="2"/>`, 141],
    squeegee: [`<line x1="48" y1="-114" x2="122" y2="-12" stroke="#8A9096" stroke-width="5"/><path d="M114 -14 h18 l2 12 h-22z" fill="#2A2F33"/><ellipse cx="150" cy="-2" rx="26" ry="5" style="fill:var(--sys)"/>`, 134],
    line: [`<line x1="48" y1="-114" x2="104" y2="-40" stroke="#8A9096" stroke-width="5"/><rect x="96" y="-44" width="48" height="30" rx="5" fill="#F5C518"/><circle cx="104" cy="-8" r="7" fill="#111"/><circle cx="138" cy="-8" r="7" fill="#111"/>`, 145],
    torch: [`<line x1="48" y1="-114" x2="112" y2="-16" stroke="#8A9096" stroke-width="5"/><path d="M112 -16 l14 6" stroke="#5A6267" stroke-width="6"/><path class="flame" d="M126 -12 q16 -6 26 4 q-12 4 -26 0z" fill="#FF9A2E"/><circle cx="150" cy="-12" r="13" fill="#1B1F22"/>`, 150],
  };
  function poseWorker(w, x, y, face, S, moving, dt, rate = 7) {
    if (moving) w.phase += dt * rate;
    const a = moving ? Math.sin(w.phase) * 19 : 0;
    w.lf.setAttribute('transform', `rotate(${a} 0 -92)`);
    w.lb.setAttribute('transform', `rotate(${-a} 0 -92)`);
    w.af.setAttribute('transform', `rotate(${moving ? Math.sin(w.phase * 2) * 2.5 : 0} 12 -146)`);
    w.body.setAttribute('transform', `translate(0 ${moving ? -Math.abs(Math.sin(w.phase)) * 3 : 0})`);
    w.g.setAttribute('transform', `translate(${x} ${y}) scale(${face * S} ${S})`);
  }

  /* ---------- scene ---------- */
  const H = 1000; let VW = 1600, G = {};
  const SYS = [{ n: 'Epoxy floor', c: '#1F7A5A' }, { n: 'PU floor, 4 mm', c: '#5E7180' }, { n: 'Epoxy floor', c: '#2C6BD6' }];
  const FSTEPS = ['Grinding the slab', 'Priming', 'Laying the body coat', 'Rolling the topcoat', 'Marking lanes'];
  const FTOOL = ['grind', 'roll', 'squeegee', 'roll', 'line'];
  const FROLL = ['', '#D9A441', '', 'var(--sys)', ''];
  const RSTEPS = ['Priming the slab', 'Torching on the membrane', 'Rolling the heat-reflective coat'];
  const RTOOL = ['roll', 'torch', 'roll']; const RROLL = ['#D9A441', '', '#F2F4F5'];
  let roofW, floorW, st;
  const hud = { roofTxt: $('#roofTxt'), roofM: $('#roofM'), floorTxt: $('#floorTxt'), floorM: $('#floorM'), floorDot: $('#floorDot'), floorSys: $('#floorSys') };

  function build() {
    const r = stage.getBoundingClientRect();
    VW = Math.max(420, Math.round(H * r.width / Math.max(1, r.height)));
    svg.setAttribute('viewBox', `0 0 ${VW} ${H}`); svg.innerHTML = '';
    const mob = VW < 1150;
    const bw = Math.min(VW * (mob ? .94 : .8), 1560); const bx0 = (VW - bw) / 2, bx1 = bx0 + bw;
    const roofY = mob ? 400 : 345, ground = 912, wall = mob ? 16 : 26, ceil = roofY + 30;
    G = { bx0, bx1, roofY, ground, wall, ceil, mob, rx0: bx0 + wall, rx1: bx1 - wall };
    const defs = el('defs', {}, svg);
    defs.innerHTML = `<linearGradient id="hz-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D6E0"/><stop offset=".55" stop-color="#DFE7EC"/><stop offset="1" stop-color="#EEF1EE"/></linearGradient>
    <linearGradient id="hz-street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7C0C3"/><stop offset="1" stop-color="#A3ADB1"/></linearGradient>
    <radialGradient id="hz-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD27A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>
    <linearGradient id="hz-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F4F2"/><stop offset="1" stop-color="#E1E6E6"/></linearGradient>
    <linearGradient id="hz-fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="hz-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4D0" stop-opacity=".75"/><stop offset="1" stop-color="#FFF4D0" stop-opacity="0"/></linearGradient>
    <filter id="hz-b6"><feGaussianBlur stdDeviation="6"/></filter>
    ${[1, 2, 3, 4, 5].map((i) => `<clipPath id="fc${i}"><polygon/></clipPath>`).join('')}
    ${[1, 2, 3].map((i) => `<clipPath id="rc${i}"><rect x="0" y="0" width="0" height="${H}"/></clipPath>`).join('')}`;
    el('rect', { x: 0, y: 0, width: VW, height: H, fill: 'url(#hz-sky)' }, svg);
    // soft monsoon clouds
    const cl = el('g', { fill: '#fff', opacity: .55 }, svg);
    for (let i = 0; i < Math.ceil(VW / 380); i++) { const cx = i * 380 + rnd() * 200, cy = 70 + rnd() * 90; el('ellipse', { cx, cy, rx: 140 + rnd() * 80, ry: 26 + rnd() * 14 }, cl); el('ellipse', { cx: cx + 60, cy: cy - 18, rx: 80, ry: 22 }, cl); }
    // far skyline with chhatris
    const sk = el('g', { fill: '#C3CDD4' }, svg); let x = -20;
    while (x < VW) {
      const w = 40 + rnd() * 90, h = 60 + rnd() * 130; el('rect', { x, y: roofY + 70 - h, width: w, height: h + 600 }, sk);
      if (rnd() < .35) { const cx = x + w / 2, cy = roofY + 70 - h; el('path', { d: `M${cx - 16} ${cy} q16 -30 32 0z` }, sk); el('rect', { x: cx - 16, y: cy - 2, width: 32, height: 4 }, sk); }
      x += w + 4;
    }
    // street
    el('rect', { x: 0, y: ground, width: VW, height: H - ground, fill: 'url(#hz-street)' }, svg);
    for (let sx = 20; sx < VW; sx += 120) el('rect', { x: sx, y: ground + 44, width: 60, height: 5, fill: '#E7EBE9', opacity: .7 }, svg);
    // street lamps
    [bx0 - 60, bx1 + 60].forEach((lx) => {
      if (lx < 10 || lx > VW - 10) return;
      el('rect', { x: lx - 3, y: roofY - 40, width: 6, height: ground - roofY + 40, fill: '#5E6A72' }, svg);
      el('path', { d: `M${lx} ${roofY - 40} q0 -20 26 -20 h10`, stroke: '#5E6A72', 'stroke-width': 6, fill: 'none' }, svg);
      el('circle', { cx: lx + 38, cy: roofY - 56, r: 60, fill: 'url(#hz-glow)' }, svg);
    });
    // building
    const B = el('g', {}, svg);
    el('rect', { x: bx0, y: roofY - 34, width: wall, height: ground - roofY + 34, fill: '#8E9AA4' }, B);
    el('rect', { x: bx1 - wall, y: roofY - 34, width: wall, height: ground - roofY + 34, fill: '#8E9AA4' }, B);
    el('rect', { x: bx0 + wall, y: ceil, width: bw - 2 * wall, height: ground - ceil, fill: 'url(#hz-in)' }, B);
    const inW = bw - 2 * wall;
    for (let i = 0; i < Math.floor(inW / 120); i++) el('rect', { x: bx0 + wall + 30 + i * 120, y: ceil + (mob ? 22 : 44), width: 70, height: 44, rx: 3, fill: '#D3DEE5', stroke: '#B4C2CB', 'stroke-width': 2 }, B);
    // shutter door with safety stripes
    const dx = VW / 2 - 70, dy = ground - 200;
    el('rect', { x: dx, y: dy, width: 140, height: 110, fill: '#C5CDD1', stroke: '#AAB4BA', 'stroke-width': 2 }, B);
    for (let y = dy + 10; y < dy + 110; y += 10) el('line', { x1: dx, y1: y, x2: dx + 140, y2: y, stroke: '#B0BABF', 'stroke-width': 2 }, B);
    for (let i = 0; i < 6; i++) { el('rect', { x: dx - 9, y: dy + i * 18.3, width: 9, height: 9, fill: i % 2 ? '#20262A' : '#F5C518' }, B); el('rect', { x: dx + 140, y: dy + i * 18.3, width: 9, height: 9, fill: i % 2 ? '#20262A' : '#F5C518' }, B); }
    // ceiling lamps
    G.lampsX = []; const nL = Math.max(2, Math.floor(inW / 260));
    for (let i = 0; i < nL; i++) {
      const lx = bx0 + wall + inW * (i + .5) / nL; G.lampsX.push(lx); const LH = mob ? 14 : 36;
      el('line', { x1: lx, y1: ceil, x2: lx, y2: ceil + LH, stroke: '#3A4249', 'stroke-width': 2 }, B);
      el('polygon', { points: pts([[lx - 14, ceil + LH + 16], [lx + 14, ceil + LH + 16], [lx + 100, ground - 90], [lx - 100, ground - 90]]), fill: 'url(#hz-beam)', opacity: .5 }, B);
      el('path', { d: `M${lx - 16} ${ceil + LH + 16} h32 l-8 -16 h-16z`, fill: '#3A4249' }, B);
      el('ellipse', { cx: lx, cy: ceil + LH + 17, rx: 12, ry: 3, fill: '#FFF1C2' }, B);
    }
    // roof slab + parapets
    el('rect', { x: bx0, y: roofY, width: bw, height: 30, fill: '#A7B1B8' }, B);
    el('rect', { x: bx0, y: roofY - 34, width: wall, height: 34, fill: '#97A2AA' }, B);
    el('rect', { x: bx1 - wall, y: roofY - 34, width: wall, height: 34, fill: '#97A2AA' }, B);
    if (!mob) { const tx = bx1 - wall - 150; el('rect', { x: tx, y: roofY - 90, width: 110, height: 76, rx: 8, fill: '#3A4249' }, B); el('rect', { x: tx + 10, y: roofY - 14, width: 10, height: 14, fill: '#5E6A72' }, B); el('rect', { x: tx + 90, y: roofY - 14, width: 10, height: 14, fill: '#5E6A72' }, B); G.tank = [tx - 10, tx + 120]; }
    // cracks + damp
    const leakN = mob ? 2 : 4; G.leaks = [];
    for (let i = 0; i < leakN; i++) { const lx = lerp(G.rx0 + 60, G.rx1 - (mob ? 60 : 200), (i + .5) / leakN); G.leaks.push({ x: lx, t: rnd() }); el('path', { d: `M${lx} ${roofY} l6 8 -5 8 6 8 -4 6`, stroke: '#6E7A83', 'stroke-width': 2.4, fill: 'none' }, B); }
    G.damp = el('g', {}, B); G.leaks.forEach((l) => el('ellipse', { cx: l.x, cy: ceil + 4, rx: 42, ry: 8, fill: '#8FA7BC', opacity: .6 }, G.damp));
    G.puddles = el('g', {}, svg);
    // roof coats
    const rc = [['#D9A441', 4], ['#1B1F22', 11], ['#FFFFFF', 6]]; let yy = roofY;
    G.roofL = rc.map(([c, h], i) => { yy -= h; const g = el('g', { 'clip-path': `url(#rc${i + 1})` }, svg); el('rect', { x: G.rx0, y: yy, width: G.rx1 - G.rx0, height: h, fill: c, stroke: i === 2 ? '#C9D0D4' : 'none' }, g); if (i === 1) el('line', { x1: G.rx0, y1: yy + 1, x2: G.rx1, y2: yy + 1, stroke: '#3A4146', 'stroke-width': 2, 'stroke-dasharray': '4 6' }, g); return g; });
    G.roofTop = yy;
    // floor (perspective)
    const fx0 = bx0 + wall, fx1 = bx1 - wall, fb = ground - 110; const inset = mob ? 30 : 80;
    G.front = (u) => [lerp(fx0, fx1, u), ground]; G.back = (u) => [lerp(fx0 + inset, fx1 - inset, u), fb]; G.fb = fb;
    const F = pts([G.front(0), G.front(1), G.back(1), G.back(0)]);
    const FL = el('g', {}, svg);
    el('polygon', { points: F, fill: '#A3A69F' }, FL);
    for (let i = 0; i < 14; i++) el('ellipse', { cx: lerp(fx0 + 40, fx1 - 40, rnd()), cy: lerp(fb + 10, ground - 10, rnd()), rx: 20 + rnd() * 50, ry: 4 + rnd() * 8, fill: '#7E827B', opacity: .35 }, FL);
    el('path', { d: `M${fx0 + 90} ${ground - 20} l60 -30 30 6 40 -26`, stroke: '#6B6F69', 'stroke-width': 2, fill: 'none' }, FL);
    el('path', { d: `M${fx1 - 200} ${fb + 20} l40 30 -10 20 50 30`, stroke: '#6B6F69', 'stroke-width': 2, fill: 'none' }, FL);
    const mk = (i, fill, op = 1) => { const g = el('g', { 'clip-path': `url(#fc${i})` }, FL); el('polygon', { points: F, style: `fill:${fill}`, opacity: op }, g); el('polygon', { points: F, fill: 'url(#hz-fd)' }, g); return g; };
    G.fl = [mk(1, '#C4C7C1'), mk(2, '#D9A441', .55), mk(3, 'var(--sys)'), mk(4, 'var(--sys)'), el('g', { 'clip-path': 'url(#fc5)' }, FL)];
    G.lampsX.forEach((lx) => el('ellipse', { cx: lx, cy: (fb + ground) / 2, rx: 14, ry: 40, fill: '#fff', opacity: .45, filter: 'url(#hz-b6)' }, G.fl[3]));
    const strip = (u1, u2) => el('polygon', { points: pts([G.front(u1), G.front(u2), G.back(u2), G.back(u1)]), fill: '#F5C518' }, G.fl[4]);
    strip(.16, .172); strip(.828, .84);
    G.wet = el('line', { stroke: '#fff', 'stroke-opacity': .6, 'stroke-width': 3 }, FL);
    G.fclips = [1, 2, 3, 4, 5].map((i) => svg.querySelector(`#fc${i} polygon`));
    G.rclips = [1, 2, 3].map((i) => svg.querySelector(`#rc${i} rect`));
    G.drips = el('g', {}, svg);
    roofW = makeWorker(svg, '#F47B20'); floorW = makeWorker(svg, '#C9E44A');
    G.dust = el('g', {}, svg);
    st = { r: { step: 0, p: 0, dir: 1, hold: 0, fade: 0 }, f: { step: 0, p: 0, dir: 1, hold: 0, fade: 0, sys: 0 } };
    dripList.length = 0; dust.length = 0;
    setFloorSys(0); setRoofTool(); setFloorTool();
    if (RM) {
      G.rclips.forEach((r) => r.setAttribute('width', VW));
      G.fclips.forEach((c) => c.setAttribute('points', pts([[0, 0], [VW, 0], [VW, H], [0, H]])));
      G.damp.style.opacity = 0; st.r.step = 3; st.f.step = 5;
      poseWorker(roofW, G.rx1 - 140, G.roofTop, -1, mob ? .9 : .95, false, 0);
      poseWorker(floorW, G.front(.7)[0], ground - 18, -1, floorScale(), false, 0);
      hud.roofTxt.textContent = 'Roof sealed. Leaks stopped.'; hud.floorTxt.textContent = 'Floor finished';
      hud.roofM.style.width = hud.floorM.style.width = '100%';
    }
  }
  const floorScale = () => Math.min(G.mob ? 1.3 : 1.35, (G.ground - G.ceil - 70) / 195);
  function setFloorSys(i) { scene.style.setProperty('--sys', SYS[i].c); hud.floorDot.style.background = SYS[i].c; hud.floorSys.textContent = SYS[i].n + ' · flooring'; }
  function setRoofTool() { const s = Math.min(st.r.step, 2); roofW.tool.innerHTML = TOOLS[RTOOL[s]][0]; roofW.g.style.setProperty('--rc', RROLL[s]); }
  function setFloorTool() { const s = Math.min(st.f.step, 4); floorW.tool.innerHTML = TOOLS[FTOOL[s]][0]; floorW.g.style.setProperty('--rc', FROLL[s] || '#ccc'); }

  const dripList = [], dust = [];
  function tick(dt) {
    const mob = G.mob;
    /* roof worker */
    const R = st.r, RS = mob ? .85 : .95, rx0 = G.rx0 + 70, rx1 = G.rx1 - (G.tank ? 200 : 70);
    let rMoving = false;
    if (R.fade > 0) { R.fade -= dt; const o = clamp(R.fade, 0, 1); G.roofL.forEach((l) => (l.style.opacity = o)); if (R.fade <= 0) { G.rclips.forEach((r) => r.setAttribute('width', 0)); G.roofL.forEach((l) => (l.style.opacity = 1)); R.step = 0; R.p = 0; setRoofTool(); } }
    else if (R.hold > 0) { R.hold -= dt; if (R.hold <= 0) { if (R.step >= 3) R.fade = 1.2; else { R.p = 0; setRoofTool(); } } }
    else { rMoving = true; R.p += dt * Math.max(120, (rx1 - rx0) / 7) / (rx1 - rx0); if (R.p >= 1) { R.p = 1; G.rclips[R.step].setAttribute('x', 0); G.rclips[R.step].setAttribute('width', VW); R.step++; R.dir *= -1; R.hold = R.step >= 3 ? 5 : .6; rMoving = false; } }
    const rp = R.step >= 3 ? 1 : R.p; const rwx = R.dir > 0 ? lerp(rx0, rx1, rp) : lerp(rx1, rx0, rp); const rface = -R.dir;
    const rtip = rwx + rface * RS * TOOLS[RTOOL[Math.min(R.step, 2)]][1];
    if (R.step < 3 && rMoving) { const c = G.rclips[R.step]; if (R.dir > 0) { c.setAttribute('x', 0); c.setAttribute('width', Math.max(0, rtip)); } else { c.setAttribute('x', rtip); c.setAttribute('width', VW - rtip); } }
    poseWorker(roofW, rwx, G.roofTop, rface, RS, rMoving, dt, 6);
    const fl = roofW.g.querySelector('.flame'); if (fl) fl.setAttribute('opacity', .6 + Math.random() * .4);
    let cov = [0, 0];
    if (R.step >= 2 && R.fade <= 0) cov = [0, VW]; else if (R.step === 1 && R.hold <= 0 && R.fade <= 0) cov = R.dir > 0 ? [0, rtip] : [rtip, VW];
    const sealed = (x) => x >= cov[0] && x <= cov[1];
    G.leaks.forEach((l, i) => {
      const s = sealed(l.x); G.damp.children[i].setAttribute('opacity', s ? 0 : .6);
      if (!s) { l.t -= dt; if (l.t <= 0) { l.t = .32 + Math.random() * .2; const d = el('ellipse', { cx: l.x, cy: G.ceil + 6, rx: 3.4, ry: 5, fill: '#4E8EE8' }, G.drips); dripList.push({ d, y: G.ceil + 6, v: 0, x: l.x }); } }
    });
    for (let i = dripList.length - 1; i >= 0; i--) {
      const d = dripList[i]; d.v += 1100 * dt; d.y += d.v * dt; d.d.setAttribute('cy', d.y);
      if (d.y > G.ground - 26) {
        d.d.remove(); dripList.splice(i, 1);
        const s = el('ellipse', { cx: d.x, cy: G.ground - 24, rx: 4, ry: 1.5, fill: 'none', stroke: '#4E8EE8', 'stroke-width': 1.5 }, G.puddles);
        let a = 0; const grow = () => { a += .06; s.setAttribute('rx', 4 + a * 30); s.setAttribute('ry', 1.5 + a * 5); s.setAttribute('opacity', 1 - a); if (a < 1) requestAnimationFrame(grow); else s.remove(); }; requestAnimationFrame(grow);
      }
    }
    /* floor worker */
    const F = st.f, FS = floorScale(), fy = G.ground - 18;
    const fu0 = mob ? .2 : .12, fu1 = mob ? .8 : .88;
    const tDepth = (fy - G.fb) / (G.ground - G.fb);
    const xAt = (u) => lerp(G.back(u)[0], G.front(u)[0], tDepth);
    const uAt = (x) => { const a = xAt(0), b = xAt(1); return (x - a) / (b - a); };
    let fMoving = false;
    if (F.fade > 0) { F.fade -= dt; const o = clamp(F.fade, 0, 1); G.fl.forEach((l) => (l.style.opacity = o)); if (F.fade <= 0) { G.fclips.forEach((c) => c.setAttribute('points', '')); G.fl.forEach((l) => (l.style.opacity = 1)); F.sys = (F.sys + 1) % SYS.length; setFloorSys(F.sys); F.step = 0; F.p = 0; setFloorTool(); } }
    else if (F.hold > 0) { F.hold -= dt; if (F.hold <= 0) { if (F.step >= 5) F.fade = 1; else { F.p = 0; setFloorTool(); } } }
    else { fMoving = true; const span = xAt(fu1) - xAt(fu0); F.p += dt * Math.max(140, span / 6) / span; if (F.p >= 1) { F.p = 1; G.fclips[F.step].setAttribute('points', pts([[0, 0], [VW, 0], [VW, H], [0, H]])); F.step++; F.dir *= -1; F.hold = F.step >= 5 ? 3.4 : .5; fMoving = false; } }
    const fp = F.step >= 5 ? 1 : F.p; const fwx = F.dir > 0 ? lerp(xAt(fu0), xAt(fu1), fp) : lerp(xAt(fu1), xAt(fu0), fp); const fface = -F.dir;
    const ftip = fwx + fface * FS * TOOLS[FTOOL[Math.min(F.step, 4)]][1];
    if (F.step < 5 && fMoving) {
      const u = uAt(ftip); const poly = F.dir > 0 ? pts([G.front(-.4), G.front(u), G.back(u), G.back(-.4)]) : pts([G.front(u), G.front(1.4), G.back(1.4), G.back(u)]);
      G.fclips[F.step].setAttribute('points', poly);
      if (F.step >= 1 && F.step <= 3) { const a = G.front(u), b = G.back(u); G.wet.setAttribute('x1', a[0]); G.wet.setAttribute('y1', a[1]); G.wet.setAttribute('x2', b[0]); G.wet.setAttribute('y2', b[1]); G.wet.style.opacity = 1; } else G.wet.style.opacity = 0;
      if (F.step === 0 && Math.random() < .5) { const c = el('circle', { cx: ftip + (Math.random() - .5) * 26, cy: fy - 6, r: 2 + Math.random() * 4, fill: '#F2F3EF', opacity: .8 }, G.dust); dust.push({ c, vx: (Math.random() - .5) * 40, vy: -30 - Math.random() * 40, l: 1.1 }); }
    } else G.wet.style.opacity = 0;
    poseWorker(floorW, fwx, fy, fface, FS, fMoving, dt, 7);
    for (let i = dust.length - 1; i >= 0; i--) { const q = dust[i]; q.l -= dt; q.c.setAttribute('cx', +q.c.getAttribute('cx') + q.vx * dt); q.c.setAttribute('cy', +q.c.getAttribute('cy') + q.vy * dt); q.c.setAttribute('opacity', Math.max(0, q.l * .7)); if (q.l <= 0) { q.c.remove(); dust.splice(i, 1); } }
    /* HUD */
    hud.roofTxt.textContent = R.fade > 0 || R.step >= 3 ? 'Roof sealed. Leaks stopped.' : RSTEPS[R.step];
    hud.roofM.style.width = (R.step >= 3 ? 100 : R.p * 100) + '%';
    hud.floorTxt.textContent = F.fade > 0 || F.step >= 5 ? 'Floor finished' : FSTEPS[F.step];
    hud.floorM.style.width = (F.step >= 5 ? 100 : F.p * 100) + '%';
  }

  /* ---------- rain (canvas) ---------- */
  const cx = cv.getContext('2d'); let drops = [], splash = [], cw = 0, ch = 0;
  function sizeRain() {
    const r = stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cw = r.width; ch = r.height;
    cv.width = cw * d; cv.height = ch * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(cw * ch / 5600);
    drops = Array.from({ length: n }, () => ({ x: Math.random() * cw * 1.2, y: Math.random() * ch, v: 650 + Math.random() * 450, l: 10 + Math.random() * 14, o: .18 + Math.random() * .3 }));
  }
  function rainFrame(dt) {
    const sc = cw / VW, oy = ch - H * sc;
    const roofS = oy + (G.roofTop - 6) * sc, groundS = oy + (G.ground + 20) * sc, bx0 = G.bx0 * sc, bx1 = G.bx1 * sc;
    cx.clearRect(0, 0, cw, ch); cx.lineCap = 'round'; cx.lineWidth = 1.3;
    for (const d of drops) {
      d.y += d.v * dt; d.x -= d.v * dt * .14; const stop = d.x > bx0 && d.x < bx1 ? roofS : groundS;
      if (d.y > stop) { if (Math.random() < .3) splash.push({ x: d.x, y: stop, vx: (Math.random() - .5) * 80, vy: -50 - Math.random() * 80, l: .32 }); d.y = -30 - Math.random() * 160; d.x = Math.random() * cw * 1.2; }
      cx.strokeStyle = `rgba(52,96,140,${d.o})`; cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(d.x + d.l * .14, d.y - d.l); cx.stroke();
    }
    cx.fillStyle = 'rgba(52,96,140,.55)';
    for (let i = splash.length - 1; i >= 0; i--) { const s = splash[i]; s.l -= dt; s.vy += 600 * dt; s.x += s.vx * dt; s.y += s.vy * dt; cx.globalAlpha = Math.max(0, s.l * 2.4); cx.fillRect(s.x, s.y, 1.6, 1.6); if (s.l <= 0) splash.splice(i, 1); }
    cx.globalAlpha = 1;
  }

  let on = true;
  new IntersectionObserver((e) => (on = e[0].isIntersecting)).observe(scene);
  build(); sizeRain();
  let lastW = stage.clientWidth, lastH = stage.clientHeight, rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (Math.abs(w - lastW) > 30 || Math.abs(h - lastH) > 60) { lastW = w; lastH = h; build(); }
      sizeRain();
    }, 200);
  });
  if (!RM) {
    let last = performance.now();
    const loop = (t) => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (on && !document.hidden) { tick(dt); rainFrame(dt); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
})();
