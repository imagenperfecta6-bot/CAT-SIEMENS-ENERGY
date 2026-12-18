/* ==========================================================================
   ASISTENTE IP7 — chatbot de productos (sin IA, todo en el navegador)
   Busca en: catálogo del sitio (PRODUCTS), lanzamientos (LAUNCH_ITEMS),
   productos adicionales trabajados (WORKED_ITEMS) y los 4 portafolios
   (PORTFOLIO_ROWS, generado por actualizar-chatbot.ps1).
   La lógica de búsqueda está en chatbot-buscador.js.
   ========================================================================== */
(() => {
  const B = window.IP7Buscador;
  const PORTFOLIOS = {
    1: { name: "Portafolio 1", site: "ip7.cataprom.com" },
    2: { name: "Portafolio 2", site: "ip7-alternativa.muy.promo" },
    3: { name: "Portafolio 3", site: "ip7.marpicopromocionales.com" },
    4: { name: "Portafolio 4", site: "promocionalesenlinea.com" },
  };
  const PAGE = 10;
  const WA = "https://wa.me/573001715355?text=" + encodeURIComponent("Hola, vengo del asistente del catálogo de Omterra y quiero cotizar productos.");

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = B.norm;

  // ---------- índice ----------
  let INDEX = null;
  const buildIndex = () => {
    const items = [];
    (typeof PRODUCTS !== "undefined" ? PRODUCTS : []).forEach((p) => items.push({ src: "site", srcName: "Catálogo Omterra", id: p.id, ref: p.code, name: p.name, cat: p.category,
      img: (p.images && p.images[0]) || "", extra: `${p.description || ""} ${(p.features || []).join(" ")}` }));
    (window.LAUNCH_ITEMS || []).forEach((p) => items.push({ src: "new", srcName: "Lanzamiento", id: p.id, ref: p.code, name: p.name, cat: p.category,
      img: p.images[0] || "", extra: (p.description || "").replace(/\b(Marca|Marcación|Área de marca)[^:\n]{0,20}:[\s\S]*$/i, ""), colors: (p.colors || []).map((c) => c[0]), item: p }));
    (typeof WORKED_ITEMS !== "undefined" ? WORKED_ITEMS : []).forEach((w) => items.push({ src: "work", srcName: "Producto trabajado", id: w.id, ref: w.code, name: w.name,
      img: w.images[0], extra: "" }));
    (typeof PORTFOLIO_ROWS !== "undefined" ? PORTFOLIO_ROWS : []).forEach((r) => items.push({ src: "p" + r[0], port: r[0], srcName: PORTFOLIOS[r[0]].name, ref: r[1], name: r[2], img: r[3], link: r[4], extra: "",
      colors: (r[5] || "").split("|"), tags: (r[6] || "").split("|").filter(Boolean) }));
    // misma clave que usa fotos-index.js (búsqueda por foto)
    items.forEach((it) => { it.key = it.port ? `p:${it.port}:${it.ref}` : `${{ site: "s", new: "l", work: "w" }[it.src]}:${it.id}`; });
    B.build(items);
    INDEX = items;
  };

  // ---------- interfaz ----------
  const css = `
  .ipbot-fab{position:fixed;left:20px;bottom:20px;z-index:460;width:60px;height:60px;border-radius:50%;border:0;cursor:pointer;background:#612783;color:#fff;display:grid;place-items:center;box-shadow:0 12px 28px rgba(69,26,95,.35);transition:transform .2s}
  .ipbot-fab:hover{transform:scale(1.06)}
  .ipbot-fab svg{width:30px;height:30px}
  .ipbot-fab .dot{position:absolute;top:4px;right:4px;width:14px;height:14px;border-radius:50%;background:#f5c518;border:2px solid #612783}
  .ipbot-hint{position:fixed;left:90px;bottom:30px;z-index:460;background:#fff;color:var(--ink,#0d1530);font:600 14px/1.3 var(--font,system-ui);padding:10px 14px;border-radius:14px 14px 14px 4px;box-shadow:0 10px 30px rgba(69,26,95,.18);max-width:220px;cursor:pointer;animation:ipbotIn .35s ease}
  .ipbot-hint button{border:0;background:none;color:#8a93ad;font-size:16px;margin-left:6px;cursor:pointer;padding:0}
  .ipbot{position:fixed;left:20px;bottom:92px;z-index:560;width:390px;max-width:calc(100vw - 32px);height:min(620px,calc(100vh - 120px));background:#fff;border-radius:22px;box-shadow:0 24px 60px rgba(69,26,95,.28);display:flex;flex-direction:column;overflow:hidden;font-family:var(--font,system-ui);color:var(--ink,#0d1530);animation:ipbotIn .25s ease}
  .ipbot[hidden],.ipbot-hint[hidden]{display:none}
  @keyframes ipbotIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  .ipbot__head{display:flex;align-items:center;gap:12px;padding:14px 16px;background:#612783;color:#fff}
  .ipbot__av{width:40px;height:40px;border-radius:50%;background:#f5c518;color:#612783;display:grid;place-items:center;flex:none}
  .ipbot__av svg{width:22px;height:22px}
  .ipbot__head b{display:block;font:700 16px/1.2 var(--display,var(--font,system-ui))}
  .ipbot__head small{display:block;font-size:12px;opacity:.8}
  .ipbot__head small i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#35d07f;margin-right:5px;vertical-align:0}
  .ipbot__x{margin-left:auto;border:0;background:rgba(255,255,255,.12);color:#fff;width:34px;height:34px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}
  .ipbot__body{flex:1;overflow-y:auto;overflow-anchor:none;padding:16px 14px;background:#f8f6fc;display:flex;flex-direction:column;gap:10px}
  .ipbot__msg{max-width:86%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.45;white-space:pre-line;word-wrap:break-word}
  .ipbot__msg.bot{background:#fff;border:1px solid #e3e7f0;border-bottom-left-radius:5px;align-self:flex-start}
  .ipbot__msg.me{background:#612783;color:#fff;border-bottom-right-radius:5px;align-self:flex-end}
  .ipbot__msg a{color:#612783;font-weight:600}
  .ipbot__time{font-size:11px;color:#8a93ad;margin-top:-6px}
  .ipbot__time.me{align-self:flex-end}
  .ipbot__cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-self:stretch}
  .ipbot__card{background:#fff;border:1px solid #e3e7f0;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
  .ipbot__card .ph{aspect-ratio:1;background:#fff;display:grid;place-items:center;overflow:hidden;border-bottom:1px solid #eef1f7}
  .ipbot__card .ph img{width:100%;height:100%;object-fit:contain}
  .ipbot__card .ph.noimg::after{content:"Sin foto";font-size:12px;color:#8a93ad}
  .ipbot__card .tx{padding:8px 9px 9px;display:flex;flex-direction:column;gap:3px;flex:1}
  .ipbot__card .src{font-size:10.5px;font-weight:700;letter-spacing:.02em;color:#612783;text-transform:uppercase}
  .ipbot__card .src.site{color:#0a7a3e}
  .ipbot__card .nm{font-size:13px;font-weight:600;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .ipbot__card .rf{font-size:11.5px;color:#5b6480}
  .ipbot__card .go{margin-top:auto;padding-top:5px;font-size:12.5px;font-weight:700;color:#612783;background:none;border:0;text-align:left;cursor:pointer;padding-left:0;text-decoration:none}
  .ipbot__card .go:hover{text-decoration:underline}
  .ipbot__chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}
  .ipbot__chips button{border:1px solid #c9d3ea;background:#fff;color:#612783;border-radius:999px;padding:6px 12px;font:600 13px var(--font,system-ui);cursor:pointer}
  .ipbot__chips button:hover{background:#f5c518;border-color:#f5c518}
  .ipbot__typing{align-self:flex-start;background:#fff;border:1px solid #e3e7f0;border-radius:16px;padding:12px 14px;display:flex;gap:4px}
  .ipbot__typing span{width:7px;height:7px;border-radius:50%;background:#9aa6c2;animation:ipbotDot 1s infinite}
  .ipbot__typing span:nth-child(2){animation-delay:.15s}.ipbot__typing span:nth-child(3){animation-delay:.3s}
  @keyframes ipbotDot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
  .ipbot__form{display:flex;gap:8px;padding:12px;border-top:1px solid #e3e7f0;background:#fff}
  .ipbot__form input{flex:1;min-width:0;border:1px solid #d5dbe8;border-radius:14px;padding:12px 14px;font:15px var(--font,system-ui);color:inherit;background:#fff;outline:none}
  .ipbot__form input:focus{border-color:#612783;box-shadow:0 0 0 3px rgba(97,39,131,.12)}
  .ipbot__form button{width:46px;height:46px;flex:none;border-radius:50%;border:0;background:#f5c518;color:#612783;display:grid;place-items:center;cursor:pointer}
  .ipbot__form button svg{width:20px;height:20px}
  .ipbot__form .ipbot__cam{background:#eef2fb;color:#612783}
  .ipbot__form .ipbot__cam svg{width:22px;height:22px}
  .ipbot__form .ipbot__cam:hover{background:#f5c518}
  .ipbot__msg.me.photo{padding:5px;background:#612783}
  .ipbot__msg.me.photo img{display:block;max-width:180px;max-height:180px;border-radius:12px}
  [data-theme="dark"] .ipbot__form .ipbot__cam{background:#281842;color:#e7ecf8}
  [data-theme="dark"] .ipbot{background:#1c1130;color:#e7ecf8}
  [data-theme="dark"] .ipbot__body{background:#130a22}
  [data-theme="dark"] .ipbot__msg.bot,[data-theme="dark"] .ipbot__card,[data-theme="dark"] .ipbot__typing{background:#281842;border-color:#3d2a5c;color:#e7ecf8}
  [data-theme="dark"] .ipbot__card .rf{color:#9aa6c2}
  [data-theme="dark"] .ipbot__card .go,[data-theme="dark"] .ipbot__msg a{color:#f5c518}
  [data-theme="dark"] .ipbot__card .src{color:#cfa8ee}[data-theme="dark"] .ipbot__card .src.site{color:#5fe09b}
  [data-theme="dark"] .ipbot__chips button{background:#281842;border-color:#4a3370;color:#e7ecf8}
  [data-theme="dark"] .ipbot__chips button:hover{background:#f5c518;color:#2a1140}
  [data-theme="dark"] .ipbot__form{background:#1c1130;border-color:#3d2a5c}
  [data-theme="dark"] .ipbot__form input{background:#281842;border-color:#4a3370}
  [data-theme="dark"] .ipbot-hint{background:#281842;color:#e7ecf8}
  @media (max-width:860px){
    .ipbot-fab{left:16px;bottom:92px;width:54px;height:54px}
    .ipbot-hint{left:80px;bottom:100px}
  }
  @media (max-width:640px){
    .ipbot{left:0;right:0;bottom:0;width:100%;max-width:none;height:min(88vh,100dvh - 40px);border-radius:22px 22px 0 0}
  }`;

  const ICON_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18v-6a8 8 0 0 1 16 0v6"/><path d="M20 19a2 2 0 0 1-2 2h-2v-6h4zM4 19a2 2 0 0 0 2 2h2v-6H4z"/></svg>';
  const ICON_CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
  const ICON_SEND ='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12l-11.5 1.9z"/></svg>';

  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const fab = document.createElement("button");
  fab.className = "ipbot-fab"; fab.setAttribute("aria-label", "Abrir el asistente de productos"); fab.innerHTML = ICON_CHAT + '<span class="dot"></span>';
  const hint = document.createElement("div");
  hint.className = "ipbot-hint"; hint.hidden = true; hint.innerHTML = '¿Buscas un producto? Pregúntame 👋<button aria-label="Cerrar">×</button>';
  const box = document.createElement("section");
  box.className = "ipbot"; box.hidden = true; box.setAttribute("aria-label", "Asistente de productos IP7");
  box.innerHTML = `
    <header class="ipbot__head"><span class="ipbot__av">${ICON_CHAT}</span>
      <div><b>Asistente IP7</b><small><i></i>En línea · te ayudo a encontrar productos</small></div>
      <button class="ipbot__x" aria-label="Cerrar el asistente">×</button></header>
    <div class="ipbot__body" role="log" aria-live="polite"></div>
    <form class="ipbot__form"><button type="button" class="ipbot__cam" aria-label="Enviar una foto del producto" title="Enviar una foto del producto">${ICON_CAM}</button>
      <input type="file" accept="image/*" hidden class="ipbot__file" /><input type="text" placeholder="Escribe tu pregunta…" aria-label="Escribe tu pregunta" autocomplete="off" maxlength="200" />
      <button type="submit" aria-label="Enviar">${ICON_SEND}</button></form>`;
  document.body.append(fab, hint, box);
  const body = box.querySelector(".ipbot__body");
  const input = box.querySelector('input[type="text"]');
  const fileIn = box.querySelector(".ipbot__file");

  const now = () => new Date().toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" });
  const scrollEnd = () => { body.scrollTop = body.scrollHeight; };
  const say = (html, who = "bot") => {
    const m = document.createElement("div"); m.className = `ipbot__msg ${who}`; m.innerHTML = html; body.appendChild(m);
    const t = document.createElement("div"); t.className = `ipbot__time ${who}`; t.textContent = now(); body.appendChild(t);
    if (who === "me") scrollEnd();
    return m;
  };
  const chips = (list) => {
    const c = document.createElement("div"); c.className = "ipbot__chips";
    c.innerHTML = list.map((x) => `<button type="button" data-q="${esc(x[1] || x[0])}">${esc(x[0])}</button>`).join("");
    body.appendChild(c);
  };
  const cards = (items) => {
    const g = document.createElement("div"); g.className = "ipbot__cards";
    g.innerHTML = items.map((it) => {
      const action = it.link
        ? `<a class="go" href="${esc(it.link)}" target="_blank" rel="noopener">Ver en ${esc(PORTFOLIOS[it.port].name)} ↗</a>`
        : it.src === "site" ? `<button class="go" type="button" data-prod="${esc(it.id)}">Ver y cotizar →</button>`
        : `<button class="go" type="button" data-add="${esc(it.id)}">Agregar al carrito +</button>`;
      return `<article class="ipbot__card"><div class="ph${it.img ? "" : " noimg"}">${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy" referrerpolicy="no-referrer" />` : ""}</div>
        <div class="tx"><span class="src${it.port ? "" : " site"}">${esc(it.srcName)}</span><span class="nm" title="${esc(it.name)}">${esc(it.name)}</span>
        <span class="rf">REF ${esc(it.ref)}${ctx.P && ctx.P.colors.some((c) => it.cols.has(c)) ? ` · En ${esc(ctx.P.colors.filter((c) => it.cols.has(c)).join(" y "))}` : ""}</span>${action}</div></article>`;
    }).join("");
    g.querySelectorAll("img").forEach((im) => im.addEventListener("error", () => { im.parentElement.classList.add("noimg"); im.remove(); }));
    body.appendChild(g);
  };

  // ---------- carga diferida de los portafolios ----------
  let loading = null;
  const addScript = (src) => new Promise((res) => {
    const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s);
  });
  const loadLaunches = async () => {
    if (window.LAUNCH_ITEMS) return;
    await addScript("assets/js/lanzamientos-data.js");
    if (typeof LANZAMIENTOS === "undefined") return;
    window.LAUNCH_ITEMS = LANZAMIENTOS.map((x) => ({ id: "lz-" + x.r, code: x.r, name: x.n, category: x.c, description: x.d,
      features: [], minQty: 20, images: [x.i], colors: x.k, inTransit: x.t === 1, isLaunch: true }));
  };
  const loadPortfolios = () => loading || (loading = Promise.all([
    typeof PORTFOLIO_ROWS !== "undefined" ? null : addScript("assets/js/portafolios.js?v=" + (window.IP7_PORT_V || "1")),
    loadLaunches(),
  ]).then(() => { INDEX = null; }));

  // ---------- conversación ----------
  const ctx = { P: null, port: null, list: [], shown: 0, label: "" };
  const START = [["Termos"], ["Gorras"], ["Morrales"], ["Bolígrafos"], ["Sets 🎁", "sets"]];
  const greet = () => {
    const n = typeof PORTFOLIO_ROWS !== "undefined" ? PORTFOLIO_ROWS.length : 0;
    say(`¡Hola! 👋 Soy el asistente de <b>IP7</b>. Te ayudo a encontrar productos promocionales del catálogo Omterra, los lanzamientos y nuestros 4 portafolios${n ? ` (más de ${(Math.floor(n / 500) * 500).toLocaleString("es-CO")} productos)` : ""}.\n\nDime qué buscas con todos los detalles que quieras: <i>“termo negro de 500 ml”</i>, <i>“bolígrafo metálico azul”</i> o una referencia como <i>“MU-355”</i>.\n\n📷 También puedes <b>enviarme una foto</b> del producto que buscas y te digo si lo tenemos.`);
    chips([...START, ["Paraguas"], ["Tecnología", "tecnología"]]);
  };

  const showPage = () => {
    const slice = ctx.list.slice(ctx.shown, ctx.shown + PAGE);
    ctx.shown += slice.length;
    cards(slice);
    const left = ctx.list.length - ctx.shown, opts = [];
    if (left > 0) opts.push([`Ver más opciones (${left})`, "más"]);
    // afinar por los colores que más se repiten
    if (ctx.P && !ctx.P.colors.length && !ctx.P.refs.length && ctx.list.length > PAGE) {
      const n = {}; ctx.list.forEach((it) => it.cols.forEach((c) => { n[c] = (n[c] || 0) + 1; }));
      Object.keys(n).filter((c) => n[c] > 2).sort((a, b) => n[b] - n[a]).slice(0, 3).forEach((c) => opts.push([`En ${c}`, `en color ${c}`]));
    }
    const ports = [...new Set(ctx.list.map((it) => it.port).filter(Boolean))].sort();
    if (!ctx.port && ports.length && ctx.list.some((it) => !it.port)) opts.push(["Solo catálogo Omterra", "solo catálogo omterra"]);
    opts.push(["Hablar con un ejecutivo", "asesor"]);
    chips(opts);
  };

  // sin repetidos: el mismo nombre o la misma referencia solo aparece una vez (gana el primero); los de portafolio deben tener foto
  const dedupe = (list) => {
    const seenN = new Set(), seenR = new Set();
    return list.filter((it) => {
      if ((it.port || it.src === "new") && !it.img) return false;
      const n = norm(it.name).replace(/\b(\d+) ?(ml|oz|lts?|l)\b/g, "$1$2"), r = it.r && (it.port || it.src === "new") ? it.r : "";
      if (seenN.has(n) || (r && seenR.has(r))) return false;
      seenN.add(n); if (r) seenR.add(r); return true;
    });
  };

  const portName = () => (ctx.port === "site" ? "el catálogo Omterra" : PORTFOLIOS[ctx.port].name);
  const runSearch = (note = "") => {
    const P = ctx.P, R = B.search(P, ctx.port);
    ctx.list = dedupe(R.list); ctx.shown = 0;
    const base = P.refs.length ? P.refs.join(", ").toUpperCase() : B.label(P);
    const miss = (x) => R.missed.includes(x);
    const free = (P.types.length || P.occ) && P.freeTxt.length ? P.freeTxt.join(" ") : "";
    const attrs = [...P.mats.filter((m) => !miss(m)), ...(miss(P.colors.join(" o ")) ? [] : P.colors), ...P.sizes.map(B.sizeTxt).filter((s) => !miss(s))];
    ctx.label = [base, ...attrs].join(" · ");
    if (!ctx.list.length) {
      say(`${note}${ctx.port
        ? `No encontré <b>${esc(ctx.label)}</b> en ${portName()}. ¿Quieres que busque en todos los portafolios?`
        : `No encontré productos para <b>${esc(ctx.label)}</b>. 🤔 Prueba con otra palabra o con la referencia. Si es un producto especial, un ejecutivo te ayuda a conseguirlo.`}`);
      chips(ctx.port ? [["Buscar en todos", "en todos"], ["Hablar con un ejecutivo", "asesor"]] : [...START.slice(0, 3), ["Hablar con un ejecutivo", "asesor"]]);
      return;
    }
    const n = ctx.list.length, N = n.toLocaleString("es-CO"), where = ctx.port ? ` en ${portName()}` : "";
    let m;
    if (R.exact) m = `Esta es la referencia <b>${esc(ctx.list[0].ref)}</b>${n > R.exact ? ". Abajo te dejo otras opciones del mismo tipo" : ""}:`;
    else {
      const lost = [...R.missed.map((x) => (P.colors.length && x === P.colors.join(" o ") ? "color " + x : x)), ...(free && !R.freeHits ? [free] : [])];
      if (R.weak) m = `No tengo <b>${esc(base)}</b> como producto principal, pero encontré ${N} ${n === 1 ? "opción relacionada" : "opciones relacionadas"}:`;
      else if (lost.length) m = `No encontré ${P.types.length || P.occ ? `<b>${esc(base)}</b> con ` : ""}<b>${esc(lost.join(" ni "))}</b>${where}. Te muestro lo más cercano: ${N} ${n === 1 ? "opción" : "opciones"} de <b>${esc(P.types.length || P.occ ? ctx.label : P.freeTxt.filter((w) => !R.missed.includes(w)).join(" ") || "productos")}</b>. Un ejecutivo te puede confirmar si se consigue.`;
      else m = `${P.types.length === 1 && P.types[0] === "set" && !attrs.length ? "¡Buena elección! 🎁 Llegan listos para regalar. " : ""}Encontré <b>${N}</b> ${n === 1 ? "opción" : "opciones"} de <b>${esc(ctx.label)}</b>${where}${free ? `. Primero van los que coinciden con “${esc(free)}”` : n > PAGE ? `. Estas son las primeras ${PAGE}` : ""}:`;
    }
    say(note + m);
    showPage();
  };

  const reply = (raw) => {
    const q = norm(raw);
    if (!q) return;
    if (!INDEX) buildIndex();
    const nWords = q.split(" ").length;
    // seguir la conversación
    if (/^((ver|dame|muestrame|quiero|quiero ver|hay|tienes|tienen) )?(mas|otr[oa]s?|siguientes?)( opciones| productos| modelos)?$/.test(q)) {
      if (ctx.list.length && ctx.shown < ctx.list.length) { say(`Aquí van más opciones de <b>${esc(ctx.label)}</b>:`); showPage(); }
      else if (ctx.list.length) { say("Ya te mostré todas las opciones que encontré. ¿Busco otra cosa?"); chips(START); }
      else { say("Cuéntame qué producto buscas y te muestro opciones."); chips(START); }
      return;
    }
    if (/\b(asesora?|asesores|humano|whatsapp|llamar|llamame|contacto|contactar\w*|comunicar\w*)\b/.test(q) || /\bhablar con\b/.test(q)) {
      say(`¡Claro! Sevastian Velosa, tu ejecutivo comercial, te atiende por WhatsApp: <a href="${WA}" target="_blank" rel="noopener">escribir a Sevastian ↗</a>\n\nTambién puedes agregar productos al carrito 🛒 y enviar la solicitud de cotización.`);
      return;
    }
    if (/^(ver )?(mi )?cotizacion$/.test(q) || q === "carrito") {
      const b = document.querySelector(".js-open-drawer");
      if (b) { close(); b.click(); } else say("Tu cotización está en el botón del carrito 🛒.");
      return;
    }

    // ¿en qué portafolio?
    const portM = q.match(/\bportafolio\s*([1-4])\b/);
    const onlySite = /\b(catalogo( de)? omterra|(este|su) catalogo|solo omterra)\b/.test(q);
    const allPorts = /\b(en todos|todos los portafolios|todo el portafolio)\b/.test(q);
    const port = onlySite ? "site" : portM ? +portM[1] : null;
    const P = B.parse(raw.replace(/portafolio\s*[1-4]/gi, " "));

    // preguntas frecuentes: si además nombran un producto, se responden junto con los resultados
    const faq = [
      [/\b(precios?|cuestan?|valor|vale|valen|costos?|cotizar|cotizacion|cotizame)\b/, "💲 Los precios del catálogo se ven al iniciar sesión (botón “Acceder”). Incluyen 1 logo, 1 tinta y 1 marca; no incluyen IVA ni fletes. Lanzamientos y portafolios se cotizan con el ejecutivo."],
      [/\b(minim[oa]s?|cantidad minima)\b/, "📦 Cada producto del catálogo muestra su cantidad mínima (la mayoría desde 10 unidades) y los lanzamientos van desde 20. En los portafolios el mínimo te lo confirma el ejecutivo."],
      [/\b(envios?|envian|despach\w*|domicilio|cuanto (se )?demoran?|tiempos? de entrega|cuando (llega|entregan)\w*)\b/, "🚚 El envío no está incluido en el precio. El tiempo de entrega depende de la cantidad y la marcación; el ejecutivo te lo confirma."],
      [/\b(logos?|marcacion|marcado|marcados|marcar|estampa\w*|bordad[oa]s?|grabad[oa]s?|personaliza\w*)\b/, "🎨 Los productos se personalizan con el logo de Omterra; la técnica se define según el material."],
    ].filter(([re]) => re.test(q)).map((x) => x[1]);
    const FAQW = /^(marcacion|estampa|borda|graba|personaliza|minim|envi|despach|domicilio|demora|llega|entregan|tiempo|cotiz|poner|ponen|hacen|hacer|pedido|pedir)/;
    if (faq.length) { const keep = P.free.map((w) => !FAQW.test(w)); P.free = P.free.filter((_, i) => keep[i]); P.freeTxt = P.freeTxt.filter((_, i) => keep[i]); if (P.occ && P.occ.cats?.[0] === "entrega" && !/vehiculo|carro/.test(q)) P.occ = null; }
    const need = P.types.length || P.occ || P.refs.length || P.free.length, attr = P.mats.length || P.colors.length || P.sizes.length;

    if (!need && !attr) {
      if (faq.length) { say(faq.join("\n\n")); chips([["Ver mi cotización", "cotizacion"], ["Hablar con un ejecutivo", "asesor"]]); return; }
      if (P.badRef) {
        say(`No encontré la referencia <b>${esc(P.badRef)}</b> en el catálogo ni en los portafolios. 🤔 Revisa si está bien escrita o dime qué producto es y te muestro opciones.`);
        chips([...START.slice(0, 3), ["Hablar con un ejecutivo", "asesor"]]); return;
      }
      if ((port || allPorts) && ctx.P) { ctx.port = port; runSearch(); return; }
      if (/\b(gracias|ok|listo|perfecto|genial|excelente|super)\b/.test(q) && nWords <= 5) {
        say("¡Con gusto! Si quieres ver algo más, aquí estoy. 🙌"); chips([["Ver mi cotización", "cotizacion"], ["Hablar con un ejecutivo", "asesor"]]); return;
      }
      if (/^(hola|holi|buen[oa]s?|hey|que tal)\b/.test(q)) { say("¡Hola! 😊 Cuéntame qué producto buscas, para qué ocasión o escríbeme la referencia."); chips(START); return; }
      say("Cuéntame un poco más: ¿qué producto buscas o para qué ocasión es? Por ejemplo “gorras negras”, “regalos ejecutivos” o “algo para viaje”.");
      chips(START); return;
    }

    if (!need && ctx.P && !ctx.P.refs.length) { // "¿y en rojo?", "de 500 ml": afina lo anterior
      ctx.P = { ...ctx.P, colors: P.colors.length ? P.colors : ctx.P.colors, mats: [...new Set([...ctx.P.mats, ...P.mats])], sizes: P.sizes.length ? P.sizes : ctx.P.sizes };
      if (port || allPorts) ctx.port = port;
    } else { ctx.P = P; ctx.port = port; }
    runSearch(faq.length ? faq.join("\n") + "\n\n" : "");
  };

  // la respuesta se lee desde su inicio: el chat queda en el primer producto, no en el último
  const answer = (fn) => {
    const mark = body.lastElementChild;
    fn();
    const first = mark ? mark.nextElementSibling : body.firstElementChild;
    if (first) body.scrollTop += first.getBoundingClientRect().top - body.getBoundingClientRect().top - 12;
  };

  const send = async (text, shown) => {
    const t = String(text || "").trim(); if (!t) return;
    say(esc(shown || t), "me");
    const typing = document.createElement("div"); typing.className = "ipbot__typing"; typing.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(typing); scrollEnd();
    await Promise.all([loadPortfolios(), new Promise((r) => setTimeout(r, 450))]);
    typing.remove();
    answer(() => { try { reply(t); } catch (e) { console.error(e); say("Uy, algo falló al buscar. ¿Lo intentas de nuevo con otras palabras?"); } });
  };

  // ---------- búsqueda por foto (todo en el navegador: la foto no sale del dispositivo) ----------
  // Modelo MobileCLIP-S0 (assets/models) + huellas de las fotos de los productos (fotos-index.js, generado por indexar-fotos.ps1)
  const SURE_MIN = 0.75, SURE_GAP = 0.05, CLOSE = 0.55;
  let vision = null;
  const loadVision = () => vision || (vision = (async () => {
    const [T] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1"),
      new Promise((res, rej) => {
        if (window.PHOTO_INDEX) return res();
        const s = document.createElement("script"); s.src = "assets/js/fotos-index.js?v=" + (window.IP7_PORT_V || "1");
        s.onload = res; s.onerror = () => rej(new Error("sin índice de fotos")); document.head.appendChild(s);
      }),
    ]);
    T.env.localModelPath = new URL("assets/models/", location.href).href;
    T.env.allowLocalModels = true; T.env.allowRemoteModels = false;
    const [proc, model] = await Promise.all([
      T.AutoProcessor.from_pretrained("mobileclip_s0"),
      T.CLIPVisionModelWithProjection.from_pretrained("mobileclip_s0", { dtype: "fp16" }),
    ]);
    // desempaquetar el índice (int8 + escala por vector)
    const P = window.PHOTO_INDEX, raw = Uint8Array.from(atob(P.data), (c) => c.charCodeAt(0));
    const i8 = new Int8Array(raw.buffer), vecs = new Float32Array(i8.length);
    P.keys.forEach((_, i) => { const sc = P.scales[i], o = i * P.dims; for (let d = 0; d < P.dims; d++) vecs[o + d] = i8[o + d] * sc; });
    const labels = P.labels.map((l) => { const b = Uint8Array.from(atob(l.e), (c) => c.charCodeAt(0)); return { k: l.k, n: l.n, v: Float32Array.from(new Int8Array(b.buffer), (x) => x * l.s) }; });
    return { T, proc, model, P, vecs, labels };
  })().catch((e) => { vision = null; throw e; }));

  const sendPhoto = async (file) => {
    if (!file || !/^image\//.test(file.type)) return;
    const url = URL.createObjectURL(file);
    const m = say(`<img src="${url}" alt="Foto enviada" />`, "me"); m.classList.add("photo");
    const typing = document.createElement("div"); typing.className = "ipbot__typing"; typing.innerHTML = "<span></span><span></span><span></span>";
    const slow = setTimeout(() => { body.insertBefore(Object.assign(document.createElement("div"), { className: "ipbot__msg bot", innerHTML: "Estoy revisando tu foto… 🔎 la primera vez tarda unos segundos." }), typing); scrollEnd(); }, 1200);
    body.appendChild(typing); scrollEnd();
    try {
      await loadPortfolios(); if (!INDEX) buildIndex();
      const V = await loadVision();
      const img = await V.T.RawImage.fromBlob(file);
      const { image_embeds } = await V.model(await V.proc(img));
      const q = image_embeds.data; let nq = 0; for (const x of q) nq += x * x; nq = Math.sqrt(nq) || 1;
      const dot = (arr, o) => { let s = 0; for (let d = 0; d < V.P.dims; d++) s += arr[o + d] * q[d]; return s / nq; };
      // ¿qué tipo de producto es?
      const lab = V.labels.map((l) => ({ l, s: dot(l.v, 0) })).sort((a, b) => b.s - a.s);
      const top = lab[0].l;
      // productos del mismo tipo (por texto) reciben un pequeño empujón
      const sameType = new Set(B.search(B.parse(top.k), null).list.map((it) => it.key));
      const byKey = new Map(INDEX.map((it) => [it.key, it]));
      const scored = [];
      V.P.keys.forEach((k, i) => { const it = byKey.get(k); if (it) scored.push({ it, s: dot(V.vecs, i * V.P.dims), t: sameType.has(k) }); });
      scored.sort((a, b) => (b.s + (b.t ? 0.02 : 0)) - (a.s + (a.t ? 0.02 : 0)));
      clearTimeout(slow); typing.remove();
      ctx.P = B.parse(top.k); ctx.port = null; ctx.label = "productos parecidos a tu foto";
      const simOf = new Map(scored.map((o) => [o.it, o.s]));
      ctx.list = dedupe(scored.slice(0, 150).map((o) => o.it)); ctx.shown = 0;
      // solo se afirma "es este" cuando el primero se destaca claramente del segundo (calibrado con fotos de prueba)
      const best = simOf.get(ctx.list[0]) || 0, gap = best - (simOf.get(ctx.list[1]) || 0);
      window.__ipbotLast = { best, gap, label: top.k, top: ctx.list.slice(0, 5).map((it) => [it.ref, +simOf.get(it).toFixed(3)]) };
      answer(() => {
      if (best >= SURE_MIN && gap >= SURE_GAP) say(`¡Creo que lo tenemos! 🎉 El primero se ve igual al de tu foto (confirma la referencia con el ejecutivo). Abajo te dejo otras opciones parecidas:`);
      else if (best >= CLOSE) say(`¡Sí tenemos productos como el de tu foto! 🙌 No puedo asegurar que sea exactamente el mismo modelo, pero estos son los más parecidos:`);
      else say(`No encontré un producto igual al de tu foto. 🤔 Te muestro lo más parecido que tenemos; si quieres, un ejecutivo te ayuda a conseguirlo.`);
      showPage();
      });
    } catch (e) {
      console.error(e); clearTimeout(slow); typing.remove();
      say("Uy, no pude revisar la foto en este momento. 😕 Escríbeme qué producto es (por ejemplo “termo”) y te muestro opciones.");
    }
  };

  // ---------- eventos ----------
  let started = false;
  const open = () => {
    box.hidden = false; hint.hidden = true; fab.querySelector(".dot")?.remove();
    fab.setAttribute("aria-expanded", "true");
    try { sessionStorage.setItem("ipbot_seen", "1"); } catch (e) {}
    if (!started) { started = true; loadPortfolios().then(greet); }
    setTimeout(() => input.focus(), 50);
  };
  const close = () => { box.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.focus(); };
  fab.addEventListener("click", () => (box.hidden ? open() : close()));
  box.querySelector(".ipbot__x").addEventListener("click", close);
  hint.addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") { hint.hidden = true; return; } open(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });
  box.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; send(v); });
  box.querySelector(".ipbot__cam").addEventListener("click", () => fileIn.click());
  fileIn.addEventListener("change", () => { const f = fileIn.files[0]; fileIn.value = ""; sendPhoto(f); });
  // también se puede arrastrar o pegar una foto en el chat
  box.addEventListener("dragover", (e) => e.preventDefault());
  box.addEventListener("drop", (e) => { e.preventDefault(); sendPhoto(e.dataTransfer.files[0]); });
  input.addEventListener("paste", (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); sendPhoto(f); } });
  body.addEventListener("click", (e) => {
    const c = e.target.closest("[data-q]"); if (c) { send(c.dataset.q, c.textContent); return; }
    const p = e.target.closest("[data-prod]");
    if (p && window.IP7) { if (window.matchMedia("(max-width:860px)").matches) close(); window.IP7.showProduct(p.dataset.prod); return; }
    const ad = e.target.closest("[data-add]");
    if (ad && window.IP7) {
      const it = (INDEX || []).find((x) => x.id === ad.dataset.add);
      if (it) { window.IP7.addToCart(it.id, it.item); ad.textContent = "✓ En el carrito"; }
    }
  });
  // saludo flotante una vez por visita, a los 6 segundos
  try { if (!sessionStorage.getItem("ipbot_seen")) setTimeout(() => { if (box.hidden) hint.hidden = false; }, 6000); } catch (e) {}
})();
