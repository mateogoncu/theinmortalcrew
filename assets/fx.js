/* Efectos: humo en canvas, chalas flotando, bocanadas y lluvia de hojas. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // iPhone/iPad (todos los navegadores de iOS son WebKit), Safari de escritorio y pantallas táctiles
  // van en modo "lite": sin filtros SVG, humo a 30 fps y a menor resolución.
  const ua = navigator.userAgent;
  const webkit = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ||
    (/Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua));
  const lite = webkit || matchMedia("(pointer: coarse)").matches;
  document.documentElement.classList.add(lite ? "fx-lite" : "fx-full");

  const LEAFLETS = [[-80, .5], [-54, .75], [-27, .92], [0, 1], [27, .92], [54, .75], [80, .5]];
  const leafPaths = LEAFLETS.map(([a, l]) =>
    `<path transform="rotate(${a})" d="M0 0 C8 -12 8 ${-40 * l} 0 ${-54 * l} C-8 ${-40 * l} -8 -12 0 0Z"/>`).join("");
  const leafSVG = (fill = "currentColor", cls = "") =>
    `<svg class="${cls}" viewBox="-60 -60 120 75" aria-hidden="true"><g fill="${fill}">${leafPaths}<path d="M-1 0 L1 0 L2 14 L-2 14Z"/></g></svg>`;

  /* ---------- humo ---------- */
  const cv = document.createElement("canvas");
  cv.id = "smoke";
  const ctx = cv.getContext("2d");
  const SCALE = lite ? 0.35 : 0.5; // el humo es borroso: renderizar a baja resolución alcanza y rinde mejor
  const SZ = SCALE / 0.5; // mismo tamaño visual de las bocanadas en cualquier resolución
  const FRAME = lite ? 1000 / 30 : 1000 / 60; // tope de fps (en pantallas de 120 Hz no hace falta más)
  let W = 0, H = 0, cssW = 0;
  /* "submarino": niebla por encima del contenido en modo volado. Es muy borrosa,
     así que alcanza con una resolución bajísima y casi no cuesta nada dibujarla. */
  const fog = document.createElement("canvas");
  fog.id = "fog";
  const fctx = fog.getContext("2d");
  const FS = lite ? 0.16 : 0.22;
  let FW = 0, FH = 0, ceiling = null;
  // En iOS la barra de direcciones aparece/desaparece al scrollear y dispara "resize":
  // solo re-dimensionamos si cambia el ancho, y el alto cubre la pantalla completa.
  const resize = () => {
    const vw = document.documentElement.clientWidth;
    if (vw === cssW) return;
    cssW = vw;
    const cssH = Math.max(innerHeight, lite ? screen.height : 0);
    W = cv.width = Math.ceil(cssW * SCALE);
    H = cv.height = Math.ceil(cssH * SCALE);
    cv.style.height = cssH + "px";
    FW = fog.width = Math.ceil(cssW * FS);
    FH = fog.height = Math.ceil(cssH * FS);
    fog.style.height = cssH + "px";
    // el humo se junta arriba, como en un auto cerrado
    ceiling = fctx.createLinearGradient(0, 0, 0, FH);
    ceiling.addColorStop(0, "rgba(214,224,216,.16)");
    ceiling.addColorStop(.4, "rgba(214,224,216,.06)");
    ceiling.addColorStop(1, "rgba(214,224,216,.02)");
    blobs.forEach(placeBlob);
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

  // nubes de niebla: grandes, lentas, girando apenas
  const FOG_SPRITES = [sprite("222,230,224"), sprite("222,230,224"), sprite("210,200,235"), sprite("200,235,210")];
  const blobs = Array.from({ length: lite ? 9 : 14 }, (_, i) => ({ k: i % FOG_SPRITES.length }));
  function placeBlob(b) {
    const m = Math.max(FW, FH);
    b.r = m * (.2 + Math.random() * .3);
    b.x = Math.random() * FW;
    b.y = FH * Math.pow(Math.random(), 1.4); // más densa arriba
    b.vx = (Math.random() - .5) * FW * .0016;
    b.vy = (Math.random() - .5) * FH * .0004;
    b.rot = Math.random() * 6.28; b.vr = (Math.random() - .5) * .004;
    b.a = .3 + Math.random() * .5; b.ph = Math.random() * 6.28;
  }
  let fogAmt = 0, fogDrawn = false;
  // pasar el dedo o el mouse abre un hueco en el humo, que se vuelve a cerrar solo
  const HOLE = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(.5, "rgba(0,0,0,.7)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  })();
  const holes = [];
  let lastHole = 0;
  const clearFog = (cx, cy, big) => {
    if (!fogAmt) return;
    const now = performance.now();
    if (!big && now - lastHole < 30) return;
    lastHole = now;
    if (holes.length > 40) holes.shift();
    holes.push({ x: cx * FS, y: cy * FS, r: (big ? 110 : 80) * FS, life: 0, max: big ? 110 : 90 });
  };
  const drawFog = (t, dt) => {
    const target = level > 1 ? 1 : 0;
    // se llena en ~5 s; al salir del modo volado se "ventila" en ~2 s
    fogAmt = target > fogAmt ? Math.min(1, fogAmt + dt / 300) : Math.max(0, fogAmt - dt / 120);
    if (!fogAmt) {
      if (fogDrawn) { fctx.clearRect(0, 0, FW, FH); fog.style.visibility = "hidden"; fogDrawn = false; }
      return;
    }
    if (!fogDrawn) { fog.style.visibility = "visible"; fogDrawn = true; }
    const amt = fogAmt * fogAmt * (3 - 2 * fogAmt); // suavizado
    fctx.clearRect(0, 0, FW, FH);
    fctx.globalAlpha = amt;
    fctx.fillStyle = ceiling;
    fctx.fillRect(0, 0, FW, FH);
    for (const b of blobs) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
      if (b.x - b.r > FW) b.x = -b.r; else if (b.x + b.r < 0) b.x = FW + b.r;
      if (b.y - b.r > FH) b.y = -b.r; else if (b.y + b.r < 0) b.y = FH + b.r;
      // mientras se llena, el humo baja desde el techo
      const fill = Math.min(1, Math.max(0, amt * 1.8 - (b.y / FH) * .8));
      const a = b.a * fill * Math.max(0, .35 + .65 * Math.sin(t / (2200 + b.k * 500) + b.ph));
      if (a <= .01) continue;
      fctx.globalAlpha = a;
      fctx.setTransform(1, 0, 0, 1, b.x, b.y);
      fctx.rotate(b.rot);
      fctx.drawImage(FOG_SPRITES[b.k], -b.r, -b.r, b.r * 2, b.r * 2);
    }
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    if (holes.length) {
      fctx.globalCompositeOperation = "destination-out";
      for (let i = holes.length - 1; i >= 0; i--) {
        const h = holes[i];
        h.life += dt;
        if (h.life > h.max) { holes.splice(i, 1); continue; }
        const f = h.life / h.max, r = h.r * (1 + f * .6); // el hueco se abre un poco y se va llenando
        fctx.globalAlpha = .85 * Math.pow(1 - f, 1.5);
        fctx.drawImage(HOLE, h.x - r, h.y - r, r * 2, r * 2);
      }
      fctx.globalCompositeOperation = "source-over";
    }
    fctx.globalAlpha = 1;
  };

  const P = [];
  let level = 1; // 1 tranqui, >1 volado
  const add = (x, y, o = {}) => {
    if (P.length > (level > 1 ? (lite ? 170 : 420) : (lite ? 110 : 260))) P.shift();
    P.push({
      x, y,
      vx: o.vx ?? (Math.random() - .5) * .3,
      vy: o.vy ?? -(.25 + Math.random() * .45),
      r: (o.r ?? 30 + Math.random() * 40) * SZ,
      g: (o.g ?? .25 + Math.random() * .35) * SZ,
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
    for (let i = 0; i < (lite ? 14 : 26); i++) {
      add(x0, y0 + (Math.random() - .5) * 60, {
        vx: (left ? 1 : -1) * (1.2 + Math.random() * 2.2), vy: -(.4 + Math.random() * 1.1),
        r: 24 + Math.random() * 36, g: .45 + Math.random() * .4, a: .5, max: 240 + Math.random() * 160,
      });
    }
  };
  const tick = (t) => {
    if (!running) return;
    requestAnimationFrame(tick);
    if (t - last < FRAME - 2) return;
    const dt = Math.min(4, (t - last) / 16.7 || 1);
    last = t;
    // menos humo en pantallas chicas, pero en modo volado no tan poco
    acc += dt * 0.09 * level * (level > 1 ? Math.max(.65, Math.min(1, W / 600)) : Math.min(1, W / 600));
    if (level > 1 && t > nextExhale) { if (nextExhale) exhale(); nextExhale = t + 5000 + Math.random() * 4000; }
    while (acc > 1) { acc--; add(Math.random() * W, H + 30, {}); }
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over"; // el modo más rápido en todos los navegadores
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life += dt;
      if (p.life > p.max) { P.splice(i, 1); continue; }
      p.x += p.vx * dt + Math.sin((p.life + i * 40) / 60) * .15;
      p.y += p.vy * dt;
      p.vx *= .995; p.vy *= .998;
      p.r += p.g * dt;
      const f = p.life / p.max;
      const alpha = p.a * Math.min(1, f * 6) * (1 - f);
      if (alpha <= 0.003) continue;
      ctx.globalAlpha = alpha;
      ctx.drawImage(SPRITES[p.k], p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    ctx.globalAlpha = 1;
    drawFog(t, dt);
  };

  let lastMove = 0;
  const onMove = (e) => {
    const now = performance.now();
    if (now - lastMove < (level > 1 ? 25 : 55)) return;
    lastMove = now;
    clearFog(e.clientX, e.clientY);
    add(e.clientX * SCALE, e.clientY * SCALE, { r: 8 + Math.random() * 10, g: .35, a: .32, max: 120, vy: -.3 - Math.random() * .3 });
  };

  /* ---------- chalas flotando ---------- */
  const layer = document.createElement("div");
  layer.id = "leaves";
  const top = document.createElement("div");
  top.id = "fxTop";
  const LEAF_COLORS = ["#7dff6a", "#b98cff", "#3ddc84", "#ffd15c", "#ff7ad9"];
  const fillLeaves = (n) => {
    layer.innerHTML = "";
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      const size = 28 + Math.random() * 70, sway = 20 + Math.random() * 60;
      el.className = "fleaf";
      el.style.cssText = `left:clamp(${sway}px, ${Math.random() * 100}%, calc(100% - ${Math.round(size + sway)}px));width:${size}px;color:${LEAF_COLORS[i % LEAF_COLORS.length]};` +
        `animation-duration:${18 + Math.random() * 22}s;animation-delay:${-Math.random() * 40}s;` +
        `--rot:${(Math.random() * 2 - 1) * 540}deg;--sway:${sway}px;opacity:${.06 + Math.random() * .12}`;
      el.innerHTML = `<i style="animation-duration:${6 + Math.random() * 6}s;animation-delay:${-Math.random() * 6}s">${leafSVG()}</i>`;
      layer.appendChild(el);
    }
  };

  /* ---------- API ---------- */
  const FX = {
    leafSVG,
    reduce,
    init() {
      document.body.prepend(layer);
      document.body.appendChild(fog);
      document.body.appendChild(top);
      document.body.prepend(cv);
      if (reduce) return;
      resize();
      addEventListener("resize", resize);
      addEventListener("pointermove", onMove, { passive: true });
      // en el celu, al scrollear el navegador corta los pointer events: usamos los touch
      addEventListener("touchmove", e => { const t = e.touches[0]; if (t) clearFog(t.clientX, t.clientY); }, { passive: true });
      addEventListener("pointerdown", e => clearFog(e.clientX, e.clientY, true), { passive: true });
      for (let i = 0; i < (lite ? 12 : 24); i++) add(Math.random() * W, Math.random() * H, { life: 0 });
      fillLeaves(lite ? 6 : 12);
      requestAnimationFrame(tick);
      document.addEventListener("visibilitychange", () => {
        running = !document.hidden;
        if (running) { last = performance.now(); requestAnimationFrame(tick); }
      });
    },
    setLevel(v) {
      level = v;
      if (!reduce) fillLeaves((lite ? 5 : 12) * (v > 1 ? 2 : 1));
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
      top.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    },
    /** lluvia de chalas */
    leafBurst(x, y, n = 26) {
      if (reduce) return;
      if (lite) n = Math.min(n, 16);
      for (let i = 0; i < n; i++) {
        const el = document.createElement("span");
        el.className = "burst-leaf";
        el.style.left = x + "px"; el.style.top = y + "px";
        el.style.color = LEAF_COLORS[i % LEAF_COLORS.length];
        el.innerHTML = leafSVG();
        top.appendChild(el);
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
  FX.lite = lite;
  window.FX = FX;
})();
