/* ==========================================================================
   BUSCADOR DEL ASISTENTE IP7 (sin IA, sin costo por uso)
   Entiende: tipo de producto, color, material, capacidad, ocasión, marca,
   referencia y errores de escritura. Lo usa chatbot.js.
   Para enseñarle una palabra nueva: agregarla a TIPOS, OCASIONES o MATERIALES.
   ========================================================================== */
window.IP7Buscador = (() => {
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  // raíz común de singular y plural: termos→termo, relojes→reloj, lápices→lapiz, cables→cabl
  const stem = (w) => {
    if (/\d/.test(w)) return w;
    if (w.length > 3 && w.endsWith("s")) w = w.slice(0, -1);
    if (w.length > 3 && w.endsWith("e")) w = w.slice(0, -1);
    return w.length > 3 && w.endsWith("c") ? w.slice(0, -1) + "z" : w;
  };
  const toks = (s) => norm(s).split(" ").filter(Boolean).map(stem);
  const refKey = (s) => norm(s).replace(/ /g, "");

  // ---------- tipos de producto ----------
  // id | nombre para mostrar | parientes (familia) | palabras (cliente y nombres) | solo en nombres | solo del cliente
  // "a+b": las dos palabras, aunque haya otras en medio.   "*" al inicio del id: vale en cualquier parte del nombre
  const TIPOS = `
termo|termos|botella,mug,vaso|termo,botella+termica,botella+vacuum,botilito+termico,botilito+vacuum,cilindro+termico|aislamiento termico|thermo,termito
botella|botellas y botilitos|termo|botella,botilito,cilindro,caramanola,cantimplora,bottle|botilitro|pachita,tomatodo
mug|mugs|vaso,termo|mug,taza,pocillo,tazon,jarro||mag
vaso|vasos|mug,termo|vaso,tumbler||
copa|copas|vaso|copa||
jarra|jarras||jarra||
gorra|gorras|sombrero|gorra,cachucha||cap
sombrero|sombreros, viseras y gorros|gorra|sombrero,visera,gorro,pava,bucket||
morral|morrales y mochilas|maletin,bolsa,maleta|morral,mochila,backpack||
maleta|maletas de viaje|morral,maletin|maleta,trolley,valija,duffel,carry on||equipaje
maletin|maletines|morral,portadocumentos,maleta|maletin,portalaptop,porta laptop,porta portatil,funda laptop,funda+laptop,funda+portatil|portafolio|portacomputador,porta computador,briefcase
tula|tulas|bolsa,morral|tula,sporty bag,sporty||
bolsa|bolsas|tula,morral|bolsa,bag,tote||
bolso|bolsos|bolsa,tula,morral|bolso||cartera de mujer
canguro|canguros|bolso|canguro,cangurera,rinonera||
nevera|neveras y hieleras|lonchera|nevera,hielera,cooler,canasta termica||cava,icopor
lonchera|loncheras|nevera,portacomidas|lonchera,lunch bag,lunch||
portacomidas|portacomidas|lonchera|portacomida,porta comida,lunch box,portavianda||coca,cocas,tupper,vianda
boligrafo|bolígrafos|lapiz,resaltador|boligrafo,esfero,lapicero,roller,pluma|articulo escritura,escritura metalica,escritura plastica|pen,kilometrico
resaltador|resaltadores|boligrafo,marcador|resaltador,marcatexto||
marcador|marcadores|resaltador|marcador,plumon,micropunta||sharpie
lapiz|lápices y portaminas|boligrafo|lapiz,portamina||
crayola|colores y crayolas|lapiz|crayola,crayon,caja de color,set de color|color|lapiz de color,color para pintar
libreta|libretas y cuadernos|agenda|libreta,cuaderno,block,bloc|librera|notebook
agenda|agendas y planeadores|libreta,calendario|agenda,planeador,planner||
notas|notas adhesivas|libreta|sticky,memo,nota adhesiva,nota,banderita||post it,postit
calendario|calendarios|agenda|calendario||almanaque
carpeta|carpetas|portadocumentos|carpeta,folder||
portadocumentos|portadocumentos|maletin,carpeta|portadocumento,porta documento||
paraguas|paraguas y sombrillas|impermeable|paragua,sombrilla||
impermeable|impermeables y ponchos|paraguas|impermeable,poncho,capa||
camiseta|camisetas y camisas|chaqueta|camiseta,polo,camisa,camisilla||playera,t shirt,franela
chaqueta|chaquetas, buzos y chalecos|camiseta|chaqueta,rompeviento,buzo,chaleco,hoodie||saco,sueter,chompa
overol|overoles y dotación|chaqueta|overol||dotacion,uniforme
llavero|llaveros||llavero||keychain
pin|pines y botones|lanyard|pin,prendedor||boton publicitario,boton,escudo
lanyard|lanyards y cintas portacarnet|portacarnet|lanyard,cinta+portacarnet,cinta+carnet,cordon+carnet,cordon+portacarnet||cinta,cordon
portacarnet|portacarnets|lanyard|portacarnet,porta carnet,portaidentificador,portagafete,porta gafete,identificador+carnet||escarapela,carnet,gafete
identificador|identificadores de maleta|maleta|identificador||marca maleta,tag
usb|memorias USB|puerto|memoria||usb,pendrive,pen drive
puerto|puertos USB (hub)|usb,cable|puerto,multipuerto,hub||
cable|cables|cargador|cable||
cargador|cargadores|powerbank,cable|cargador,multicargador,adaptador||
powerbank|power banks|cargador|power bank,powerbank,pila recargable,pila,bateria portatil,bateria externa||bateria,pila portatil,cargador portatil
audifonos|audífonos|parlante|audifono,auricular,earbud,headphone,mano libre||airpod,diadema
parlante|parlantes|audifonos|parlante,speaker,altavoz,bocina||bafle,cabina
mousepad|mouse pads|mouse|mouse pad,mousepad,pad mouse||
mouse|mouse|teclado,mousepad|mouse||raton
teclado|teclados|mouse|teclado||
reloj|relojes||reloj,smartwatch,smart watch||
rastreador|rastreadores|llavero|rastreador,localizador||airtag,gps
soporte|soportes||soporte,holder,portacelular,porta celular||base para celular,base celular,popsocket
linterna|linternas|lampara|linterna||
lampara|lámparas y luces|linterna|lampara,luz||
herramienta|herramientas|navaja,metro|herramienta,herramientero,destornillador,desarmador,multiherramienta,martillo,alicate||
navaja|navajas|herramienta|navaja||cortaplumas,cortapluma
metro|metros y flexómetros|herramienta|metro,flexometro,cinta metrica||
toalla|toallas|pano|toalla||
pano|paños de microfibra|toalla|pano||bayetilla,microfibra
cobija|cobijas y mantas|cojin|cobija,manta||frazada,ruana
cojin|cojines y almohadas|cobija|cojin,almohada||
delantal|delantales||delantal||
silla|sillas||silla||
gafas|gafas||gafa,lente||lente de sol
tarjetero|tarjeteros|billetera|tarjetero,portatarjeta,porta tarjeta||
billetera|billeteras y monederos|tarjetero|billetera,monedero,cartera||
portapasaporte|portapasaportes|billetera|portapasaporte,porta pasaporte||
cosmetiquera|cosmetiqueras y neceseres|bolso|cosmetiquera,necessaire,neceser,kit de aseo||
manicure|kits de manicure|cosmetiquera|manicure,costurero||
organizador|organizadores||organizador,multiorganizador||
cartuchera|cartucheras||cartuchera||
estuche|estuches||estuche||
espejo|espejos|cosmetiquera|espejo||
cepillo|cepillos||cepillo||peine
botiquin|botiquines y pastilleros||botiquin,pastillero||primer auxilio
gel|gel antibacterial||gel,antibacterial pump||alcohol
masajeador|masajeadores||masajeador||
antiestres|antiestrés||antiestre,anti stres,anti stress,anti estre,stres,stress||pelota antiestre
alcancia|alcancías||alcancia||marranito
juego|juegos||juego,domino,triqui,yoyo,rompecabeza,ajedrez,torre de madera,torre de bloque,tangram||carta,naipe
balon|balones y pelotas||balon,pelota||
frisbee|frisbees||frisbee,frisby||
yoga|artículos para ejercicio||yoga,lazo,colchoneta,pilate,mancuerna||
*mascota|artículos para mascotas||mascota,dog,poodle,dispensador de bolsa,bebedero,correa||perro,gato,perrito
destapador|destapadores|sacacorchos|destapador,abridor||abrebotella
*sacacorchos|accesorios y sets de vino|destapador|sacacorcho,vino||
*bbq|artículos para asados||bbq,asado,parrilla||parrillada
tabla|tablas para picar y quesos||tabla||
cubiertos|cubiertos y utensilios||cubierto,cuchara,tenedor,utensilio||
cafetera|cafeteras y prensas|mug|cafetera,prensa francesa||
portavasos|portavasos||portavaso,posavaso||
licorera|licoreras||licorera||
coctelera|cocteleras|licorera|shaker,coctelera,cocteleria,mezclador||
bowl|bowls||bowl||
calculadora|calculadoras||calculadora||
regla|reglas||regla||
portarretrato|portarretratos||portarretrato,portaretrato||marco de foto
placa|placas y reconocimientos||placa||reconocimiento,trofeo,galardon
abanico|abanicos|ventilador|abanico||
ventilador|ventiladores|abanico|ventilador||
aspiradora|aspiradoras||aspiradora||
parasol|protectores solares para carro||parasol,protector solar,sunshade||tapasol,tapa sol
protector|protectores y pijamas para carro|parasol|protector de silla,pijama||forro,funda de carro,cubre silla
vela|velas y aromas||vela,humidificador,difusor||aroma,ambientador
pito|pitos y silbatos||pito,silbato,vuvuzela,bubusela,corneta,maraca,matraca,aplausometro||
manilla|manillas||manilla,brazalete,pulsera||
candado|candados||candado||
separador|separadores de libro||separador||
portalapices|portalápices|organizador|portalapiz,porta lapiz,portaboligrafo||
tajalapiz|tajalápices y borradores|lapiz|tajalapiz,borrador||sacapunta
tablero|tableros||tablero,pintarron||pizarra
pitillo|pitillos reutilizables||pitillo||popote
joyero|joyeros||joyero,alhajero||
carrito|carritos de mercado|bolsa|carrito,carro supermercado||carrito de mercado
bascula|básculas y pesas||bascula,pesa,balanza||gramera
presion|medidores de presión|herramienta|medidor de presion,medidor digital de presion,calibrador||calibrador de llanta
agua|aguas personalizadas||agua personalizada||agua,botella de agua
chocolate|chocolates|dulce|chocolate||bombon,chocolatina
dulce|dulces, gomas y mentas|chocolate|dulce,paleta de dulce,goma y gomita,gomita,menta||paleta,bombombun,caramelo,confite,golosina,goma
set|sets y kits||set,kit,combo,miniset||paquete,ancheta`;

  const CONCEPTS = {}, NAME_ALIAS = [], USER_ALIAS = [];
  TIPOS.trim().split("\n").forEach((l) => {
    const [id0, label, rel, both, nameOnly, userOnly] = l.split("|");
    const any = id0.startsWith("*"), id = id0.replace("*", "");
    CONCEPTS[id] = { id, label, any, rel: new Set((rel || "").split(",").filter(Boolean)) };
    const add = (list, str) => (str || "").split(",").filter(Boolean).forEach((a) => {
      const plus = a.includes("+"); list.push({ id, plus, w: plus ? a.split("+").map(stem) : toks(a) });
    });
    add(NAME_ALIAS, both); add(NAME_ALIAS, nameOnly); add(USER_ALIAS, both); add(USER_ALIAS, userOnly);
  });
  const bySize = (a, b) => b.w.length - a.w.length;
  NAME_ALIAS.sort(bySize); USER_ALIAS.sort(bySize);

  // encuentra los tipos que menciona un texto: [{id, at, len}] (gana la frase más larga)
  const scan = (t, aliases) => {
    const used = new Array(t.length).fill(false), out = [];
    aliases.forEach(({ id, plus, w }) => {
      if (plus) {
        const a = t.indexOf(w[0]), b = t.indexOf(w[1], a + 1);
        if (a >= 0 && b > a && !used[a] && b - a <= 4) { used[a] = true; out.push({ id, at: a, plus, idx: [a, b] }); }
        return;
      }
      for (let i = 0; i + w.length <= t.length; i++) {
        if (w.every((x, j) => t[i + j] === x && !used[i + j])) { const idx = w.map((_, j) => i + j); idx.forEach((k) => { used[k] = true; }); out.push({ id, at: i, idx }); }
      }
    });
    return out.sort((a, b) => a.at - b.at);
  };

  // ---------- color, material, ocasión ----------
  const COLORES = {
    rojo: /^(roj|red$|tinto|vinotint|borgon)/, azul: /^(azul|navy|celest|turques)/, negro: /^(negr|black$)/, blanco: /^(blanc|white$)/,
    gris: /^(gris|plata$|platead|silver|grafit|titan|humo$)/, verde: /^(verd|green$|menta$)/, amarillo: /^(amarill|yellow)/, naranja: /^(naranj|orange)/,
    morado: /^(morad|violet|lila|purpur|lavand)/, rosado: /^(rosa$|rosad|fucsi|magent|pink$)/, café: /^(cafe$|marron|chocolat|brown)/, beige: /^(beig|natural|crudo|hueso|khaki|caqui)/,
    dorado: /^(dorad|oro$|gold)/, transparente: /^(transparent|traslucid|cristalin)/,
  };
  const MATERIALES = {
    "metálico": /^(metal|metalic|acero|aluminio|inox|zamak)/, "cerámica": /^ceramic/, vidrio: /^(vidri|cristal$|borosilic)/, "plástico": /^(plastic|pp$|abs$|tritan|policarb|polipropil|ps$|petg$|pet$)/,
    "bambú": /^bamb/, madera: /^(mader|wood)/, cuero: /^(cuero|cuerina|curpiel|piel$|pu$)/, "algodón": /^(algodon|cotton|lona$)/, corcho: /^(corch|cork)/, yute: /^(yute|fique)/, cambrel: /^(cambrel|tela$|tejid)/,
    "microfibra": /^microfib/, silicona: /^silicon/, neopreno: /^neopren/, "ecológico": /^(ecolog|eco$|rpet$|bamb|corch|cork|trigo|wheat|recicl|yute|fique|kraft|biodegrad|sostenib)/,
    "térmico": /^(termic|vacuum|cooler)/, "inalámbrico": /^(inalambr|wireless|bluetooth)/, bluetooth: /^bluetooth/, recargable: /^recargab/, plegable: /^(plegab|plegad)/, "sublimable": /^sublim/, stylus: /^(stylus|touch)/, antibacterial: /^antibact/,
  };
  const matOf = (w) => Object.keys(MATERIALES).find((m) => MATERIALES[m].test(w) && !(m === "ecológico" && /^(bamb|corch|cork|yute|fique)/.test(w)) && !(m === "inalámbrico" && /^bluetooth/.test(w)));
  const colOf = (w) => Object.keys(COLORES).find((c) => COLORES[c].test(w));

  // ocasiones: categorías del sitio, palabras en el nombre y tipos que las resuelven (en orden)
  const OCASIONES = [
    { l: "para la entrega de vehículos", q: /\b(entrega(s)? de(l)? (vehiculo|carro)s?|(carro|vehiculo) nuevo|entrega(s)?)\b/, cats: ["entrega"], t: [] },
    { l: "de seguridad en carretera", q: /\b(carretera|seguridad|emergencia|varad[oa]|despinch\w*)\b/, cats: ["carretera"], w: ["carretera", "emergencia", "security"], t: ["linterna", "botiquin"] },
    { l: "para el carro", q: /\b(carros?|autos?|automovil(es)?|vehiculos?|conductor(es)?|camioneta)\b/, cats: ["entrega", "carretera"], w: ["carro", "auto", "vehiculo", "car"], t: ["parasol", "aspiradora", "protector"], only: true },
    { l: "para sol y lluvia", q: /\b(lluvia|clima|invierno|sol)\b/, cats: ["paraguas"], t: ["paraguas", "impermeable"] },
    { l: "para viaje", q: /\b(viajes?|viajar|viajeros?|avion|vacaciones)\b/, w: ["viaje", "viajero"], t: ["maleta", "portapasaporte", "identificador", "cosmetiquera"] },
    { l: "de tecnología", q: /\b(tecnologi[ac]\w*|electronic\w*|gadgets?)\b/, cats: ["tecnologia"], t: ["powerbank", "audifonos", "parlante", "cargador", "usb", "mouse"] },
    { l: "para oficina", q: /\b(oficinas?|escritorios?|papeleria)\b/, w: ["escritorio", "oficina"], t: ["libreta", "boligrafo", "organizador", "notas", "mousepad", "agenda"] },
    { l: "ejecutivos", q: /\b(ejecutiv[oa]s?|gerentes?|vip|directiv[oa]s?|elegantes?|jefes?)\b/, cats: ["marroquineria"], w: ["ejecutivo", "ejecutiva", "business"], t: [] },
    { l: "de marroquinería", q: /\bmarroquineria\b/, cats: ["marroquineria"], t: ["billetera", "portadocumentos", "tarjetero"] },
    { l: "textiles", q: /\b(textil(es)?|ropa|prendas?)\b/, cats: ["vestuario"], t: ["camiseta", "chaqueta", "gorra"] },
    { l: "de litografía", q: /\b(litografia|impresos?|papeleria)\b/, cats: ["litografia"], t: ["libreta", "calendario"] },
    { l: "comestibles", q: /\b(comestibles?|comida|snacks?|comer)\b/, cats: ["comestibles"], t: ["dulce", "chocolate"] },
    { l: "para bebidas", q: /\b(bebidas?|hidratacion|tomar|cafe|tinto)\b/, cats: ["viaje"], w: ["cafe", "coffee"], t: ["mug", "termo", "vaso", "botella", "cafetera"] },
    { l: "para cocina y hogar", q: /\b(cocinas?|hogar|casa)\b/, w: ["cocina"], t: ["tabla", "cubiertos", "bbq", "sacacorchos", "portavasos", "bowl"] },
    { l: "deportivos", q: /\b(deportes?|deportiv[oa]s?|gimnasio|gym|ejercicio|ciclis\w*|futbol)\b/, w: ["deportivo", "deportiva", "deporte", "sport", "soccer", "bike"], t: ["yoga", "balon", "tula"] },
    { l: "para niños", q: /\b(nin[oa]s?|infantil(es)?|bebes?)\b/, w: ["kid", "kidz", "nino", "baby", "infantil"], t: ["crayola", "alcancia"] },
    { l: "para mujer", q: /\b(mujer(es)?|damas?|mama|madres?)\b/, w: ["queen"], t: ["cosmetiquera", "espejo", "manicure", "bolso"] },
    { l: "para hombre", q: /\b(hombres?|caballeros?|papa|padres?)\b/, t: ["herramienta", "bbq", "navaja", "licorera", "billetera"] },
    { l: "para Navidad y fin de año", q: /\b(navidad\w*|navideñ\w*|navidenos?|fin de ano|diciembre|aguinaldos?)\b/, w: ["navidad", "navideno", "navidena", "noel"], t: ["set"] },
    { l: "de bienestar", q: /\b(salud|bienestar|aseo|cuidado personal)\b/, t: ["botiquin", "masajeador", "gel", "cosmetiquera", "antiestres"] },
    { l: "económicos para entregas masivas", q: /\b(economic[oa]s?|barat[oa]s?|masiv[oa]s?|ferias?|eventos?|activacion(es)?)\b/, t: ["boligrafo", "llavero", "bolsa", "botella", "antiestres", "abanico"], mix: true },
  ];
  OCASIONES.forEach((o) => { o.ws = new Set((o.w || []).map(stem)); });

  const STOP = new Set(("que tienen tienes tiene tendran hay disponible disponibles quiero quisiera queria queremos busco buscando buscamos necesito necesitamos requiero " +
    "me nos muestra muestrame muestren mostrar mostrarme ensename ver veamos mira dame dar dan puedes puede podrias podrian pueden de la el los las lo le les un una uno unos unas " +
    "para por con y o u e en del al a es son sea sean ser seria opciones opcion modelo modelos productos producto articulo articulos algo algun alguna algunos algunas cosa cosas " +
    "sobre favor porfa porfavor hola buenas buenos buen buena bueno dia dias tardes tarde noches gracias cual cuales como tipo tipos clase referencia referencias ref codigo si no se " +
    "tambien mas menos muy pero otro otros otra otras su sus tu tus mi mis este esta estos estas ese esa eso esos esas aqui alli ahi tengan haya catalogo portafolio portafolios " +
    "personalizado personalizados personalizada personalizadas personalizar marcado marcados marcada marcar marca marcas logo logos empresa empresas cliente clientes regalo regalos regalar obsequio obsequios detalle detalles promocional promocionales " +
    "bonito bonita bonitos lindo lindos mejor mejores calidad cotizar cotizacion cotizacion cotizame precio precios valor vale valen cuesta cuestan costo costos cuanto cuanta cuantos cuantas " +
    "unidad unidades und uds persona personas equipo trabajadores empleados venden vende manejan maneja ofrecen ofrece tener ustedes usted color colores tono tamano capacidad solo solamente unicamente vardi grupo ip7 todos todas todo " +
    "omterra cm mm ml mls oz onzas litro litros lts lt gb mah pulgadas porque donde cuando ya aun asi bien ok vez aprox aproximadamente mil cien poner ponen pone ponerle hacen hacer hace pedido pedidos pedir traen trae llevan alguien minimo minima minimos demora demoran demorar tiempo tiempos envio envios envian enviar domicilio despacho despachan llega llegan grande pequeno pequena idea ideas recomienda recomiendas recomiendame recomendar sugieres sirve sirvan").split(" "));
  const STOPS = new Set([...STOP].map(stem));

  // ---------- capacidades ----------
  const sizes = (raw) => {
    const s = String(raw || "").toLowerCase().replace(/,(\d)/g, ".$1"), out = [];
    for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(mls?|cc|oz|onzas?|litros?|lts?|l|gb|mah|"|''|pulgadas?)(?![a-z])/g)) {
      let n = +m[1]; const u = m[2];
      if (u === "mah") out.push({ k: "mah", n: n < 100 ? n * 1000 : n });
      else if (u === "gb") out.push({ k: "gb", n });
      else if (/"|''|pulg/.test(u)) out.push({ k: "in", n });
      else out.push({ k: "ml", n: /^(ml|cc)/.test(u) ? n : /^(oz|onz)/.test(u) ? n * 29.57 : n * 1000 });
    }
    // "10.000 mah" escrito con punto de miles
    const mil = s.match(/(\d{1,3})\.(\d{3})\s*mah/); if (mil) return [...out.filter((x) => x.k !== "mah"), { k: "mah", n: +(mil[1] + mil[2]) }];
    return out;
  };
  const sizeTxt = (z) => z.k === "ml" ? (z.n >= 1000 ? `${+(z.n / 1000).toFixed(1)} litros` : `${Math.round(z.n)} ml`) : z.k === "in" ? `${z.n} pulgadas` : `${z.n.toLocaleString("es-CO")} ${z.k === "mah" ? "mAh" : "GB"}`;

  // ---------- índice ----------
  const CONN = new Set(["con", "para", "de", "del", "en", "tipo", "sin", "y"]);
  let INDEX = [], REFS = new Map(), WORDS = new Map(), DICT = [];
  const build = (items) => {
    INDEX = items; REFS = new Map(); WORDS = new Map();
    items.forEach((it) => {
      const clean = String(it.name).replace(/\((stock|ver |produc)[^)]*\)/gi, " ");
      it.t = toks(clean); it.tset = new Set(it.t);
      it.r = refKey(it.ref);
      it.words = norm(clean).split(" ");
      const tags = it.tags || [];
      it.tagT = new Set(tags.flatMap(toks)); it.extraT = new Set(toks(it.extra || ""));
      it.cols = new Set(); norm((it.colors || []).join(" ")).split(" ").forEach((w) => { const c = colOf(w); if (c) it.cols.add(c); });
      it.words.forEach((w) => { const c = colOf(w); if (c && c !== "café") it.cols.add(c); });
      it.mats = new Set();
      [...it.words, ...norm(tags.join(" ")).split(" "), ...(it.port ? [] : norm(it.extra).split(" "))].forEach((w) => Object.keys(MATERIALES).forEach((m) => { if (w && MATERIALES[m].test(w)) it.mats.add(m); }));
      const zn = sizes(it.name); it.sizes = [...zn, ...sizes(tags.join(" ")).filter((z) => !zn.some((y) => y.k === z.k))];
      // ¿qué ES el producto? puntaje por tipo: >=6 lo es; menos, solo lo menciona
      it.type = {};
      const found = scan(it.t, NAME_ALIAS);
      found.forEach((f, i) => {
        const C = CONCEPTS[f.id], before = found.slice(0, i).filter((g) => g.id !== f.id);
        const inSet = before.some((g) => g.id === "set"), others = before.filter((g) => g.id !== "set" && !C.rel.has(g.id));
        const conn = it.t.slice(0, f.at).some((w) => CONN.has(w));
        let s = conn ? 3 : f.at === 0 ? 11 : 10;
        if (inSet) s = 6;
        else if (others.length) s = conn ? 2 : 4;
        else if (before.length && conn) s = 3;
        if (C.any && s < 8) s = 8;
        if (f.plus) s -= 1; // "botella térmica" va después de "termo"
        it.type[f.id] = Math.max(it.type[f.id] || 0, s);
      });
      // sin tipo claro en el nombre ("Kaiser Stylus"): lo dice la subcategoría del portafolio
      if (!Object.values(it.type).some((s) => s >= 6)) tags.forEach((tag) => {
        const ids = [...new Set(scan(toks(tag), NAME_ALIAS).map((f) => f.id))].filter((x) => x !== "set");
        if (ids.length === 1) it.type[ids[0]] = Math.max(it.type[ids[0]] || 0, 7);
      });
      if (it.src === "kit") it.type.set = 12;
      it.main = Object.keys(it.type).sort((a, b) => it.type[b] - it.type[a])[0] || "";
      if (it.r) (REFS.get(it.r) || REFS.set(it.r, []).get(it.r)).push(it);
      it.t.forEach((w) => WORDS.set(w, (WORDS.get(w) || 0) + 1));
      if (it.src === "work") it.extraT.forEach((w) => WORDS.set(w, (WORDS.get(w) || 0) + 1));
    });
    // palabras hacia las que se corrigen los errores de escritura
    const d = new Set(); USER_ALIAS.forEach((a) => a.w.forEach((w) => w.length >= 4 && d.add(w)));
    ["rojo", "azul", "negro", "blanco", "verde", "amarillo", "naranja", "morado", "rosado", "dorado", "metalico", "ceramica", "plastico", "ecologico", "madera", "inalambrico", "recargable", "termico", "navidad", "tecnologia", "deportivo", "oficina", "ejecutivo", "carretera"].forEach((w) => d.add(stem(w)));
    DICT = [...d];
  };

  const dist = (a, b, max) => { // Damerau-Levenshtein
    if (Math.abs(a.length - b.length) > max) return 99;
    let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      }
      p2 = p; p = c;
    }
    return p[b.length];
  };
  const known = (w) => STOPS.has(w) || WORDS.has(w) || DICT.includes(w) || colOf(w) || matOf(w) || /\d/.test(w);
  const fix = (w) => {
    if (w.length < 4 || known(w)) return w;
    const max = w.length >= 7 ? 2 : 1; let best = null, bd = 99;
    DICT.forEach((d) => { if (d.length < 4) return; const x = dist(w, d, max) + (d[0] === w[0] ? 0 : 0.5); if (x < bd) { bd = x; best = d; } });
    return bd <= max ? best : w;
  };

  // ---------- entender la pregunta ----------
  const parse = (raw) => {
    const q0 = norm(raw), P = { raw, types: [], join: false, colors: [], mats: [], sizes: sizes(raw), occ: null, free: [], freeTxt: [], refs: [], badRef: null };
    if (!q0) return P;
    let words = q0.split(" ");
    // referencias: solo las que existen de verdad ("MU-355", "anf 007", "k103")
    const taken = new Set();
    for (let n = 3; n >= 1; n--) for (let i = 0; i + n <= words.length; i++) {
      if ([...Array(n).keys()].some((j) => taken.has(i + j))) continue;
      const part = words.slice(i, i + n), k = part.join("");
      if (!/\d/.test(k) || (n > 1 && STOP.has(part[0]))) continue;
      if (!/[a-z]/.test(k) && !(words.length === 1 || /^(ref|referencia|codigo)$/.test(words[i - 1] || ""))) continue;
      if (REFS.has(k)) { P.refs.push(k); for (let j = 0; j < n; j++) taken.add(i + j); }
    }
    words.forEach((w, i) => { // "XY-999" que no existe
      if (taken.has(i) || P.refs.length) return;
      const pair = /^[a-z]{1,4}$/.test(w) && !STOP.has(w) && !WORDS.has(stem(w)) && /^\d{2,5}$/.test(words[i + 1] || "") ? w + "-" + words[i + 1] : null;
      const solo = /^[a-z]{1,4}\d{2,5}[a-z]?$/.test(w) ? w : null;
      if (pair || solo) { P.badRef = (pair || solo).toUpperCase(); taken.add(i); if (pair) taken.add(i + 1); }
    });
    words = words.filter((_, i) => !taken.has(i));
    let t = words.map((w) => fix(stem(w)));
    P.fixed = words.map((w, i) => (t[i] !== stem(w) ? t[i] : null)).filter(Boolean);
    const q = words.map((w, i) => (t[i] !== stem(w) ? t[i] : w)).join(" ");
    const used = new Set();
    const f = scan(t, USER_ALIAS);
    f.forEach((x) => x.idx.forEach((i) => used.add(i)));
    // "termo rojo", "mug de cerámica": color y material
    words.forEach((w0, i) => {
      if (used.has(i)) return;
      const w = P.fixed.includes(t[i]) ? t[i] : w0, c = colOf(w), isCafe = c === "café" && /^cafe$/.test(w) && words[i - 1] !== "color" && !f.length;
      if (c && !isCafe && !(c === "café" && ["para", "de"].includes(words[i - 1]))) { if (!P.colors.includes(c)) P.colors.push(c); used.add(i); return; }
      const m = matOf(w); if (m) { if (!P.mats.includes(m)) P.mats.push(m); used.add(i); }
    });
    // "gorras y termos" = las dos; "estuche para gafas", "set de mugs" = la primera, que mencione la otra
    const ids = []; f.forEach((x) => { if (!ids.includes(x.id)) ids.push(x.id); });
    P.types = ids;
    if (f.length > 1) { const mid = words.slice(Math.max(...f[0].idx) + 1, f[1].at); P.join = mid.some((w) => /^(y|e|o|u)$/.test(w)) || /[,/]/.test(String(raw)); }
    const occ = OCASIONES.find((o) => o.q.test(q) && !(ids.length && o.l === "para el carro" && ids.some((x) => ["parasol", "protector", "aspiradora"].includes(x))));
    if (occ) { P.occ = occ; const g = new RegExp(occ.q.source, "g"); const rest = q.replace(g, " ").split(" "); words.forEach((w, i) => { if (!used.has(i) && !rest.includes(w) && !rest.includes(t[i])) used.add(i); }); }
    words.forEach((w, i) => { if (!used.has(i) && !STOP.has(w) && !STOPS.has(t[i]) && !/^\d+$/.test(w) && !/^\d+(mls?|cc|oz|lts?|l|gb|mah|cm)$/.test(w) && w.length > 1) { P.free.push(t[i]); P.freeTxt.push(t[i] !== stem(w) ? t[i] : w); } });
    P.hasNeed = !!(P.types.length || P.occ || P.refs.length || P.free.length || P.mats.length || P.colors.length || P.sizes.length);
    return P;
  };

  const hasWord = (it, w) => it.tset.has(w) || (it.src === "work" && it.extraT.has(w)) || (w.length >= 5 && it.t.some((x) => x.startsWith(w)));
  const boost = (it) => (it.src === "site" ? 3 : it.src === "new" ? 2 : it.src === "work" ? 1 : 0);
  // dentro del mismo puntaje alterna entre portafolios para dar variedad
  const order = (arr) => {
    const n = {}; arr.sort((a, b) => b.s - a.s);
    let last = null, c = {};
    arr.forEach((o) => { if (o.s !== last) { last = o.s; c = {}; } const k = o.it.src; c[k] = (c[k] || 0) + 1; o.i = c[k]; });
    return arr.sort((a, b) => b.s - a.s || a.i - b.i).map((o) => o.it);
  };
  const near = (it, z) => Math.min(...it.sizes.filter((x) => x.k === z.k).map((x) => Math.abs(x.n - z.n) / z.n), 9);

  // ---------- buscar ----------
  // devuelve { list, missed: lo que no se pudo cumplir, weak: solo hay productos que lo mencionan, freeHits }
  const search = (P, port) => {
    const pool = port ? INDEX.filter((it) => (port === "site" ? !it.port : it.port === port)) : INDEX;
    const R = { list: [], missed: [], weak: false, freeHits: 0 };
    if (P.refs.length) {
      const ex = pool.filter((it) => P.refs.includes(it.r));
      if (ex.length) { // la referencia y, después, productos del mismo tipo
        R.exact = ex.length; const m = ex[0].main;
        const sim = m ? pool.filter((it) => it.type[m] >= 10 && !ex.includes(it)).map((it) => ({ it, s: it.t.filter((w) => ex[0].tset.has(w)).length * 2 + boost(it) / 3 })) : [];
        R.list = [...ex, ...order(sim).slice(0, 9)]; return R;
      }
    }
    let cand;
    if (P.types.length) {
      const prim = (id) => pool.filter((it) => it.type[id] >= 6).map((it) => ({ it, s: it.type[id] + boost(it) }));
      if (P.join || P.types.length === 1) {
        const lists = P.types.map(prim);
        if (lists.length > 1) { // intercalar los tipos pedidos
          const os = lists.map(order), seen = new Set(), mix = [];
          for (let i = 0; i < Math.max(...os.map((o) => o.length)); i++) os.forEach((o) => { if (o[i] && !seen.has(o[i])) { seen.add(o[i]); mix.push(o[i]); } });
          cand = mix.map((it, i) => ({ it, s: 1000 - i }));
        } else cand = lists[0];
      } else {
        const [a, ...rest] = P.types;
        cand = prim(a).filter((o) => rest.some((b) => o.it.type[b]));
        if (!cand.length) { const b = prim(rest[0]).filter((o) => o.it.type[a]); cand = b.length ? b : prim(a); if (!b.length) R.missed.push(CONCEPTS[rest[0]].label); }
      }
      if (!cand.length) { cand = pool.filter((it) => it.main !== "antiestres" && P.types.some((id) => it.type[id])).map((it) => ({ it, s: Math.max(...P.types.map((id) => it.type[id] || 0)) + boost(it) })); R.weak = true; }
      if (P.types[0] === "set") cand.forEach((o) => { if (["boligrafo", "libreta", "termo", "mug", "sacacorchos", "vaso"].some((x) => o.it.type[x])) o.s += 2; if (o.it.type.herramienta) o.s -= 1; });
      if (P.occ) { const hit = (it) => (P.occ.cats || []).includes(it.cat) || it.t.some((w) => P.occ.ws.has(w)); cand.forEach((o) => { if (hit(o.it)) o.s += 6; }); }
    } else if (P.occ) {
      const o = P.occ, put = new Map(), add = (it, s) => put.set(it, Math.max(put.get(it) || 0, s));
      pool.forEach((it) => {
        if (it.src === "work" && o.cats) return;
        const named = it.t.some((w) => o.ws.has(w));
        if ((o.cats || []).includes(it.cat)) add(it, named ? 36 : 30);
        if (named) add(it, 24);
        o.t.forEach((id, i) => { if (it.type[id] >= 8) add(it, (o.mix ? 10 : 20 - i) - (id === "set" && it.type.herramienta ? 6 : 0)); });
      });
      cand = [...put].map(([it, s]) => ({ it, s: s + (it.src === "site" ? 2 : 0) }));
    } else if (P.free.length) {
      const sc = (it) => P.free.filter((w) => hasWord(it, w)).length;
      cand = pool.map((it) => ({ it, n: sc(it) })).filter((o) => o.n);
      const max = Math.max(0, ...cand.map((o) => o.n));
      if (max < P.free.length) R.missed.push(...P.freeTxt.filter((_, i) => !cand.some((o) => o.n === max && hasWord(o.it, P.free[i]))));
      cand = cand.filter((o) => o.n === max).map((o) => ({ it: o.it, s: (o.it.tset.has(P.free[0]) ? 4 : 0) + (o.it.t[0] === P.free[0] ? 3 : 0) + boost(o.it) }));
      R.freeHits = cand.length;
    } else cand = pool.filter((it) => it.src !== "work").map((it) => ({ it, s: boost(it) })); // solo color o material

    // filtros: si uno deja la lista vacía se omite y se avisa
    const filter = (test, label) => { const f = cand.filter((o) => test(o.it)); if (f.length) cand = f; else R.missed.push(label); };
    P.mats.forEach((m) => filter((it) => it.mats.has(m), m));
    P.sizes.forEach((z) => {
      const ok = cand.filter((o) => near(o.it, z) <= 0.12);
      if (ok.length) { cand = ok; cand.forEach((o) => { o.s += near(o.it, z) < 0.02 ? 4 : 0; }); } else R.missed.push(sizeTxt(z));
    });
    if (P.colors.length) filter((it) => P.colors.some((c) => it.cols.has(c)), P.colors.join(" o "));
    if ((P.types.length || P.occ) && P.free.length) { // "termo stanley", "gorra nissan"
      const n = (it) => P.free.filter((w) => hasWord(it, w)).length;
      cand.forEach((o) => { const k = n(o.it); if (k) { o.s += 2000 * k; R.freeHits++; } });
      if (!R.freeHits) R.missedFree = P.free.filter((w) => !WORDS.has(w)).length ? P.free : [];
    }
    R.list = order(cand);
    return R;
  };

  const label = (P) => {
    const b = P.types.length ? P.types.map((id) => CONCEPTS[id].label).join(P.join ? " y " : " · ") : P.occ ? "productos " + P.occ.l : P.freeTxt.length ? P.freeTxt.join(" ") : "productos";
    return b;
  };
  return { build, parse, search, label, sizeTxt, CONCEPTS, COLORES, norm, toks, refKey, get index() { return INDEX; } };
})();
