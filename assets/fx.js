/* Efectos: humo en canvas, chalas flotando, bocanadas y lluvia de hojas. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LEAFLETS = [[-80, .5], [-54, .75], [-27, .92], [0, 1], [27, .92], [54, .75], [80, .5]];
  const leafPaths = LEAFLETS.map(([a, l]) =>
    `<path transform="rotate(${a})" d="M0 0 C8 -12 8 ${-40 * l} 0 ${-54 * l} C-8 ${-40 * l} -8 -12 0 0Z"/>`).join("");
  const leafSVG = (fill = "currentColor", cls = "") =>
    `<svg class="${cls}" viewBox="-60 -60 120 75" aria-hidden="true"><g fill="${fill}">${leafPaths}<path d="M-1 0 L1 0 L2 14 L-2 14Z"/></g></svg>`;

  /* ---------- humo ---------- */
  const cv = document.createElement("canvas");
  cv.id = "smoke";
  const ctx = cv.getContext("2d");
  const SCALE = 0.5; // el humo es borroso: renderizar a media resolución alcanza y rinde mejor
  let W = 0, H = 0;
  const resize = () => {
    W = cv.width = Math.ceil(innerWidth * SCALE);
    H = cv.height = Math.ceil(innerHeight * SCALE);
  };

  const sprite = (rgb) => {
    const s = document.createElement("canvas");
    s.width = s.height = 128;
    const c = s.getContext("2d");
    for (let i = 0; i < 7; i++) {
      const x = 64 + (Math.random() - .5) * 40, y = 64 + (Math.random() - .5) * 40, r = 26 + Math.random() * 30;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},.22)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    return s;
  };
  const SPRITES = { green: sprite("150,255,120"), violet: sprite("190,140,255"), white: sprite("230,235,230"), pink: sprite("255,120,220"), teal: sprite("90,240,210") };
  const CALM = ["green", "violet", "white"];
  const TRIPPY = ["green", "violet", "pink", "teal", "violet"];
  const kinds = () => level > 1 ? TRIPPY : CALM;

  const P = [];
  let level = 1; // 1 tranqui, >1 volado
  const add = (x, y, o = {}) => {
    if (P.length > (level > 1 ? 420 : 260)) P.shift();
    P.push({
      x, y,
      vx: o.vx ?? (Math.random() - .5) * .3,
      vy: o.vy ?? -(.25 + Math.random() * .45),
      r: o.r ?? 30 + Math.random() * 40,
      g: o.g ?? .25 + Math.random() * .35,
      rot: Math.random() * 6.28, vr: (Math.random() - .5) * .01,
      life: 0, max: o.max ?? 260 + Math.random() * 220,
      a: o.a ?? .55,
      k: o.k ?? kinds()[(Math.random() * kinds().length) | 0],
    });
  };

  let last = 0, acc = 0, running = true, nextExhale = 0;

  // bocanada grande que entra rodando desde una esquina de abajo (solo modo volado)
  const exhale = () => {
    const left = Math.random() < .5;
    const x0 = left ? -20 : W + 20, y0 = H * (.55 + Math.random() * .4);
    for (let i = 0; i < 26; i++) {
      add(x0, y0 + (Math.random() - .5) * 60, {
        vx: (left ? 1 : -1) * (1.2 + Math.random() * 2.2), vy: -(.4 + Math.random() * 1.1),
        r: 24 + Math.random() * 36, g: .45 + Math.random() * .4, a: .5, max: 240 + Math.random() * 160,
      });
    }
  };
  const tick = (t) => {
    if (!running) return;
    const dt = Math.min(3, (t - last) / 16.7 || 1);
    last = t;
    // menos humo en pantallas chicas, pero en modo volado no tan poco
    acc += dt * 0.09 * level * (level > 1 ? Math.max(.65, Math.min(1, W / 600)) : Math.min(1, W / 600));
    if (level > 1 && t > nextExhale) { if (nextExhale) exhale(); nextExhale = t + 5000 + Math.random() * 4000; }
    while (acc > 1) { acc--; add(Math.random() * W, H + 30, {}); }
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "screen"; // "screen" no satura a blanco como "lighter"
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life += dt;
      if (p.life > p.max) { P.splice(i, 1); continue; }
      p.x += p.vx * dt + Math.sin((p.life + i * 40) / 60) * .15;
      p.y += p.vy * dt;
      p.vx *= .995; p.vy *= .998;
      p.r += p.g * dt;
      p.rot += p.vr * dt;
      const f = p.life / p.max;
      const alpha = p.a * Math.min(1, f * 6) * (1 - f);
      if (alpha <= 0.003) continue;
      ctx.globalAlpha = alpha;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.drawImage(SPRITES[p.k], -p.r, -p.r, p.r * 2, p.r * 2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  };

  let lastMove = 0;
  const onMove = (e) => {
    const now = performance.now();
    if (now - lastMove < (level > 1 ? 25 : 55)) return;
    lastMove = now;
    add(e.clientX * SCALE, e.clientY * SCALE, { r: 8 + Math.random() * 10, g: .35, a: .32, max: 120, vy: -.3 - Math.random() * .3 });
  };

  /* ---------- chalas flotando ---------- */
  const layer = document.createElement("div");
  layer.id = "leaves";
  const LEAF_COLORS = ["#7dff6a", "#b98cff", "#3ddc84", "#ffd15c", "#ff7ad9"];
  const fillLeaves = (n) => {
    layer.innerHTML = "";
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      const size = 28 + Math.random() * 70;
      el.className = "fleaf";
      el.style.cssText = `left:${Math.random() * 100}%;width:${size}px;color:${LEAF_COLORS[i % LEAF_COLORS.length]};` +
        `animation-duration:${18 + Math.random() * 22}s,${6 + Math.random() * 6}s;animation-delay:${-Math.random() * 40}s,${-Math.random() * 6}s;` +
        `--rot:${(Math.random() * 2 - 1) * 540}deg;--sway:${20 + Math.random() * 60}px;opacity:${.06 + Math.random() * .12}`;
      el.innerHTML = leafSVG();
      layer.appendChild(el);
    }
  };

  /* ---------- API ---------- */
  const FX = {
    leafSVG,
    reduce,
    init() {
      document.body.prepend(layer);
      document.body.prepend(cv);
      if (reduce) return;
      resize();
      addEventListener("resize", resize);
      addEventListener("pointermove", onMove, { passive: true });
      for (let i = 0; i < 24; i++) add(Math.random() * W, Math.random() * H, { life: 0 });
      fillLeaves(innerWidth < 600 ? 7 : 12);
      requestAnimationFrame(tick);
      document.addEventListener("visibilitychange", () => {
        running = !document.hidden;
        if (running) { last = performance.now(); requestAnimationFrame(tick); }
      });
    },
    setLevel(v) {
      level = v;
      if (!reduce) fillLeaves((innerWidth < 600 ? 7 : 12) * (v > 1 ? 2 : 1));
    },
    /** bocanada de humo desde un punto de la pantalla */
    puff(x, y, n = 10) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = .4 + Math.random() * 1.4;
        add(x * SCALE, y * SCALE, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - .5, r: 6 + Math.random() * 10, g: .5 + Math.random() * .5, a: .7, max: 90 + Math.random() * 80 });
      }
    },
    /** texto flotante tipo "+1 g" */
    pop(x, y, text) {
      const el = document.createElement("span");
      el.className = "pop";
      el.innerHTML = `${leafSVG("#7dff6a")}<b>${text}</b>`;
      el.style.left = x + "px"; el.style.top = y + "px";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    },
    /** lluvia de chalas */
    leafBurst(x, y, n = 26) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const el = document.createElement("span");
        el.className = "burst-leaf";
        el.style.left = x + "px"; el.style.top = y + "px";
        el.style.color = LEAF_COLORS[i % LEAF_COLORS.length];
        el.innerHTML = leafSVG();
        document.body.appendChild(el);
        const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.3, d = 120 + Math.random() * 260;
        const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        el.animate([
          { transform: "translate(-50%,-50%) scale(.3) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${(Math.random() - .5) * 400}deg)`, opacity: 1, offset: .55 },
          { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 260}px)) scale(.8) rotate(${(Math.random() - .5) * 900}deg)`, opacity: 0 },
        ], { duration: 1400 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => el.remove();
      }
      this.puff(x, y, 18);
    },
  };
  window.FX = FX;
})();
