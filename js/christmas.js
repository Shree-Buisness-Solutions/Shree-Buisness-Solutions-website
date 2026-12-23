/* Christmas theme: slow snowflakes and gold stars drifting down over the page.
   Purely decorative: ignores clicks, pauses in background tabs and stays off
   for visitors who prefer reduced motion. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  document.body.appendChild(canvas);

  const rand = (a, b) => a + Math.random() * (b - a);
  const S = 96; // sprite size; shapes are drawn once, then stamped each frame
  const sprite = (draw) => {
    const c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'); g.translate(S / 2, S / 2); draw(g); return c;
  };
  const crystal = (color) => sprite((g) => {
    g.strokeStyle = color; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(0, -42);
      g.moveTo(-12, -36); g.lineTo(0, -25); g.lineTo(12, -36);
      g.moveTo(-8, -20); g.lineTo(0, -12); g.lineTo(8, -20);
      g.stroke(); g.rotate(Math.PI / 3);
    }
  });
  const dot = sprite((g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 44);
    f.addColorStop(0, '#fff'); f.addColorStop(.45, '#D3E8F8'); f.addColorStop(.75, 'rgba(142,190,228,.75)'); f.addColorStop(1, 'rgba(142,190,228,0)');
    g.fillStyle = f; g.fillRect(-S / 2, -S / 2, S, S);
  });
  const star = (light, dark) => sprite((g) => {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 40;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    const f = g.createLinearGradient(0, -40, 0, 40);
    f.addColorStop(0, light); f.addColorStop(1, dark);
    g.fillStyle = g.strokeStyle = f; g.lineWidth = 6; g.lineJoin = 'round'; g.fill(); g.stroke();
  });
  const FLAKES = [crystal('#7FB5DF'), crystal('#A3CDEC')];
  const STARS = [star('#FFD95A', '#E9A400'), star('#FFD95A', '#E9A400'), star('#F0474B', '#C2161F')];

  let W = 0, H = 0, items = [], raf = 0, last = 0;

  const make = (i, y) => {
    const kind = i % 4 === 0 ? 'star' : i % 4 === 2 ? 'dot' : 'flake';
    const size = kind === 'star' ? rand(11, 20) : kind === 'dot' ? rand(5, 10) : rand(11, 24);
    return {
      kind, size, y, x: rand(0, W),
      img: kind === 'dot' ? dot : kind === 'star' ? STARS[(i / 4) % STARS.length] : FLAKES[i % 3 ? 0 : 1],
      vy: 14 + size * rand(.9, 1.5),            // px per second: bigger = nearer = faster
      sway: rand(8, 26), freq: rand(.25, .6), phase: rand(0, 6.28),
      rot: rand(0, 6.28), spin: rand(-.35, .35), alpha: rand(.65, .95),
    };
  };

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2), oldW = W, oldH = H;
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    items.forEach((p) => { p.x *= W / (oldW || W); p.y *= H / (oldH || H); });
    const n = Math.round(Math.max(50, Math.min(170, W * H / 7500)));
    while (items.length < n) items.push(make(items.length, rand(-30, H)));
    items.length = n;
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05), t = now / 1000; last = now;
    ctx.clearRect(0, 0, W, H);
    items.forEach((p, i) => {
      p.y += p.vy * dt; p.rot += p.spin * dt;
      if (p.y > H + 30) p = items[i] = make(i, -30);
      // full strength near the top, lighter further down so text stays readable
      const fade = 1 - .65 * Math.max(0, Math.min(1, (p.y / H - .35) / .65));
      const twinkle = p.kind === 'star' ? .82 + .18 * Math.sin(t * 2 + p.phase) : 1;
      ctx.save();
      ctx.globalAlpha = p.alpha * fade * twinkle;
      ctx.translate(p.x + Math.sin(t * p.freq + p.phase) * p.sway, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });
    raf = requestAnimationFrame(frame);
  }

  function update() {
    cancelAnimationFrame(raf); raf = 0;
    if (reduced.matches) { ctx.clearRect(0, 0, W, H); return; }
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  resize(); update();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener?.('change', update);
})();
