// "Ponle tu logo": el cliente pone uno de los logos de Omterra sobre un producto,
// lo mueve, lo agranda o lo gira, descarga la imagen y agrega el producto al carrito.
(() => {
  const SIZE = 1000; // lienzo cuadrado en el que se dibuja y se exporta
  const LOGOS = [
    { id: "barra", name: "Morado con barra", src: "assets/img/brand/omterra-color.webp" },
    { id: "blanco-barra", name: "Blanco con barra", src: "assets/img/brand/omterra-barra.webp" },
    { id: "blanco", name: "Blanco", src: "assets/img/brand/omterra-blanco.webp" },
    { id: "negro", name: "Negro", src: "assets/img/brand/omterra-negro.webp" },
    { id: "solo-barra", name: "Solo la barra", src: "assets/img/brand/omterra-solo-barra.png" },
  ];

  const images = {};
  const loadImage = (src, cors) => new Promise((res, rej) => {
    const img = new Image();
    if (cors) img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = () => rej(new Error(src));
    img.src = src;
  });
  const logoImage = (l) => images[l.id] || (images[l.id] = loadImage(l.src));

  // Para poder guardar la imagen, la foto debe venir de un servidor que lo permita.
  // Las que no lo permiten (firebasestorage) pasan por wsrv.nl, un intermediario gratuito.
  const proxy = (url) => "https://wsrv.nl/?url=" + encodeURIComponent(url) + "&w=1200&h=1200&fit=inside&we";
  const productImage = async (url) => {
    if (!/^https?:/.test(url)) return loadImage(url);
    if (/firebasestorage/.test(url)) return loadImage(proxy(url), true);
    try {
      return await loadImage(url + (url.includes("?") ? "&" : "?") + "editor=1", true);
    } catch (e) {
      return loadImage(proxy(url), true);
    }
  };

  const root = document.createElement("div");
  root.className = "pz";
  root.hidden = true;
  root.innerHTML = `
    <div class="pz-box" role="dialog" aria-modal="true" aria-labelledby="pzTitle">
      <div class="pz-head">
        <div><h3 id="pzTitle"></h3><span class="pz-ref"></span></div>
        <button type="button" class="pz-close" aria-label="Cerrar">✕</button>
      </div>
      <div class="pz-body">
        <div class="pz-stage">
          <canvas width="${SIZE}" height="${SIZE}" aria-label="Vista del producto con el logo"></canvas>
          <p class="pz-status">Cargando foto…</p>
        </div>
        <div class="pz-tools">
          <p class="pz-label">1. Escoge el logo</p>
          <div class="pz-logos">
            ${LOGOS.map((l) => `<button type="button" data-logo="${l.id}"><span class="pz-thumb"><img src="${l.src}" alt=""></span>${l.name}</button>`).join("")}
          </div>
          <p class="pz-label">2. Ubícalo</p>
          <p class="pz-hint">Arrastra el logo sobre la foto.</p>
          <label class="pz-range">Tamaño <input type="range" class="pz-size" min="5" max="90" value="30"></label>
          <label class="pz-range">Girar <input type="range" class="pz-rot" min="-180" max="180" value="0"></label>
          <div class="pz-row">
            <button type="button" class="btn btn-outline btn-sm pz-center">Centrar</button>
            <button type="button" class="btn btn-outline btn-sm pz-copy">Poner otro</button>
            <button type="button" class="btn btn-outline btn-sm pz-remove">Quitar</button>
          </div>
          <p class="pz-label">3. Guarda tu diseño</p>
          <button type="button" class="btn btn-outline btn-block pz-download">Descargar imagen</button>
          <div class="pz-add-row">
            <label>Cantidad <input type="number" class="pz-qty" min="20" max="50000" inputmode="numeric"></label>
            <button type="button" class="btn btn-primary pz-add">Agregar al carrito</button>
          </div>
          <p class="pz-note">Vista de referencia: el tamaño y la técnica de marca se confirman con tu ejecutivo.</p>
        </div>
      </div>
    </div>`;
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const canvas = $("canvas"), ctx = canvas.getContext("2d");
  const status = $(".pz-status"), sizeInput = $(".pz-size"), rotInput = $(".pz-rot"), qtyInput = $(".pz-qty");

  let product = null, photo = null, layers = [], active = -1, ticket = 0, lastFocus = null;

  // Cada capa: logo, centro (x, y), ancho w y giro en grados.
  const heightOf = (l) => l.w * (l.img.naturalHeight / l.img.naturalWidth);

  function draw(forExport) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, SIZE, SIZE);
    if (photo) {
      const s = Math.min(SIZE / photo.naturalWidth, SIZE / photo.naturalHeight);
      const w = photo.naturalWidth * s, h = photo.naturalHeight * s;
      ctx.drawImage(photo, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
    }
    layers.forEach((l, i) => {
      const h = heightOf(l);
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot * Math.PI / 180);
      ctx.drawImage(l.img, -l.w / 2, -h / 2, l.w, h);
      if (!forExport && i === active) {
        ctx.setLineDash([12, 8]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#8b4fb0";
        ctx.strokeRect(-l.w / 2 - 8, -h / 2 - 8, l.w + 16, h + 16);
        ctx.setLineDash([]);
        ctx.beginPath(); // punto para agrandar o achicar
        ctx.arc(l.w / 2 + 8, h / 2 + 8, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#612783";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#fff";
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function sync() {
    const l = layers[active];
    root.querySelectorAll("[data-logo]").forEach((b) => b.classList.toggle("is-active", !!l && b.dataset.logo === l.logo.id));
    sizeInput.disabled = rotInput.disabled = $(".pz-center").disabled = $(".pz-copy").disabled = $(".pz-remove").disabled = !l;
    if (l) { sizeInput.value = Math.round(l.w / SIZE * 100); rotInput.value = Math.round(l.rot); }
    draw();
  }

  // Cambia el logo de la capa elegida; si no hay ninguna, crea una en el centro.
  async function chooseLogo(logo) {
    const mine = ticket;
    const img = await logoImage(logo);
    if (mine !== ticket) return;
    if (layers[active]) Object.assign(layers[active], { logo, img });
    else { layers.push({ logo, img, x: SIZE / 2, y: SIZE / 2, w: SIZE * 0.3, rot: 0 }); active = layers.length - 1; }
    sync();
  }

  async function open(p) {
    const mine = ++ticket;
    product = p; photo = null; layers = []; active = -1;
    lastFocus = document.activeElement;
    $("#pzTitle").textContent = p.name;
    $(".pz-ref").textContent = "REF " + p.code;
    qtyInput.min = p.minQty || 20;
    qtyInput.value = window.IP7.qtyFor(p.id) || p.startQty || p.minQty || 20;
    status.textContent = "Cargando foto…";
    status.hidden = false;
    $(".pz-download").disabled = true;
    $(".pz-add").textContent = "Agregar al carrito";
    root.hidden = false;
    document.documentElement.classList.add("pz-open");
    $(".pz-close").focus();
    sync();
    chooseLogo(LOGOS[0]);
    try {
      const img = await productImage(p.images[0]);
      if (mine !== ticket) return;
      photo = img;
      status.hidden = true;
      $(".pz-download").disabled = false;
      draw();
    } catch (e) {
      if (mine === ticket) status.textContent = "No se pudo cargar la foto. Revisa tu conexión e inténtalo de nuevo.";
    }
  }

  function close() {
    ticket++;
    root.hidden = true;
    document.documentElement.classList.remove("pz-open");
    lastFocus?.focus?.();
  }

  // ---------- arrastrar y redimensionar con mouse o dedo ----------
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * SIZE / r.width, y: (e.clientY - r.top) * SIZE / r.height, k: SIZE / r.width };
  };
  const local = (l, p) => { // punto visto desde el logo (sin su giro)
    const a = -l.rot * Math.PI / 180, dx = p.x - l.x, dy = p.y - l.y;
    return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
  };
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    const p = point(e), cur = layers[active], grab = 26 * p.k;
    if (cur) {
      const q = local(cur, p);
      if (Math.hypot(q.x - cur.w / 2 - 8, q.y - heightOf(cur) / 2 - 8) < grab) {
        drag = { mode: "size", l: cur, start: Math.hypot(p.x - cur.x, p.y - cur.y), w: cur.w };
      }
    }
    if (!drag) {
      for (let i = layers.length - 1; i >= 0; i--) {
        const l = layers[i], q = local(l, p), pad = 10 * p.k;
        if (Math.abs(q.x) <= l.w / 2 + pad && Math.abs(q.y) <= heightOf(l) / 2 + pad) {
          active = i;
          drag = { mode: "move", l, dx: p.x - l.x, dy: p.y - l.y };
          break;
        }
      }
    }
    if (drag) { canvas.setPointerCapture(e.pointerId); sync(); }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const p = point(e), l = drag.l;
    if (drag.mode === "move") {
      l.x = Math.min(SIZE, Math.max(0, p.x - drag.dx));
      l.y = Math.min(SIZE, Math.max(0, p.y - drag.dy));
    } else {
      l.w = Math.min(SIZE * 0.9, Math.max(SIZE * 0.05, drag.w * Math.hypot(p.x - l.x, p.y - l.y) / (drag.start || 1)));
    }
    sync();
  });
  ["pointerup", "pointercancel"].forEach((t) => canvas.addEventListener(t, () => { drag = null; }));

  // ---------- controles ----------
  root.querySelectorAll("[data-logo]").forEach((b) =>
    b.addEventListener("click", () => chooseLogo(LOGOS.find((l) => l.id === b.dataset.logo))));
  sizeInput.addEventListener("input", () => { if (layers[active]) { layers[active].w = SIZE * sizeInput.value / 100; draw(); } });
  rotInput.addEventListener("input", () => { if (layers[active]) { layers[active].rot = +rotInput.value; draw(); } });
  $(".pz-center").addEventListener("click", () => { Object.assign(layers[active], { x: SIZE / 2, y: SIZE / 2, rot: 0 }); sync(); });
  $(".pz-copy").addEventListener("click", () => {
    const l = layers[active];
    layers.push({ ...l, x: Math.min(SIZE, l.x + 60), y: Math.min(SIZE, l.y + 90) });
    active = layers.length - 1;
    sync();
  });
  $(".pz-remove").addEventListener("click", () => { layers.splice(active, 1); active = layers.length - 1; sync(); });

  $(".pz-download").addEventListener("click", () => {
    draw(true);
    canvas.toBlob((blob) => {
      draw();
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `omterra-${product.code}.jpg`.replace(/[^\w.-]+/g, "-");
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/jpeg", 0.92);
  });

  $(".pz-add").addEventListener("click", () => {
    const min = +qtyInput.min;
    const qty = Math.min(50000, Math.max(min, parseInt(qtyInput.value, 10) || min));
    qtyInput.value = qty;
    const used = [...new Set(layers.map((l) => l.logo.name))].join(" y ");
    window.IP7.addWithLogo(product, qty, used);
    $(".pz-add").textContent = "✓ Agregado";
  });

  $(".pz-close").addEventListener("click", close);
  root.addEventListener("pointerdown", (e) => { if (e.target === root) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !root.hidden) close(); });

  window.IP7Logo = { open };
})();
