/* New Year 2027 theme: fireworks and a lit "2027" rooftop sign in the hero scene,
   plus gold foil confetti over the page. Decorative only: ignores clicks, pauses
   when hidden or off-screen, and holds still for visitors who prefer reduced motion. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fit = (cv, ctx, w, h) => {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const canvas = (cls) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };

  const sceneFrame = hero(), confettiFrame = reduced ? null : confetti();
  if (!reduced) {
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, .05); last = now;
      sceneFrame?.(dt, now / 1000); confettiFrame(dt, now / 1000);
      requestAnimationFrame(loop); // browsers pause this in background tabs
    };
    requestAnimationFrame(loop);
  }

  /* ---------- hero: sign, lit windows, fireworks ---------- */
  function hero() {
    const stage = document.querySelector('#scene .stage'), svg = document.getElementById('city');
    if (!stage || !svg) return null;
    svg.setAttribute('aria-label', "Animation: New Year's Eve fireworks over a rooftop 2027 sign, while one worker seals the roof and another lays an industrial floor below");

    const NS = 'http://www.w3.org/2000/svg';
    let settled = reduced;
    setTimeout(() => { settled = true; }, 4000);

    // js/hero.js redraws the whole SVG when the size changes, so add our layers after each redraw.
    function decorate() {
      if (svg.querySelector('.ny-sign')) return;
      const sky = svg.querySelector('g[fill="#C3CDD4"]'); if (!sky) return;
      const VW = svg.viewBox.baseVal.width, mob = VW < 1150, roofY = mob ? 400 : 345; // same layout rule as hero.js
      let d = '';
      sky.querySelectorAll('rect').forEach((r) => {
        const x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width');
        if (+r.getAttribute('height') < 100) return;
        for (let wx = x + 9; wx < x + w - 12; wx += 17) for (let wy = y + 14; wy < 880; wy += 25) if (Math.random() < .27) d += `M${wx} ${wy}h7v10h-7z`;
      });
      const win = document.createElementNS(NS, 'path'); win.setAttribute('class', 'ny-windows'); win.setAttribute('d', d);

      const size = mob ? 255 : 290, w = size * .7, x0 = VW / 2 - w * 2, base = roofY - 34;
      const digit = (n, i, cls = '') => `<g class="${cls}"><text class="ny-num" x="${x0 + w * (i + .5)}" y="${base}" font-size="${size}" text-anchor="middle" fill="url(#ny-gold)" stroke="#7A4A05" stroke-width="3">${n}</text><text class="ny-num ny-bulbs" x="${x0 + w * (i + .5)}" y="${base}" font-size="${size}" text-anchor="middle">${n}</text></g>`;
      const sign = document.createElementNS(NS, 'g');
      sign.setAttribute('class', 'ny-sign' + (settled ? ' ny-settled' : ''));
      sign.innerHTML = `<defs><linearGradient id="ny-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE88A"/><stop offset=".5" stop-color="#F5C518"/><stop offset="1" stop-color="#E08A12"/></linearGradient>
        <radialGradient id="ny-halo"><stop offset="0" stop-color="#FFC94D" stop-opacity=".5"/><stop offset="1" stop-color="#FFC94D" stop-opacity="0"/></radialGradient></defs>
        <ellipse cx="${VW / 2}" cy="${base - size * .35}" rx="${w * 3}" ry="${size * .85}" fill="url(#ny-halo)"/>
        ${[0, 1, 2, 3].map((i) => [.3, .7].map((f) => `<rect x="${x0 + w * (i + f) - 3}" y="${base - 4}" width="6" height="40" fill="#5E6A8C"/>`).join('')).join('')}
        <rect x="${x0}" y="${base + 2}" width="${w * 4}" height="7" rx="2" fill="#5E6A8C"/>
        ${digit(2, 0)}${digit(0, 1)}${digit(2, 2)}${digit(6, 3, 'ny-old')}${digit(7, 3, 'ny-new')}`;
      sky.after(win, sign);
    }
    decorate();
    new MutationObserver(decorate).observe(svg, { childList: true });

    const cv = canvas('ny-fireworks'), g = cv.getContext('2d');
    stage.insertBefore(cv, svg);
    const COLORS = ['#FFD84D', '#FFB02E', '#FF7A3D', '#5FD6A4', '#79A9FF', '#FFF3C4'];
    let W = 0, H = 0, wait = .3, on = true, stars = [], rockets = [], sparks = [];
    const size = () => {
      W = stage.clientWidth; H = stage.clientHeight; fit(cv, g, W, H);
      stars = Array.from({ length: Math.round(W / 11) }, () => ({ x: rand(0, W), y: rand(0, H * .34), r: rand(.4, 1.3), p: rand(0, 6.28) }));
    };
    const burst = (x, y) => {
      const c = pick(COLORS), c2 = Math.random() < .5 ? c : pick(COLORS), n = Math.round(rand(46, 72)), power = H * rand(.26, .46);
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + rand(-.05, .05), v = power * (i % 3 ? rand(.85, 1) : rand(.35, .6)), life = rand(1.3, 2.1);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 3 ? c : c2, life, max: life });
      }
    };
    const draw = (dt, t) => {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#fff';
      stars.forEach((s) => { g.globalAlpha = .45 + .35 * Math.sin(t * 1.5 + s.p); g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill(); });
      wait -= dt;
      if (wait <= 0) { wait = rand(.5, 1.4); const side = rand(.04, .3); // mostly either side of the sign
        rockets.push({ x: W * (Math.random() < .2 ? rand(.3, .7) : Math.random() < .5 ? side : 1 - side), y: H * .42, to: H * rand(.09, .24) }); }
      g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
      rockets = rockets.filter((r) => {
        r.y -= H * .55 * dt;
        g.globalAlpha = .8; g.strokeStyle = '#FFE3A0'; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x, r.y + 16); g.stroke();
        if (r.y > r.to) return true;
        burst(r.x, r.y); return false;
      });
      const drag = Math.exp(-1.7 * dt);
      g.lineWidth = 2;
      sparks = sparks.filter((s) => {
        s.vx *= drag; s.vy = s.vy * drag + H * .09 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        if (s.life <= 0) return false;
        g.globalAlpha = Math.min(1, s.life / s.max * 1.5); g.strokeStyle = s.c;
        g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * .11, s.y - s.vy * .11); g.stroke();
        return true;
      });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    };
    const still = () => { sparks = []; wait = 99; [[.14, .16], [.5, .1], [.86, .17]].forEach(([x, y]) => burst(W * x, H * y)); for (let i = 0; i < 14; i++) draw(.04, 0); };
    size(); if (reduced) still();
    new ResizeObserver(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) { size(); if (reduced) still(); } }).observe(stage);
    new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; }).observe(stage);
    return (dt, t) => { if (on) draw(dt, t); };
  }

  /* ---------- foil confetti over the page ---------- */
  function confetti() {
    const cv = canvas('ny-confetti'), g = cv.getContext('2d');
    document.body.appendChild(cv);
    const COLORS = ['#F5C518', '#E5A50A', '#F5C518', '#FFD95A', '#1F7A5A', '#2C6BD6', '#F47B20'];
    let W = 0, H = 0, bits = [];
    const make = (y) => ({
      x: rand(0, W), y, w: rand(5, 9), h: rand(8, 15), c: pick(COLORS), star: Math.random() < .22, a: rand(.65, .95),
      vy: rand(24, 52), sway: rand(10, 30), f: rand(.3, .7), p: rand(0, 6.28), rot: rand(0, 6.28), spin: rand(-.7, .7), flip: rand(1.2, 2.6),
    });
    const size = () => {
      const oW = W || innerWidth, oH = H || innerHeight; W = innerWidth; H = innerHeight; fit(cv, g, W, H);
      bits.forEach((b) => { b.x *= W / oW; b.y *= H / oH; });
      const n = Math.round(Math.max(34, Math.min(110, W * H / 11500)));
      while (bits.length < n) bits.push(make(rand(-20, H)));
      bits.length = n;
    };
    size(); addEventListener('resize', size);
    return (dt, t) => {
      g.clearRect(0, 0, W, H);
      bits.forEach((b, i) => {
        b.y += b.vy * dt; b.rot += b.spin * dt;
        if (b.y > H + 20) b = bits[i] = make(-20);
        const turn = Math.cos(t * b.flip + b.p); // foil tumbling: edge-on, then catching the light
        g.save();
        // full strength near the top, lighter further down so text stays readable
        g.globalAlpha = b.a * (1 - .7 * Math.max(0, Math.min(1, (b.y / H - .3) / .7)));
        g.translate(b.x + Math.sin(t * b.f + b.p) * b.sway, b.y); g.rotate(b.rot);
        g.fillStyle = b.c;
        if (b.star) {
          g.beginPath();
          for (let k = 0; k < 10; k++) { const r = k % 2 ? b.w * .45 : b.w, a = k * Math.PI / 5; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
          g.fill();
        } else {
          g.scale(Math.max(.12, Math.abs(turn)), 1);
          g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
          if (turn > .75) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); }
        }
        g.restore();
      });
    };
  }
})();
