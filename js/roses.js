/* Rose petals — a slow drift down the margins, plus a burst from the
   envelope when it opens. Deliberately cheap: transform + opacity
   only, fewer petals on phones, loop stops while the tab is hidden,
   and petals live near the edges so they never cover text. */
(function () {
  "use strict";
  const layer = document.getElementById("petals");
  window.MBRoses = { release() {} };
  if (!layer) return;

  const SHADES = ["#B81422", "#D62839", "#9E0B1A", "#E63946", "#8A0814"];
  function petalSVG(color, s) {
    return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3 C31 10 36 22 30 32 C25 39 15 39 10 32 C4 22 9 10 20 3Z" fill="${color}"/>
      <path d="M20 7 C20 17 20 27 20 35" fill="none" stroke="rgba(90,6,14,.55)" stroke-width="1.4"/>
      <path d="M13 14 C17 11 24 11 28 15" fill="none" stroke="rgba(255,238,226,.5)" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }
  const phone = innerWidth < 560;
  const COUNT = phone ? 20 : 34;
  const petals = [];
  for (let i = 0; i < COUNT; i++) {
    const el = document.createElement("div");
    el.className = "petal";
    const size = 18 + Math.random() * 18;
    el.innerHTML = petalSVG(SHADES[i % SHADES.length], Math.round(size));
    layer.appendChild(el);
    const side = i % 2 ? 1 : -1;
    petals.push({
      el, side,
      x: Math.random() * innerWidth, y: -40 - Math.random() * innerHeight,
      lane: .02 + Math.random() * .14,
      fall: 24 + Math.random() * 28,
      sway: 14 + Math.random() * 22, swaySpeed: .6 + Math.random() * .8,
      rot: Math.random() * 360, rotSpeed: (Math.random() - .5) * 75,
      seed: Math.random() * 100, opacity: 0, maxOpacity: .72 + Math.random() * .26,
      burst: 0, bx: 0, by: 0, vx: 0, vy: 0
    });
  }

  let live = true, raf = 0, lastT = performance.now();
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - lastT) / 1000 || .016); lastT = now;
    const W = innerWidth, H = innerHeight, t = now / 1000;
    for (const p of petals) {
      if (p.burst > 0) {                        // flying out of the envelope
        p.burst -= dt;
        p.vy += 220 * dt;
        p.vx *= (1 - dt * 1.3); p.vy *= (1 - dt * .7);
        p.bx += p.vx * dt; p.by += p.vy * dt;
        p.x = p.bx; p.y = p.by;
        p.opacity = Math.min(1, p.opacity + dt * 3.5);
        if (p.burst <= 0 || p.y > H + 40) { p.y = -40 - Math.random() * 160; p.opacity = 0; }
      } else {
        p.y += p.fall * dt;
        if (p.y > H + 40) { p.y = -40; p.lane = .02 + Math.random() * .14; }
        const edge = p.side < 0 ? p.lane * W : W - p.lane * W;
        p.x = edge + Math.sin(t * p.swaySpeed + p.seed) * p.sway;
        p.opacity += (p.maxOpacity - p.opacity) * Math.min(1, dt * 1.2);
      }
      p.rot += p.rotSpeed * dt;
      const flip = Math.sin(t * 1.9 + p.seed) * 55;
      p.el.style.transform =
        `translate3d(${p.x}px,${p.y}px,0) rotate(${p.rot}deg) rotateY(${flip}deg)`;
      p.el.style.opacity = p.opacity.toFixed(3);
    }
  }
  raf = requestAnimationFrame(loop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (live && !raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); }
  });
  window.MBRoses = {
    release() {
      const cx = innerWidth / 2, cy = innerHeight * .46;
      petals.forEach((p, i) => {
        const a = (i / petals.length) * Math.PI * 2 + Math.random() * .5;
        const speed = 130 + Math.random() * 240;
        p.burst = 1.2 + Math.random() * .6;
        p.bx = cx; p.by = cy;
        p.vx = Math.cos(a) * speed; p.vy = Math.sin(a) * speed - 170;
        p.opacity = .9;
      });
      if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); }
    }
  };
})();
