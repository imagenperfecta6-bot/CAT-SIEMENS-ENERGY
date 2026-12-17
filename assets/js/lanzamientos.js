// Convierte los datos generados (lanzamientos-data.js) al formato del catálogo.
window.LAUNCH_CATEGORIES = [
  ["bebidas", "Bebidas"], ["bolsos", "Bolsos y Viaje"], ["tecnologia", "Tecnología"],
  ["oficina", "Oficina y Escritura"], ["llaveros", "Llaveros y Juegos"], ["cuidado", "Cuidado Personal"],
  ["hogar", "Hogar y Cocina"], ["sets", "Sets y Regalos"], ["herramientas", "Herramientas"],
  ["paraguas", "Paraguas"], ["mascotas", "Mascotas"], ["textiles", "Textiles"], ["otros", "Otros"],
].map(([slug, label]) => ({ slug, label }));

window.LAUNCH_ITEMS = LANZAMIENTOS.map((x) => ({
  id: "lz-" + x.r,
  code: x.r,
  name: x.n,
  category: x.c,
  description: x.d,
  features: [],
  minQty: 20,
  images: [x.i],
  colors: x.k,
  inTransit: x.t === 1,
  isLaunch: true,
}));

document.getElementById("launchDate").textContent =
  window.LAUNCH_ITEMS.length + " productos · actualizado el " +
  new Date(LANZAMIENTOS_FECHA + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
