(function () {
  "use strict";
  const KEY = "tic-mockup-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => new Date().toISOString().slice(0, 10);
  const app = $("#app");

  /* ================= estado ================= */
  let S;
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* sin storage: arrancamos de cero */ }
    S = Object.assign({
      strains: clone(window.SEED_STRAINS), settings: clone(window.SEED_SETTINGS),
      cart: {}, member: { name: "", note: "" }, volado: false,
    }, saved || {});
    S.strains.forEach(s => { if (s.available === undefined) s.available = (s.stock ?? 1) > 0; delete s.stock; });
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
    catch (e) { toast("⚠️ El navegador no tiene más lugar. Probá con fotos más livianas."); return false; }
  }
  const byId = id => S.strains.find(s => s.id === id);
  const published = () => S.strains.filter(s => s.status === "published");
  const maxBatch = () => Math.max(0, ...S.strains.map(s => +s.batch || 0));

  /* ================= formato ================= */
  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"];
  const fmtDate = d => { if (!d) return "—"; const [y, m, dd] = d.split("-"); return `${+dd} ${MONTHS[+m - 1]} ${y}`; };
  const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  const agoTxt = d => { const n = daysBetween(d, today()); return n <= 0 ? "hoy" : n === 1 ? "ayer" : `hace ${n} días`; };
  const isNew = s => daysBetween(s.updated, today()) <= 7;
  const thcTxt = s => s.thc ? (s.thc[0] === s.thc[1] ? `${s.thc[0]} %` : `${s.thc[0]}–${s.thc[1]} %`) : "s/d";
  const TYPE_CLS = { "Índica": "t-ind", "Sativa": "t-sat", "Híbrida": "t-hyb" };
  const MOMENT_ICON = { "Día": "☀️", "Tarde": "🌇", "Noche": "🌙" };
  const md = src => esc(src).split(/\n{1,}/).map(l => {
    l = l.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
    return l.startsWith("## ") ? `<h3>${l.slice(3)}</h3>` : l.trim() ? `<p>${l}</p>` : "";
  }).join("");

  /* ================= ilustraciones ================= */
  let gid = 0;
  const LEAFLETS = [[-80, .5], [-54, .75], [-27, .92], [0, 1], [27, .92], [54, .75], [80, .5]];
  const leafG = (x, y, s, r, fill) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${fill}">${LEAFLETS.map(([a, l]) =>
    `<path transform="rotate(${a})" d="M0 0 C8 -12 8 ${-40 * l} 0 ${-54 * l} C-8 ${-40 * l} -8 -12 0 0Z"/>`).join("")}</g>`;
  const budGrad = (id, a, b) => `<radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const cluster = (id, pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`).join("");

  function bud([a, b]) {
    const id = "b" + (++gid);
    return `<svg class="bud" viewBox="0 0 120 150" aria-hidden="true"><defs>${budGrad(id, a, b)}</defs>
<ellipse cx="60" cy="141" rx="34" ry="6" fill="#000" opacity=".3"/>
<path d="M60 145 L60 112" stroke="#3f6b3a" stroke-width="5" stroke-linecap="round"/>
<path d="M60 120 C35 118 18 104 12 92 C30 96 46 104 60 116Z" fill="#3f7a40"/><path d="M60 120 C85 118 102 104 108 92 C90 96 74 104 60 116Z" fill="#356b37"/>
${cluster(id, [[60, 30, 20], [44, 52, 19], [76, 52, 19], [60, 58, 22], [46, 80, 18], [74, 80, 18], [60, 96, 17]])}
${[[52, 28], [66, 40], [40, 58], [80, 62], [58, 70], [48, 86], [72, 90], [62, 102]].map(([x, y]) => `<path d="M${x} ${y} q4 -6 9 -3" stroke="#ff8a3d" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("")}
${Array.from({ length: 22 }, (_, k) => `<circle class="tri" style="animation-delay:${(k * 0.37) % 3}s" cx="${30 + ((k * 37) % 60)}" cy="${18 + ((k * 53) % 90)}" r="1.5" fill="#fff"/>`).join("")}
</svg>`;
  }

  function plantScene([a, b]) {
    const id = "p" + (++gid);
    const stripes = Array.from({ length: 17 }, (_, i) => `<path d="M${i * 25} 0V250" stroke="#fff" opacity=".035"/>`).join("");
    return `<svg class="scene" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2b22"/><stop offset="1" stop-color="#090f0b"/></linearGradient>
<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dcff" stop-opacity=".5"/><stop offset="1" stop-color="#f1dcff" stop-opacity="0"/></linearGradient>
${budGrad(id + "b", a, b)}</defs>
<rect width="400" height="250" fill="url(#${id}bg)"/>${stripes}
<polygon class="cone" points="140,24 260,24 370,250 30,250" fill="url(#${id}c)"/>
<rect x="128" y="10" width="144" height="15" rx="3" fill="#2a2e2b"/>
${Array.from({ length: 9 }, (_, i) => `<circle cx="${142 + i * 14.5}" cy="22" r="2.4" fill="${i % 3 ? "#ffd6ff" : "#ff7ad9"}"/>`).join("")}
<path d="M200 214 C197 170 203 130 200 64" stroke="#4d8a3f" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M200 185 C180 175 160 160 145 130 M200 185 C220 175 240 160 255 130 M200 150 C185 140 172 126 165 104 M200 150 C215 140 228 126 235 104" stroke="#4d8a3f" stroke-width="4" fill="none" stroke-linecap="round"/>
${leafG(150, 200, .9, -70, "#2f7a3a")}${leafG(250, 200, .9, 70, "#2a6d34")}${leafG(170, 170, .75, -50, "#3a8c45")}${leafG(230, 170, .75, 50, "#35803f")}${leafG(185, 135, .6, -35, "#46a052")}${leafG(215, 135, .6, 35, "#3f944a")}
${cluster(id + "b", [[145, 128, 13], [148, 112, 11], [255, 128, 13], [252, 112, 11], [165, 100, 11], [235, 100, 11], [200, 66, 16], [200, 86, 15], [200, 104, 13], [200, 48, 12]])}
<path d="M163 212 H237 L229 248 H171Z" fill="#232724"/><rect x="160" y="208" width="80" height="8" rx="2" fill="#2d322e"/>
</svg>`;
  }

  function jarScene([a, b], name) {
    const id = "j" + (++gid);
    const label = esc(name.length > 14 ? name.slice(0, 13) + "…" : name);
    return `<svg class="scene" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1d33"/><stop offset="1" stop-color="#0f0a14"/></linearGradient>
${budGrad(id + "b", a, b)}</defs>
<rect width="400" height="250" fill="url(#${id}bg)"/><rect y="218" width="400" height="32" fill="#1a1220"/>
<ellipse cx="200" cy="226" rx="90" ry="8" fill="#000" opacity=".4"/>
<rect x="132" y="58" width="136" height="168" rx="24" fill="#ffffff" fill-opacity=".07" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
${cluster(id + "b", [[160, 200, 18], [192, 205, 19], [228, 200, 18], [175, 172, 17], [212, 170, 18], [245, 178, 14], [155, 168, 13], [196, 142, 16], [232, 146, 13]])}
<rect x="152" y="96" width="96" height="40" rx="5" fill="#f6eedb"/>
<text x="200" y="121" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="700" font-size="14" fill="#2a1d33">${label}</text>
<rect x="140" y="34" width="120" height="28" rx="7" fill="#9dff4f"/><rect x="140" y="54" width="120" height="6" fill="#000" opacity=".2"/>
<path d="M146 76 C142 120 142 170 148 212" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>
<g transform="translate(320 196)"><rect x="-20" y="-16" width="40" height="32" rx="8" fill="#111"/><text y="5" text-anchor="middle" font-family="Outfit,sans-serif" font-size="13" font-weight="700" fill="#9dff4f">62%</text></g>
</svg>`;
  }

  function media(src, s, alt = "") {
    if (!src || src === "svg:bud") return `<div class="art" style="--a:${s.colors[0]};--b:${s.colors[1]}">${bud(s.colors)}</div>`;
    if (src === "svg:plant") return plantScene(s.colors);
    if (src === "svg:jar") return jarScene(s.colors, s.name || "Nueva");
    return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
  }
  const cover = s => media(s.cover, s, s.name);

  /* ================= carrito ================= */
  const cartItems = () => Object.entries(S.cart).map(([id, q]) => ({ s: byId(id), q })).filter(x => x.s && x.q > 0);
  const cartTotal = () => cartItems().reduce((t, x) => t + x.q, 0);

  function setQty(id, q, from) {
    const s = byId(id);
    if (!s) return;
    const prev = S.cart[id] || 0;
    q = s.available ? Math.max(0, q) : 0;
    if (q === prev) return;
    const lim = +S.settings.limit || 40, before = cartTotal();
    if (q) S.cart[id] = q; else delete S.cart[id];
    save();
    if (before <= lim && cartTotal() > lim) toast(`👀 Ojo: te pasás del límite mensual de ${lim} g`);
    if (from && q > prev) {
      const r = from.getBoundingClientRect();
      FX.pop(r.left + r.width / 2, r.top, `+${q - prev} g`);
      FX.puff(r.left + r.width / 2, r.top + r.height / 2, 8);
      const cb = $("#cartBtn");
      cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump");
    }
    refreshCart(id);
  }

  function qtyCtl(s, big) {
    const q = S.cart[s.id] || 0;
    let inner;
    if (!s.available) inner = `<span class="out">Agotada</span>`;
    else if (!q) inner = `<button class="add" data-act="add" data-id="${s.id}" type="button">+ 1 g</button>`;
    else inner = `<div class="stepper"><button data-act="dec" data-id="${s.id}" type="button" aria-label="Quitar 1 g">−</button><b>${q} g</b><button data-act="add" data-id="${s.id}" type="button" aria-label="Sumar 1 g">+</button></div>`;
    return `<div class="qty${big ? " big" : ""}" data-qty="${s.id}">${inner}</div>`;
  }

  const QUICK = [5, 10, 25];
  function quickCtl(s, fake) {
    if (!s.available) return "";
    return `<div class="quick" role="group" aria-label="Sumar rápido">${QUICK.map(n => fake
      ? `<span>+${n}</span>`
      : `<button type="button" data-act="addN" data-id="${s.id}" data-n="${n}" aria-label="Sumar ${n} g">+${n}</button>`).join("")}</div>`;
  }

  /* Actualiza el control de cantidad sin re-crearlo si ya era un stepper,
     así la animación de entrada solo corre cuando aparece por primera vez. */
  function updateQtyEl(el) {
    const s = byId(el.dataset.qty);
    if (!s) return;
    const q = S.cart[s.id] || 0;
    const st = el.querySelector(".stepper");
    if (st && q > 0 && s.available) { st.querySelector("b").textContent = `${q} g`; return; }
    el.outerHTML = qtyCtl(s, el.classList.contains("big")).replace('class="stepper"', 'class="stepper fresh"');
  }

  function buildMessage() {
    const items = cartItems();
    const lines = [S.settings.greeting, ""];
    items.forEach(({ s, q }) => lines.push(`• ${q} g · ${s.name} (Tanda ${s.batch})`));
    lines.push("", `Total: ${cartTotal()} g`);
    if (S.member.name.trim()) lines.push(`Socio: ${S.member.name.trim()}`);
    if (S.member.note.trim()) lines.push(`Nota: ${S.member.note.trim()}`);
    return lines.join("\n");
  }

  function refreshCart(changedId) {
    const total = cartTotal();
    $("#cartCount").textContent = `${total} g`;
    $("#cartBtn").classList.toggle("has", total > 0);
    $$(changedId ? `[data-qty="${changedId}"]` : "[data-qty]").forEach(updateQtyEl);
    const bar = $("#orderbar");
    const items = cartItems();
    const show = total > 0 && !document.body.classList.contains("is-admin") && $("#drawer").hidden;
    bar.hidden = !show;
    if (show) bar.innerHTML = `<button type="button" data-act="openCart"><span class="ob-leaf">${FX.leafSVG()}</span><span><b>${total} g</b> en tu pedido · ${items.length} variedad${items.length > 1 ? "es" : ""}</span><span class="ob-go">Ver pedido →</span></button>`;
    if (!$("#drawer").hidden) renderDrawer();
  }

  function renderDrawer() {
    const d = $("#drawer");
    const items = cartItems();
    const total = cartTotal();
    const lim = +S.settings.limit || 40;
    const pct = Math.min(100, total / lim * 100);
    d.innerHTML = `
<div class="dr-head"><h2>Tu pedido</h2><button class="icon-btn" data-act="closeCart" type="button" aria-label="Cerrar">✕</button></div>
${items.length ? `
<ul class="dr-items">${items.map(({ s, q }) => `
  <li><div class="dr-pic">${cover(s)}</div>
  <div class="dr-name"><b>${esc(s.name)}</b><span>Tanda ${esc(s.batch)} · ${esc(s.type)} · THC ${thcTxt(s)}</span></div>
  ${qtyCtl(s)}</li>`).join("")}</ul>
<div class="limit ${total > lim ? "over" : ""}">
  <div class="limit-lab"><span>Límite mensual por socio</span><b>${total} / ${lim} g</b></div>
  <div class="limit-track"><i style="width:${pct}%"></i></div>
  ${total > lim ? `<p>Te pasaste del límite mensual. Bajá algunos gramos antes de enviarlo.</p>` : ""}
</div>
<label class="fld"><span>Tu nombre o nº de socio</span><input id="mName" value="${esc(S.member.name)}" placeholder="Ej: Juan · socio 27" autocomplete="name"></label>
<label class="fld"><span>Nota (opcional)</span><input id="mNote" value="${esc(S.member.note)}" placeholder="Ej: paso el jueves de tarde"></label>
<div class="msg-prev"><span>Así se va a ver el mensaje</span><pre id="msgPrev">${esc(buildMessage())}</pre></div>
<div class="dr-actions">
  <button class="btn primary big" data-act="copy" type="button">📋 Copiar pedido</button>
  <button class="btn wa" data-act="wa" type="button">Abrir WhatsApp</button>
  <button class="btn ghost sm" data-act="clear" type="button">Vaciar</button>
</div>
<p class="hint">Se copia como lista. Pegalo en el chat del club y listo, no se paga nada online.</p>
` : `<div class="empty"><div class="empty-leaf">${FX.leafSVG()}</div><p><b>Tu pedido está vacío.</b><br>Sumá gramos desde el catálogo.</p><button class="btn primary" data-act="closeCart" type="button">Ver variedades</button></div>`}`;
  }

  function openDrawer() {
    renderDrawer();
    $("#drawer").hidden = false; $("#backdrop").hidden = false;
    requestAnimationFrame(() => document.body.classList.add("drawer-open"));
    refreshCart();
  }
  function closeDrawer() {
    document.body.classList.remove("drawer-open");
    $("#drawer").hidden = true; $("#backdrop").hidden = true;
    refreshCart();
  }

  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (_) { /* nada */ }
      ta.remove(); return ok;
    }
  }

  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.innerHTML = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ================= catálogo ================= */
  const F = { q: "", type: "all", moment: new Set(), effects: new Set(), flavors: new Set(), thc: 0, stockOnly: false, sort: "new", more: false };

  const countTags = (key) => {
    const m = new Map();
    published().forEach(s => s[key].forEach(t => m.set(t, (m.get(t) || 0) + 1)));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]);
  };

  function filtered() {
    const q = F.q.trim().toLowerCase();
    let list = published().filter(s => {
      if (q && ![s.name, s.genetics, s.breeder, ...s.flavors, ...s.effects].join(" ").toLowerCase().includes(q)) return false;
      if (F.type !== "all" && s.type !== F.type) return false;
      if (F.moment.size && !s.moment.some(m => F.moment.has(m))) return false;
      if (F.effects.size && !s.effects.some(m => F.effects.has(m))) return false;
      if (F.flavors.size && !s.flavors.some(m => F.flavors.has(m))) return false;
      if (F.thc && (!s.thc || s.thc[1] < F.thc)) return false;
      if (F.stockOnly && !s.available) return false;
      return true;
    });
    const sorters = {
      new: (a, b) => b.updated.localeCompare(a.updated),
      thc: (a, b) => (b.thc?.[1] || 0) - (a.thc?.[1] || 0),
      az: (a, b) => a.name.localeCompare(b.name),
    };
    list.sort(sorters[F.sort]);
    list.sort((a, b) => b.available - a.available); // agotadas al final (sort estable: respeta el orden elegido)
    return list;
  }

  function card(s, i = 0, preview = false) {
    const out = !s.available;
    const thcW = s.thc ? Math.min(100, s.thc[1] / 35 * 100) : 0;
    return `<article class="card${out ? " is-out" : ""}${preview ? " is-preview" : ""}" style="--a:${s.colors[0]};--b:${s.colors[1]};--i:${i}">
<div class="card-pic">${cover(s)}
  <div class="badges"><span class="badge ${TYPE_CLS[s.type] || ""}">${esc(s.type)}</span>${isNew(s) && !out ? `<span class="badge new">Nueva</span>` : ""}</div>
  ${out ? `<span class="stamp">Agotada</span>` : ""}
</div>
<div class="card-body">
  <h3>${preview ? esc(s.name || "Nombre de la variedad") : `<a class="stretch" href="#/v/${s.id}">${esc(s.name)}</a>`}</h3>
  <p class="gen">${esc(s.genetics || "Genética sin especificar")}</p>
  <div class="thc-mini"><span>THC</span><i><u style="width:${thcW}%"></u></i><b>${thcTxt(s)}</b></div>
  <div class="tags">${s.flavors.slice(0, 3).map(f => `<span class="tag">${esc(f)}</span>`).join("")}</div>
  ${s.effects.length ? `<p class="eff">✦ ${s.effects.slice(0, 3).map(esc).join(" · ")}</p>` : ""}
  <div class="card-foot">${out ? `<span class="stock">Volvé con la próxima tanda</span>` : quickCtl(s, preview)}${preview ? `<div class="qty"><span class="add fake">+ 1 g</span></div>` : qtyCtl(s)}</div>
</div></article>`;
  }

  const chip = (act, val, on, label = val) => `<button type="button" class="chip" data-act="${act}" data-val="${esc(val)}" aria-pressed="${on}">${esc(label)}</button>`;

  function filtersHTML() {
    const flavors = countTags("flavors");
    const effects = countTags("effects");
    const shownFlav = F.more ? flavors : flavors.slice(0, 10);
    return `
<div class="f-head"><h2>Filtros</h2><button class="link" data-act="fClear" type="button">Limpiar</button><button class="icon-btn f-close" data-act="fToggle" type="button" aria-label="Cerrar filtros">✕</button></div>
<div class="f-group"><h4>Tipo</h4><div class="chips">${["all", "Índica", "Sativa", "Híbrida"].map(t => chip("fType", t, F.type === t, t === "all" ? "Todas" : t)).join("")}</div></div>
<div class="f-group"><h4>Momento ideal</h4><div class="chips">${["Día", "Tarde", "Noche"].map(t => chip("fMoment", t, F.moment.has(t), `${MOMENT_ICON[t]} ${t}`)).join("")}</div></div>
<div class="f-group"><h4>Efectos</h4><div class="chips">${effects.map(t => chip("fEff", t, F.effects.has(t))).join("")}</div></div>
<div class="f-group"><h4>Sabores y aroma</h4><div class="chips">${shownFlav.map(t => chip("fFlav", t, F.flavors.has(t))).join("")}${flavors.length > 10 ? `<button class="link" data-act="fMore" type="button">${F.more ? "ver menos" : `+${flavors.length - 10} más`}</button>` : ""}</div></div>
<div class="f-group"><h4>THC mínimo <b id="thcLab">${F.thc ? F.thc + " %+" : "cualquiera"}</b></h4><input type="range" id="thcRange" min="0" max="30" step="1" value="${F.thc}" aria-label="THC mínimo"></div>
<label class="switch"><input type="checkbox" id="stockOnly" ${F.stockOnly ? "checked" : ""}><span></span>Ocultar agotadas</label>`;
  }

  const activeFilters = () => (F.type !== "all") + F.moment.size + F.effects.size + F.flavors.size + (F.thc > 0) + F.stockOnly;

  function renderGrid() {
    const list = filtered();
    $("#grid").innerHTML = list.length ? list.map((s, i) => card(s, i)).join("") :
      `<div class="none"><div class="empty-leaf">${FX.leafSVG()}</div><p><b>Nada por acá con esos filtros.</b><br>Probá aflojar alguno.</p><button class="btn" data-act="fClear" type="button">Limpiar filtros</button></div>`;
    $("#count").textContent = `${list.length} variedad${list.length === 1 ? "" : "es"}`;
    const n = activeFilters();
    $("#fBtnN").textContent = n ? n : "";
  }

  function renderCatalog() {
    const pub = published();
    const avail = pub.filter(s => s.available);
    const curBatch = Math.max(0, ...pub.map(s => +s.batch || 0));
    const newest = pub.reduce((m, s) => s.updated > m ? s.updated : m, "");
    const names = avail.map(s => s.name);
    const marquee = [...names, ...names].map(n => `<span>${esc(n)}</span><i>${FX.leafSVG()}</i>`).join("");
    app.innerHTML = `
<section class="hero">
  <div class="hero-txt">
    <p class="kicker"><span class="dot-live"></span> Tanda ${curBatch} recién salida del frasco</p>
    <h1 class="mega" aria-label="${esc(S.settings.club)}">${esc(S.settings.club).split(" ").map((w, i) => `<span style="--d:${i}">${w}</span>`).join("")}</h1>
    <div class="stats">
      <div><b>${avail.length}</b><span>variedades</span></div>
      <div><b>#${curBatch}</b><span>tanda actual</span></div>
      <div><b>${agoTxt(newest)}</b><span>última tanda</span></div>
    </div>
  </div>
  <button class="hero-art" type="button" data-act="heroLeaf" aria-label="Tocá la chala">
    <span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span>
    <span class="hero-leaf">${FX.leafSVG()}</span>
    <span class="orbit">${pub.slice(0, 3).map((s, i) => `<span class="orb" style="--k:${i}">${bud(s.colors)}</span>`).join("")}</span>
    <span class="tap">tocá la chala</span>
  </button>
</section>
<div class="marquee-wrap" aria-hidden="true"><div class="marquee"><div class="marquee-track">${marquee}</div></div></div>
<section class="shop" id="shop">
  <aside class="filters" id="filters">${filtersHTML()}</aside>
  <div class="results">
    <div class="toolbar">
      <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        <input id="q" type="search" placeholder="Buscá por nombre, sabor, efecto…" value="${esc(F.q)}" aria-label="Buscar"></label>
      <button class="btn f-btn" data-act="fToggle" type="button">Filtros <b id="fBtnN"></b></button>
      <label class="sort"><span>Ordenar</span><select id="sort">
        <option value="new">Más nuevas</option><option value="thc">Más THC</option><option value="az">A–Z</option>
      </select></label>
    </div>
    <p class="count" id="count"></p>
    <div class="grid" id="grid"></div>
  </div>
</section>`;
    $("#sort").value = F.sort;
    renderGrid();
  }

  /* ================= detalle ================= */
  function renderDetail(id, admin) {
    const s = byId(id);
    if (!s || (!admin && s.status !== "published")) { location.hash = admin ? "#/admin" : "#/"; return; }
    const imgs = [s.cover || "svg:bud", ...s.blog.filter(b => b.t === "image" && b.src).map(b => b.src)];
    const g = s.grow || {};
    const veg = g.planted && g.flower ? daysBetween(g.planted, g.flower) : null;
    const flo = g.flower && g.harvest ? daysBetween(g.flower, g.harvest) : null;
    const facts = [
      ["🏠", "Ambiente", g.env], ["📐", "Espacio", g.room], ["💡", "Luz", g.light],
      ["🫧", "CO₂", g.co2 ? `Sí${g.co2ppm ? ` · ${g.co2ppm} ppm` : ""}` : "No"],
      ["🪴", "Sustrato", g.medium], ["🧪", "Nutrición", g.nutrients], ["✂️", "Técnica", g.training],
    ].filter(f => f[2]);
    const steps = [
      ["🌱", "Plantada", g.planted], ["🌸", "Pasó a flora", g.flower], ["✂️", "Cosecha", g.harvest],
      ["🫙", "Curado", g.cure ? `${g.cure} días` : null, true],
    ].filter(x => x[2]);
    const related = published().filter(o => o.id !== s.id && o.available)
      .map(o => ({ o, sc: o.effects.filter(e => s.effects.includes(e)).length + (o.type === s.type) }))
      .sort((a, b) => b.sc - a.sc).slice(0, 3).map(x => x.o);
    const tagRow = (title, arr, cls = "") => arr.length ? `<div class="d-tags"><h4>${title}</h4><div class="tags">${arr.map(t => `<span class="tag ${cls}">${esc(t)}</span>`).join("")}</div></div>` : "";

    app.innerHTML = `
<div class="detail" style="--a:${s.colors[0]};--b:${s.colors[1]}">
${admin ? `<div class="admin-strip"><span>👀 Vista previa como socio${s.status !== "published" ? " · <b>borrador, los socios no la ven</b>" : ""}</span><a class="btn sm primary" href="#/admin/editar/${s.id}">Editar</a><a class="btn sm ghost" href="#/admin">Volver al panel</a></div>` : ""}
<a class="back" href="${admin ? "#/admin" : "#/"}">← ${admin ? "Panel" : "Catálogo"}</a>
<section class="d-hero">
  <div class="gallery">
    <div class="g-main" id="gMain">${media(imgs[0], s, s.name)}</div>
    ${imgs.length > 1 ? `<div class="g-thumbs">${imgs.map((src, i) => `<button type="button" data-act="gal" data-i="${i}" aria-pressed="${i === 0}" aria-label="Imagen ${i + 1}">${media(src, s)}</button>`).join("")}</div>` : ""}
  </div>
  <div class="d-info">
    <div class="badges"><span class="badge ${TYPE_CLS[s.type] || ""}">${esc(s.type)}${s.ratio ? ` · ${esc(s.ratio)}` : ""}</span><span class="badge">Tanda ${esc(s.batch)}</span>${isNew(s) ? `<span class="badge new">Nueva</span>` : ""}</div>
    <h1 class="d-name">${esc(s.name)}</h1>
    <p class="d-gen">${esc(s.genetics || "Genética sin especificar")}${s.breeder ? ` · <span>${esc(s.breeder)}</span>` : ""}</p>
    <div class="meter">
      <div class="meter-lab"><span>THC aproximado</span><b>${thcTxt(s)}</b></div>
      <div class="meter-track">${s.thc ? `<i style="left:${s.thc[0] / 35 * 100}%;width:${Math.max(2, (s.thc[1] - s.thc[0]) / 35 * 100)}%"></i>` : ""}</div>
      <div class="meter-scale"><span>0</span><span>10</span><span>20</span><span>35 %</span></div>
      ${s.cbd ? `<p class="cbd">CBD ${esc(s.cbd)}</p>` : ""}
    </div>
    <div class="d-buy">
      <div><b class="d-stock">${s.available ? "Disponible" : "Agotada"}</b><span>${s.available ? "Sumá de a 1 g o usá los atajos" : "Esperá la próxima tanda"}</span></div>
      <div class="d-qty">${quickCtl(s, admin)}${admin ? `<div class="qty big"><span class="add fake">+ 1 g</span></div>` : qtyCtl(s, true)}</div>
    </div>
    ${tagRow("Sabores y aroma", s.flavors)}
    ${tagRow("Efectos", s.effects, "eff-tag")}
    ${tagRow("Terpenos", s.terpenes, "terp")}
    ${s.moment.length ? `<div class="d-tags"><h4>Momento ideal</h4><div class="moments">${["Día", "Tarde", "Noche"].map(m => `<span class="${s.moment.includes(m) ? "on" : ""}">${MOMENT_ICON[m]} ${m}</span>`).join("")}</div></div>` : ""}
  </div>
</section>

<section class="d-sec">
  <h2>Ficha de cultivo</h2>
  ${steps.length ? `<ol class="timeline">${steps.map(([ic, lab, v, raw]) => `<li><span class="tl-ic">${ic}</span><b>${lab}</b><span>${raw ? esc(v) : fmtDate(v)}</span></li>`).join("")}</ol>
  <p class="tl-sum">${[veg != null ? `${veg} días de vegetativo` : "", flo != null ? `${flo} días de floración` : "", g.cure ? `${g.cure} días de curado` : ""].filter(Boolean).join(" · ")}</p>` : ""}
  <div class="facts">${facts.map(([ic, k, v]) => `<div class="fact"><span class="f-ic">${ic}</span><span class="f-k">${k}</span><b>${esc(v)}</b></div>`).join("")}</div>
</section>

<section class="d-sec">
  <h2>Bitácora de la tanda</h2>
  ${s.blog.length ? `<div class="blog">${s.blog.map(b => blockView(b, s)).join("")}</div>` : `<div class="blog-empty">${FX.leafSVG()}<p>Todavía no escribieron nada sobre esta tanda. Preguntá en el grupo 😉</p></div>`}
</section>

${related.length ? `<section class="d-sec"><h2>Si te gusta esta, probá…</h2><div class="grid">${related.map((o, i) => card(o, i, admin)).join("")}</div></section>` : ""}
</div>`;
    $$(".g-thumbs button").forEach(b => b.dataset.src = imgs[+b.dataset.i]);
  }

  function ytId(u) {
    const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    return m ? m[1] : null;
  }
  function blockView(b, s) {
    if (b.t === "text") return `<div class="b-text">${md(b.md)}</div>`;
    if (b.t === "image") return `<figure class="b-media">${media(b.src || "svg:bud", s)}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
    if (b.t === "video") {
      const y = b.src && ytId(b.src);
      let inner;
      if (y) inner = `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${y}" title="${esc(b.caption || "Video")}" allowfullscreen loading="lazy"></iframe></div>`;
      else if (b.src) inner = `<div class="vid"><video src="${esc(b.src)}" controls playsinline></video></div>`;
      else inner = `<button type="button" class="vid vid-fake" data-act="fakeVideo">${media(b.poster || "svg:plant", s)}<span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></button>`;
      return `<figure class="b-media">${inner}${b.caption ? `<figcaption>🎬 ${esc(b.caption)}</figcaption>` : ""}</figure>`;
    }
    return "";
  }

  /* ================= admin: panel ================= */
  function renderAdmin() {
    const pub = published();
    const kpis = [
      ["Publicadas", pub.length, "🌿"],
      ["Disponibles", pub.filter(s => s.available).length, "✅"],
      ["Borradores", S.strains.filter(s => s.status === "draft").length, "📝"],
      ["Agotadas", pub.filter(s => !s.available).length, "🫙"],
    ];
    const list = [...S.strains].sort((a, b) => (b.batch - a.batch) || a.name.localeCompare(b.name));
    app.innerHTML = `
<div class="admin">
  <div class="admin-head">
    <div><p class="kicker">🔧 Panel del club</p><h1>Tandas</h1><p class="sub">Publicá una tanda nueva en un par de minutos. Lo que marques como publicada aparece al toque en el catálogo.</p></div>
    <a class="btn primary big" href="#/admin/nueva">+ Nueva tanda</a>
  </div>
  <div class="kpis">${kpis.map(([k, v, ic]) => `<div class="kpi"><span>${ic}</span><b>${v}</b><small>${k}</small></div>`).join("")}</div>
  <div class="a-list">
    <div class="a-row a-hrow"><span></span><span>Variedad</span><span>Estado</span><span>Disponibilidad</span><span></span></div>
    ${list.map(s => {
      const st = s.status !== "published" ? ["draft", "Borrador"] : ["pub", "Publicada"];
      return `<div class="a-row" data-id="${s.id}">
      <div class="a-thumb" style="--a:${s.colors[0]};--b:${s.colors[1]}">${cover(s)}</div>
      <div class="a-main"><b>${esc(s.name)}</b><span>Tanda ${esc(s.batch)} · ${esc(s.type)} · THC ${thcTxt(s)} · ${agoTxt(s.updated)}</span></div>
      <div class="a-status"><button type="button" class="pill st-${st[0]}" data-act="toggleStatus" data-id="${s.id}" title="${s.status === "published" ? "Pasar a borrador (ocultar)" : "Publicar"}">${st[1]}</button></div>
      <div class="a-avail"><button type="button" class="avail ${s.available ? "on" : ""}" data-act="toggleAvail" data-id="${s.id}" aria-pressed="${s.available}"><span class="avail-knob"></span>${s.available ? "Disponible" : "Agotada"}</button></div>
      <div class="a-actions">
        <a class="btn sm" href="#/admin/editar/${s.id}">Editar</a>
        <a class="btn sm ghost" href="#/admin/ver/${s.id}">Ver</a>
        <button class="btn sm ghost" type="button" data-act="dup" data-id="${s.id}" title="Arranca una tanda nueva con el mismo perfil">＋ Nueva tanda</button>
        <button class="icon-btn danger" type="button" data-act="del" data-id="${s.id}" aria-label="Borrar ${esc(s.name)}">🗑</button>
      </div>
    </div>`;
    }).join("")}
  </div>
  <section class="a-settings">
    <h2>Ajustes del club</h2>
    <div class="form-grid">
      <label class="fld"><span>Nombre del club</span><input data-set="club" value="${esc(S.settings.club)}"></label>
      <label class="fld"><span>WhatsApp del club (con código de país)</span><input data-set="whatsapp" value="${esc(S.settings.whatsapp)}" inputmode="tel"></label>
      <label class="fld"><span>Límite mensual por socio (g)</span><input data-set="limit" type="number" min="1" value="${esc(S.settings.limit)}"></label>
      <label class="fld"><span>Saludo del mensaje de pedido</span><input data-set="greeting" value="${esc(S.settings.greeting)}"></label>
    </div>
  </section>
  <p class="reset"><button class="link" type="button" data-act="reset">↺ Restablecer los datos de ejemplo</button></p>
</div>`;
  }

  /* ================= admin: editor ================= */
  const PRESETS = [["#d77fa1", "#5b3a6e"], ["#e0a526", "#8c5a12"], ["#c0264b", "#ff7b39"], ["#2ec4b6", "#ff6f91"], ["#9dff4f", "#2f6b2a"], ["#8e7cc3", "#3b3355"], ["#ff9f1c", "#f4d35e"], ["#556b2f", "#c9a227"]];
  const SUGGEST = {
    flavors: ["Cítrico", "Frutal", "Tropical", "Dulce", "Diesel", "Gas", "Terroso", "Pino", "Uva", "Frutilla", "Limón", "Mango", "Vainilla", "Especiado", "Menta", "Queso"],
    effects: ["Relajante", "Eufórica", "Creativa", "Energizante", "Feliz", "Social", "Concentración", "Sueño", "Apetito", "Cuerpo pesado"],
    terpenes: ["Mirceno", "Limoneno", "Cariofileno", "Pineno", "Linalool", "Humuleno", "Terpinoleno", "Ocimeno"],
  };
  let E = null;          // borrador que se está editando
  let pendingDraft = null;
  let copiedFrom = "";

  function blankDraft() {
    const last = [...S.strains].sort((a, b) => b.batch - a.batch)[0];
    const g = last?.grow || {};
    return {
      id: null, name: "", batch: maxBatch() + 1, status: "published", available: true, type: "Híbrida", ratio: "",
      genetics: "", breeder: "", thc: [18, 24], cbd: "", moment: [], colors: PRESETS[(Math.random() * PRESETS.length) | 0].slice(),
      flavors: [], effects: [], terpenes: [], cover: null, updated: today(),
      grow: { env: g.env || "Indoor", room: g.room || "", light: g.light || "", co2: !!g.co2, co2ppm: g.co2ppm || "", medium: g.medium || "", nutrients: g.nutrients || "", training: g.training || "", planted: "", flower: "", harvest: "", cure: 21 },
      blog: [{ t: "text", md: "" }],
    };
  }
  function draftFrom(src) {
    const d = clone(src);
    Object.assign(d, { id: null, batch: maxBatch() + 1, available: true, cover: null, blog: [{ t: "text", md: "" }], status: "published", updated: today() });
    Object.assign(d.grow, { planted: "", flower: "", harvest: "" });
    return d;
  }

  const getPath = (o, p) => p.split(".").reduce((a, k) => a?.[k], o);
  const setPath = (o, p, v) => { const ks = p.split("."); const last = ks.pop(); ks.reduce((a, k) => a[k] ??= {}, o)[last] = v; };

  const seg = (path, opts) => `<div class="seg" role="group">${opts.map(o => `<button type="button" data-act="seg" data-path="${path}" data-val="${esc(o)}" aria-pressed="${getPath(E, path) === o}">${esc(o)}</button>`).join("")}</div>`;
  const inp = (path, label, attrs = "", hint = "") => `<label class="fld"><span>${label}</span><input name="${path}" value="${esc(getPath(E, path) ?? "")}" ${attrs}>${hint ? `<small>${hint}</small>` : ""}</label>`;

  function chipsHTML(key) {
    const cur = E[key];
    const sug = SUGGEST[key].filter(x => !cur.includes(x)).slice(0, 8);
    return `<div class="chip-in" data-chips="${key}">
  <div class="chip-box">${cur.map((c, i) => `<span class="chip on">${esc(c)}<button type="button" data-act="chipDel" data-key="${key}" data-i="${i}" aria-label="Quitar ${esc(c)}">×</button></span>`).join("")}
  <input data-chipin="${key}" placeholder="Escribí y Enter…" aria-label="Agregar"></div>
  ${sug.length ? `<div class="chip-sug">${sug.map(x => `<button type="button" class="chip" data-act="chipAdd" data-key="${key}" data-val="${esc(x)}">+ ${esc(x)}</button>`).join("")}</div>` : ""}
</div>`;
  }

  function blocksHTML() {
    const label = { text: "✍️ Texto", image: "🖼️ Imagen", video: "🎬 Video" };
    return E.blog.map((b, i) => `<div class="blk" data-i="${i}">
  <div class="blk-head"><b>${label[b.t]}</b><span>
    <button type="button" class="icon-btn" data-act="bMove" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} aria-label="Subir">↑</button>
    <button type="button" class="icon-btn" data-act="bMove" data-i="${i}" data-d="1" ${i === E.blog.length - 1 ? "disabled" : ""} aria-label="Bajar">↓</button>
    <button type="button" class="icon-btn danger" data-act="bDel" data-i="${i}" aria-label="Borrar bloque">✕</button></span></div>
  ${b.t === "text" ? `<textarea data-block="${i}" data-field="md" rows="5" placeholder="Contá cómo salió la tanda. Usá ## para títulos y **negrita**.">${esc(b.md)}</textarea>` : ""}
  ${b.t === "image" ? `<div class="blk-img">${b.src ? `<div class="blk-prev">${media(b.src, E)}</div>` : ""}
     <label class="drop sm"><input type="file" accept="image/*" data-bimg="${i}"><span>${b.src ? "Cambiar foto" : "📷 Subir foto"}</span></label></div>
     <input data-block="${i}" data-field="caption" value="${esc(b.caption || "")}" placeholder="Epígrafe (opcional)">` : ""}
  ${b.t === "video" ? `<input data-block="${i}" data-field="src" value="${esc(b.src || "")}" placeholder="Link de YouTube (o Instagram/TikTok en la versión real)">
     <input data-block="${i}" data-field="caption" value="${esc(b.caption || "")}" placeholder="Descripción del video (opcional)">
     <small class="muted">En la versión real también se podrá subir el video directo desde el celular.</small>` : ""}
</div>`).join("") + `<div class="blk-add"><span>Agregar:</span>
  <button type="button" class="btn sm" data-act="bAdd" data-t="text">✍️ Texto</button>
  <button type="button" class="btn sm" data-act="bAdd" data-t="image">🖼️ Imagen</button>
  <button type="button" class="btn sm" data-act="bAdd" data-t="video">🎬 Video</button></div>`;
  }

  function renderEditor(id) {
    if (id) { const s = byId(id); if (!s) { location.hash = "#/admin"; return; } E = clone(s); }
    else { E = pendingDraft || blankDraft(); pendingDraft = null; }
    if (E.id || !E.name) copiedFrom = "";
    const isNewDraft = !E.id;
    const g = E.grow;
    app.innerHTML = `
<div class="editor">
  <a class="back" href="#/admin">← Panel</a>
  <div class="ed-head"><h1>${isNewDraft ? (E.name ? `Nueva tanda de ${esc(E.name)}` : "Nueva tanda") : `Editar ${esc(E.name)}`}</h1>
  <p class="sub">Solo lo de la sección 1 es obligatorio. Todo lo demás suma, pero se puede completar después.</p></div>
  <div class="ed-grid">
    <form class="ed-form" id="edForm" autocomplete="off" onsubmit="return false">
      <details class="ed-sec" open><summary><span class="n">1</span>Lo básico <em>obligatorio</em></summary><div class="ed-body">
        ${isNewDraft && S.strains.length ? `<label class="fld copy-from"><span>⚡ ¿Es otra tanda de una variedad que ya tenían? Copiá su perfil</span><select id="copyFrom"><option value="">— Variedad nueva —</option>${S.strains.map(s => `<option value="${s.id}" ${s.id === copiedFrom ? "selected" : ""}>${esc(s.name)} (Tanda ${esc(s.batch)})</option>`).join("")}</select></label>` : ""}
        <div class="form-grid">
          ${inp("name", "Nombre de la variedad *", 'required placeholder="Ej: Temptation"')}
          ${inp("batch", "Nº de tanda", 'type="number" min="1" data-type="num"')}
        </div>
        <div class="fld"><span>Tipo</span>${seg("type", ["Índica", "Híbrida", "Sativa"])}</div>
        <div class="fld"><span>Disponibilidad</span><div class="seg" role="group"><button type="button" data-act="edAvail" data-val="1" aria-pressed="${E.available}">✅ Disponible</button><button type="button" data-act="edAvail" data-val="0" aria-pressed="${!E.available}">🫙 Agotada</button></div></div>
        <div class="fld"><span>Estado</span>${seg("status", ["published", "draft"]).replace(">published<", ">🟢 Publicada<").replace(">draft<", ">📝 Borrador<")}</div>
      </div></details>

      <details class="ed-sec" open><summary><span class="n">2</span>Foto principal</summary><div class="ed-body">
        <div class="cover-row">
          <div class="cover-prev" style="--a:${E.colors[0]};--b:${E.colors[1]}">${cover(E)}</div>
          <div class="cover-ctl">
            <label class="drop"><input type="file" accept="image/*" id="coverIn"><span>📷 <b>Subir foto</b><br><small>o arrastrala acá · desde el celu abre la cámara</small></span></label>
            ${E.cover ? `<button type="button" class="link" data-act="coverDel">Quitar foto y usar dibujo</button>` : ""}
            <div class="fld"><span>Sin foto, mostramos un cogollo dibujado con estos colores:</span>
              <div class="presets">${PRESETS.map((p, i) => `<button type="button" data-act="preset" data-i="${i}" style="--a:${p[0]};--b:${p[1]}" aria-label="Colores ${i + 1}" aria-pressed="${p[0] === E.colors[0] && p[1] === E.colors[1]}"></button>`).join("")}
              <label class="cpick"><input type="color" name="colors.0" value="${E.colors[0]}"><input type="color" name="colors.1" value="${E.colors[1]}"></label></div></div>
          </div>
        </div>
      </div></details>

      <details class="ed-sec" open><summary><span class="n">3</span>Perfil: efectos, sabores y THC</summary><div class="ed-body">
        <div class="form-grid">
          ${inp("genetics", "Genética / cruce", 'placeholder="Ej: Ice Cream Cake × Jealousy"')}
          ${inp("breeder", "Banco / breeder", 'placeholder="Opcional"')}
          ${inp("ratio", "Proporción", 'placeholder="Ej: 60/40 o Índica dom."')}
        </div>
        <div class="form-grid">
          <div class="fld"><span>THC aproximado (%)</span><div class="thc-in">
            <input type="number" min="0" max="40" name="thc.0" data-type="num" value="${E.thc ? E.thc[0] : ""}" ${E.thc ? "" : "disabled"} aria-label="THC mínimo"><span>a</span>
            <input type="number" min="0" max="40" name="thc.1" data-type="num" value="${E.thc ? E.thc[1] : ""}" ${E.thc ? "" : "disabled"} aria-label="THC máximo">
            <label class="mini-check"><input type="checkbox" id="thcUnknown" ${E.thc ? "" : "checked"}> No sabemos</label></div></div>
          ${inp("cbd", "CBD", 'placeholder="Opcional"')}
        </div>
        <div class="fld"><span>Momento ideal</span><div class="chips">${["Día", "Tarde", "Noche"].map(m => `<button type="button" class="chip" data-act="edMoment" data-val="${m}" aria-pressed="${E.moment.includes(m)}">${MOMENT_ICON[m]} ${m}</button>`).join("")}</div></div>
        <div class="fld"><span>Sabores y aroma</span>${chipsHTML("flavors")}</div>
        <div class="fld"><span>Efectos</span>${chipsHTML("effects")}</div>
        <div class="fld"><span>Terpenos</span>${chipsHTML("terpenes")}</div>
      </div></details>

      <details class="ed-sec"><summary><span class="n">4</span>Ficha de cultivo</summary><div class="ed-body">
        <div class="form-grid">
          ${inp("grow.planted", "🌱 Fecha de plantado", 'type="date"')}
          ${inp("grow.flower", "🌸 Pase a floración", 'type="date"')}
          ${inp("grow.harvest", "✂️ Cosecha", 'type="date"')}
          ${inp("grow.cure", "🫙 Días de curado", 'type="number" min="0" data-type="num"')}
        </div>
        <div class="fld"><span>Ambiente</span>${seg("grow.env", ["Indoor", "Invernadero", "Outdoor"])}</div>
        <div class="form-grid">
          ${inp("grow.room", "Habitación / espacio", 'placeholder="Ej: Carpa 1,2 × 1,2 m"')}
          ${inp("grow.light", "Iluminación", 'placeholder="Ej: LED 480 W"')}
          ${inp("grow.medium", "Sustrato", 'placeholder="Ej: Coco, tierra viva…"')}
          ${inp("grow.nutrients", "Nutrición", 'placeholder="Ej: Orgánico"')}
          ${inp("grow.training", "Técnica", 'placeholder="Ej: SCROG, LST…"')}
        </div>
        <div class="co2-row"><label class="switch"><input type="checkbox" name="grow.co2" data-type="bool" ${g.co2 ? "checked" : ""}><span></span>Usamos CO₂</label>
          ${inp("grow.co2ppm", "ppm", `type="number" min="0" data-type="num" placeholder="1200" ${g.co2 ? "" : "disabled"}`)}</div>
      </div></details>

      <details class="ed-sec" open><summary><span class="n">5</span>Bitácora <em>el blog de la tanda</em></summary><div class="ed-body">
        <p class="muted">Contá lo que quieras: cómo fue el cultivo, fotos de la cosecha, un video de la sala, qué opinan… Se arma por bloques, como en Instagram.</p>
        <div id="edBlocks">${blocksHTML()}</div>
      </div></details>
    </form>

    <aside class="ed-side">
      <div class="ed-sticky">
        <p class="kicker">Así se ve en el catálogo</p>
        <div id="edPrev">${card(E, 0, true)}</div>
        <div class="ed-actions">
          <button type="button" class="btn primary big" data-act="save" data-status="published">🚀 ${E.id && E.status === "published" ? "Guardar cambios" : "Publicar tanda"}</button>
          <button type="button" class="btn ghost" data-act="save" data-status="draft">Guardar como borrador</button>
        </div>
      </div>
    </aside>
  </div>
</div>`;
  }

  function updatePreview() {
    const p = $("#edPrev"); if (p) p.innerHTML = card(E, 0, true);
    const c = $(".cover-prev"); if (c) { c.style.setProperty("--a", E.colors[0]); c.style.setProperty("--b", E.colors[1]); c.innerHTML = cover(E); }
  }
  const rerenderChips = key => { const el = $(`[data-chips="${key}"]`); if (el) { el.outerHTML = chipsHTML(key); $(`[data-chipin="${key}"]`)?.focus(); } updatePreview(); };
  const rerenderBlocks = () => { $("#edBlocks").innerHTML = blocksHTML(); };

  function downscale(file, max = 1100) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onerror = rej;
      r.onload = () => {
        const img = new Image();
        img.onerror = rej;
        img.onload = () => {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", .8));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  function slug(n) {
    const base = n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tanda";
    let id = base, k = 2;
    while (byId(id)) id = `${base}-${k++}`;
    return id;
  }

  function saveDraft(status, btn) {
    E.name = E.name.trim();
    if (!E.name) { toast("Ponele nombre a la variedad 🙏"); $('[name="name"]')?.focus(); return; }
    if (E.thc && (isNaN(E.thc[0]) || isNaN(E.thc[1]))) E.thc = null;
    if (E.thc && E.thc[0] > E.thc[1]) E.thc.reverse();
    E.blog = E.blog.filter(b => b.t === "text" ? b.md.trim() : b.t === "image" ? b.src : true);
    E.status = status;
    E.updated = today();
    const isNewDraft = !E.id;
    if (isNewDraft) { E.id = slug(`${E.name} t${E.batch}`); S.strains.push(E); }
    else S.strains[S.strains.findIndex(s => s.id === E.id)] = E;
    if (!save()) return;
    if (status === "published") {
      const r = btn.getBoundingClientRect();
      FX.leafBurst(r.left + r.width / 2, r.top);
      toast(`🚀 <b>${esc(E.name)}</b> ya está en el catálogo`);
    } else toast(`📝 Guardada como borrador`);
    location.hash = "#/admin";
  }

  /* ================= acciones (delegadas) ================= */
  const A = {
    add: el => setQty(el.dataset.id, (S.cart[el.dataset.id] || 0) + 1, el),
    dec: el => setQty(el.dataset.id, (S.cart[el.dataset.id] || 0) - 1),
    addN: el => setQty(el.dataset.id, (S.cart[el.dataset.id] || 0) + +el.dataset.n, el),
    openCart: () => openDrawer(),
    closeCart: () => closeDrawer(),
    clear: () => { S.cart = {}; save(); refreshCart(); },
    async copy(el) {
      if (cartTotal() > (+S.settings.limit || 40)) { toast("Te pasaste del límite mensual 👀"); return; }
      const ok = await copyText(buildMessage());
      if (ok) {
        const r = el.getBoundingClientRect();
        FX.leafBurst(r.left + r.width / 2, r.top + r.height / 2, 34);
        toast("✅ <b>¡Pedido copiado!</b> Pegalo en el chat del club 💚");
        el.textContent = "✅ ¡Copiado!";
        setTimeout(() => { if (el.isConnected) el.textContent = "📋 Copiar pedido"; }, 2000);
      } else toast("No se pudo copiar. Seleccioná el texto del mensaje a mano.");
    },
    wa: () => { window.open(`https://wa.me/${String(S.settings.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(buildMessage())}`, "_blank", "noopener"); },
    heroLeaf(el) {
      const r = el.getBoundingClientRect();
      FX.leafBurst(r.left + r.width / 2, r.top + r.height / 2, 40);
      el.classList.remove("spin"); void el.offsetWidth; el.classList.add("spin");
    },
    fakeVideo: () => toast("🎬 Acá se reproduce el video que suban (mockup)"),
    gal(el) {
      const s = byId(location.hash.split("/").pop());
      $("#gMain").innerHTML = media(el.dataset.src, s, s.name);
      $$(".g-thumbs button").forEach(b => b.setAttribute("aria-pressed", b === el));
    },
    // filtros
    fType: el => { F.type = el.dataset.val; $$('[data-act="fType"]').forEach(b => b.setAttribute("aria-pressed", b === el)); renderGrid(); },
    fMoment: el => toggleSet(F.moment, el),
    fEff: el => toggleSet(F.effects, el),
    fFlav: el => toggleSet(F.flavors, el),
    fMore: () => { F.more = !F.more; $("#filters").innerHTML = filtersHTML(); },
    fClear: () => { Object.assign(F, { type: "all", thc: 0, stockOnly: false, q: "" }); F.moment.clear(); F.effects.clear(); F.flavors.clear(); $("#filters").innerHTML = filtersHTML(); $("#q").value = ""; renderGrid(); },
    fToggle: () => document.body.classList.toggle("filters-open"),
    // admin
    toggleStatus(el) {
      const s = byId(el.dataset.id);
      s.status = s.status === "published" ? "draft" : "published";
      save(); renderAdmin();
      toast(s.status === "published" ? `🟢 ${esc(s.name)} publicada` : `📝 ${esc(s.name)} oculta (borrador)`);
    },
    toggleAvail(el) {
      const s = byId(el.dataset.id);
      s.available = !s.available;
      save(); renderAdmin();
      toast(s.available ? `✅ ${esc(s.name)} disponible` : `🫙 ${esc(s.name)} marcada como agotada`);
    },
    edAvail(el) {
      E.available = el.dataset.val === "1";
      $$('[data-act="edAvail"]').forEach(b => b.setAttribute("aria-pressed", b === el));
      updatePreview();
    },
    dup(el) { copiedFrom = el.dataset.id; pendingDraft = draftFrom(byId(el.dataset.id)); location.hash = "#/admin/nueva"; },
    del(el) {
      const s = byId(el.dataset.id);
      if (!confirm(`¿Borrar ${s.name} (Tanda ${s.batch})? No se puede deshacer.`)) return;
      S.strains = S.strains.filter(x => x !== s); delete S.cart[s.id];
      save(); renderAdmin(); refreshCart();
    },
    reset() {
      if (!confirm("¿Volver a los datos de ejemplo? Se pierden los cambios hechos en este navegador.")) return;
      try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
      load(); applySettings(); route(); toast("↺ Datos de ejemplo restablecidos");
    },
    // editor
    seg(el) {
      setPath(E, el.dataset.path, el.dataset.val);
      $$(`[data-act="seg"][data-path="${el.dataset.path}"]`).forEach(b => b.setAttribute("aria-pressed", b === el));
      updatePreview();
    },
    edMoment(el) {
      const m = el.dataset.val, on = E.moment.includes(m);
      E.moment = on ? E.moment.filter(x => x !== m) : [...E.moment, m];
      el.setAttribute("aria-pressed", !on);
    },
    chipAdd: el => { const k = el.dataset.key; if (!E[k].includes(el.dataset.val)) E[k].push(el.dataset.val); rerenderChips(k); },
    chipDel: el => { const k = el.dataset.key; E[k].splice(+el.dataset.i, 1); rerenderChips(k); },
    preset(el) { E.colors = PRESETS[+el.dataset.i].slice(); $$('[data-act="preset"]').forEach(b => b.setAttribute("aria-pressed", b === el)); $('[name="colors.0"]').value = E.colors[0]; $('[name="colors.1"]').value = E.colors[1]; updatePreview(); },
    coverDel: () => { E.cover = null; updatePreview(); },
    bAdd: el => { E.blog.push(el.dataset.t === "text" ? { t: "text", md: "" } : { t: el.dataset.t, src: "", caption: "" }); rerenderBlocks(); },
    bDel: el => { E.blog.splice(+el.dataset.i, 1); rerenderBlocks(); },
    bMove(el) { const i = +el.dataset.i, j = i + +el.dataset.d; [E.blog[i], E.blog[j]] = [E.blog[j], E.blog[i]]; rerenderBlocks(); },
    save: el => saveDraft(el.dataset.status, el),
  };
  function toggleSet(set, el) {
    const v = el.dataset.val;
    set.has(v) ? set.delete(v) : set.add(v);
    el.setAttribute("aria-pressed", set.has(v));
    renderGrid();
  }

  document.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const fn = A[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });

  /* Mantener apretado + / −: arranca de a 1 g y va acelerando.
     Un toque corto sigue funcionando como click normal. */
  const HOLD = { delay: 500, start: 450, accel: .88, min: 55 };
  let hold = null, swallowClick = false;
  // el control se re-crea al cambiar (p. ej. "+ 1 g" pasa a stepper, o el drawer se redibuja):
  // lo volvemos a buscar por variedad y posición
  const holdBtn = () => $$(`[data-qty="${hold.id}"]`)[hold.idx]?.querySelector(`[data-act="${hold.act}"]`);
  function holdStep() {
    const btn = holdBtn();
    if (!btn) return stopHold();
    const now = performance.now(), fx = hold.act === "add" && now - hold.fx > 240; // efectos de a ratos, no en cada gramo
    if (fx) hold.fx = now;
    hold.steps++;
    setQty(hold.id, (S.cart[hold.id] || 0) + (hold.act === "add" ? 1 : -1), fx ? btn : null);
    const nb = holdBtn();
    if (!nb || !S.cart[hold.id]) return stopHold();
    nb.classList.add("held");
    hold.wait = Math.max(HOLD.min, hold.wait * HOLD.accel);
    hold.t = setTimeout(holdStep, hold.wait);
  }
  function stopHold() {
    if (!hold) return;
    clearTimeout(hold.t);
    $$(".held").forEach(b => b.classList.remove("held"));
    // el click que llega al soltar (aunque sea sobre otro botón) no tiene que contar
    if (hold.steps) swallowClick = true;
    hold = null;
  }
  const release = () => { stopHold(); if (swallowClick) setTimeout(() => swallowClick = false, 400); };
  document.addEventListener("pointerdown", e => {
    const el = e.target.closest('.qty [data-act="add"], .qty [data-act="dec"]');
    if (!el || e.button > 0) return;
    stopHold(); swallowClick = false;
    const idx = $$(`[data-qty="${el.dataset.id}"]`).indexOf(el.closest(".qty"));
    hold = { id: el.dataset.id, act: el.dataset.act, idx, x: e.clientX, y: e.clientY, steps: 0, fx: 0, wait: HOLD.start };
    hold.t = setTimeout(holdStep, HOLD.delay);
  });
  // si el dedo se desliza (scroll), no es un "mantener apretado"
  document.addEventListener("pointermove", e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 14) stopHold(); }, { passive: true });
  ["pointerup", "pointercancel", "blur"].forEach(t => addEventListener(t, release));
  document.addEventListener("visibilitychange", release);
  document.addEventListener("click", e => {
    if (swallowClick) { swallowClick = false; e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest(".qty")) e.preventDefault(); });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "q") { F.q = t.value; renderGrid(); return; }
    if (t.id === "thcRange") { F.thc = +t.value; $("#thcLab").textContent = F.thc ? F.thc + " %+" : "cualquiera"; renderGrid(); return; }
    if (t.id === "mName" || t.id === "mNote") { S.member[t.id === "mName" ? "name" : "note"] = t.value; save(); $("#msgPrev").textContent = buildMessage(); return; }
    if (t.dataset.set) {
      S.settings[t.dataset.set] = t.dataset.set === "limit" ? Math.max(1, +t.value || 40) : t.value;
      save(); applySettings(); return;
    }
    if (!E || !t.closest("#edForm")) return;
    if (t.name) {
      let v = t.type === "checkbox" ? t.checked : t.value;
      if (t.dataset.type === "num") v = t.value === "" ? "" : +t.value;
      setPath(E, t.name, v);
      if (t.name === "grow.co2") $('[name="grow.co2ppm"]').disabled = !t.checked;
      if (t.name.startsWith("colors")) $$('[data-act="preset"]').forEach(b => b.setAttribute("aria-pressed", "false"));
      updatePreview();
    } else if (t.dataset.block != null) {
      E.blog[+t.dataset.block][t.dataset.field] = t.value;
    }
  });

  document.addEventListener("change", async e => {
    const t = e.target;
    if (t.id === "sort") { F.sort = t.value; renderGrid(); return; }
    if (t.id === "stockOnly") { F.stockOnly = t.checked; renderGrid(); return; }
    if (t.id === "role") { location.hash = t.value === "admin" ? "#/admin" : "#/"; return; }
    if (t.id === "copyFrom") {
      if (!t.value) return;
      copiedFrom = t.value;
      pendingDraft = draftFrom(byId(t.value));
      renderEditor(null);
      toast("⚡ Perfil copiado. Solo cargá las fechas y lo nuevo de esta tanda.");
      return;
    }
    if (t.id === "thcUnknown") {
      E.thc = t.checked ? null : [18, 24];
      $$('[name^="thc."]').forEach((x, i) => { x.disabled = t.checked; x.value = E.thc ? E.thc[i] : ""; });
      updatePreview(); return;
    }
    if ((t.id === "coverIn" || t.dataset.bimg) && t.files?.[0]) {
      try {
        const url = await downscale(t.files[0]);
        if (t.id === "coverIn") { E.cover = url; renderEditorKeepScroll(); }
        else { E.blog[+t.dataset.bimg].src = url; rerenderBlocks(); }
      } catch (err) { toast("No se pudo leer esa imagen"); }
    }
  });

  function renderEditorKeepScroll() {
    const y = scrollY; pendingDraft = E; renderEditor(null); scrollTo(0, y);
  }

  document.addEventListener("keydown", e => {
    const t = e.target;
    if (t.dataset?.chipin && (e.key === "Enter" || e.key === ",")) {
      e.preventDefault();
      const v = t.value.trim().replace(/,$/, "");
      const k = t.dataset.chipin;
      if (v && !E[k].some(x => x.toLowerCase() === v.toLowerCase())) E[k].push(v[0].toUpperCase() + v.slice(1));
      rerenderChips(k);
    }
    if (e.key === "Escape") { if (!$("#drawer").hidden) closeDrawer(); document.body.classList.remove("filters-open"); }
  });

  // arrastrar una foto sobre el recuadro de portada
  document.addEventListener("dragover", e => { if (e.target.closest?.(".drop")) { e.preventDefault(); e.target.closest(".drop").classList.add("over"); } });
  document.addEventListener("dragleave", e => e.target.closest?.(".drop")?.classList.remove("over"));
  document.addEventListener("drop", async e => {
    const d = e.target.closest?.(".drop"); if (!d) return;
    e.preventDefault(); d.classList.remove("over");
    const f = e.dataTransfer.files?.[0]; if (!f || !f.type.startsWith("image/")) return;
    const input = d.querySelector("input[type=file]");
    const url = await downscale(f);
    if (input.id === "coverIn") { E.cover = url; renderEditorKeepScroll(); }
    else { E.blog[+input.dataset.bimg].src = url; rerenderBlocks(); }
  });

  // inclinación 3D de las tarjetas siguiendo el mouse
  if (!FX.reduce && matchMedia("(hover: hover)").matches) {
    app.addEventListener("pointermove", e => {
      const c = e.target.closest(".card"); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - .5) * -8}deg`);
      c.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
      c.style.setProperty("--mx", `${(e.clientX - r.left) / r.width * 100}%`);
      c.style.setProperty("--my", `${(e.clientY - r.top) / r.height * 100}%`);
    });
    app.addEventListener("pointerout", e => {
      const c = e.target.closest(".card"); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
    });
  }

  /* ================= router ================= */
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    const admin = parts[0] === "admin";
    document.body.classList.toggle("is-admin", admin);
    document.body.classList.remove("filters-open");
    $("#role").value = admin ? "admin" : "socio";
    $("#brand").href = admin ? "#/admin" : "#/";
    if (!$("#drawer").hidden) closeDrawer();
    E = admin && (parts[1] === "nueva" || parts[1] === "editar") ? E : null;
    if (!admin) {
      if (parts[0] === "v" && parts[1]) renderDetail(parts[1], false); else renderCatalog();
    } else if (parts[1] === "nueva") renderEditor(null);
    else if (parts[1] === "editar") renderEditor(parts[2]);
    else if (parts[1] === "ver") renderDetail(parts[2], true);
    else renderAdmin();
    scrollTo(0, 0);
    refreshCart();
  }

  function applySettings() {
    $("#brandName").textContent = S.settings.club;
    document.title = `${S.settings.club} · Club cannábico`;
  }
  function setVolado(on) {
    S.volado = on; save();
    document.body.classList.toggle("volado", on);
    $("#vibe").setAttribute("aria-pressed", on);
    FX.setLevel(on ? 4.2 : 1);
  }

  /* ================= arranque ================= */
  load();
  FX.init();
  $("#brandLeaf").innerHTML = FX.leafSVG();
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#backdrop").addEventListener("click", closeDrawer);
  $("#vibe").addEventListener("click", () => {
    setVolado(!S.volado);
    toast(S.volado ? "🌀 <b>Modo volado</b> activado. Respirá hondo." : "😌 Volviste a modo tranqui");
    if (S.volado) { const r = $("#vibe").getBoundingClientRect(); FX.leafBurst(r.left + r.width / 2, r.bottom, 20); }
  });
  applySettings();
  setVolado(!!S.volado);
  addEventListener("hashchange", route);
  route();
})();
