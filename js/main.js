// Los textos de las API se insertan como texto, nunca como HTML.
const $ = (s) => document.querySelector(s);
// Ayuda de ChatGPT Codex en la estructura, interfaz y consultas. Adaptación estática para Pages.
// textContent evita interpretar un título recibido como si fuera código HTML.
function node(tag, text) {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
}
const picks = [
  [
    "GTA VI",
    "Jason y Lucía recorren Vice City con un plan que depende de una sola cosa. Confiar el uno en el otro.",
    "Grand Theft Auto VI",
    "74%",
    "https://www.playstation.com/en-us/games/grand-theft-auto-vi/",
  ],
  [
    "FC 27",
    "Del túnel de vestuarios al último córner. Elige tu once y cambia el partido.",
    "FC 27",
    "31%",
    4080220,
  ],
  [
    "Cyberpunk 2077",
    "En Night City, un implante experimental convierte tu vida en una carrera contrarreloj.",
    "Cyberpunk 2077",
    "62%",
    1091500,
  ],
  [
    "Elden Ring",
    "Cruza la niebla y traza tu propia ruta por las Tierras Intermedias.",
    "Elden Ring",
    "50%",
    1245620,
  ],
  [
    "Red Dead II",
    "Arthur Morgan y su banda buscan una última salida en un Oeste que se desvanece.",
    "Red Dead Redemption 2",
    "65%",
    1174180,
  ],
];
let pos = 0,
  page = 1,
  query = "",
  request,
  favs = [];
try {
  favs = JSON.parse(localStorage.getItem("fase")) || [];
} catch {}
const input = $("#search input"),
  statusLine = $("#status"),
  panel = $("#panel"),
  dialog = $("dialog");
// Las capas se funden sin cambiar la altura del catálogo.
const hero = $("#hero"),
  pause = node("button", "");
hero.querySelector("aside").prepend(pause);
const layers = picks.map((game, i) => {
  const layer = node("div", "");
  layer.className = "cover";
  layer.style.backgroundImage = 'url("img/cover' + i + '.jpg")';
  layer.style.setProperty("--focus", game[3]);
  hero.prepend(layer);
  return layer;
});
let timer,
  start,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Reiniciar el temporizador al cambiar de juego evita saltos dobles. Respetamos la pausa y las pestañas ocultas.
function schedule() {
  clearTimeout(timer);
  pause.textContent = paused ? "▶" : "Ⅱ";
  pause.ariaLabel = paused ? "Reanudar portada" : "Pausar portada";
  if (!paused && !document.hidden && view.hidden)
    timer = setTimeout(() => slide(pos + 1), 4000);
}
function slide(i) {
  pos = (i + picks.length) % picks.length;
  layers.forEach((layer, j) => layer.classList.toggle("active", j === pos));
  const [title, caption] = picks[pos];
  $("h1").textContent = title;
  $("h1").classList.toggle("long", title.length > 10);
  $("#desc").textContent = caption;
  $("#num").textContent = "0" + (pos + 1) + " / 0" + picks.length;
  $("#explore").textContent = "Ver ficha ↗";
  schedule();
}
pause.onclick = () => {
  paused = !paused;
  schedule();
};
document.addEventListener("visibilitychange", schedule);
$("#next").onclick = () => slide(pos + 1);
$("#prev").onclick = () => slide(pos - 1);
hero.ontouchstart = (e) => {
  start = e.touches[0];
};
hero.ontouchend = (e) => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  if (
    Math.abs(dx) > 55 &&
    Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY)
  )
    slide(pos - Math.sign(dx));
  start = null;
};
hero.onclick = (e) => {
  if (!e.target.closest("aside")) detail(featured[pos]);
};
$("#close").onclick = () => dialog.close();
// Un formato común permite conservar favoritos aunque se cambie de catálogo.
// Del array de /deals usamos gameID para la ficha y dealID para el enlace de compra.
// La API envía savings como texto. Math.round lo convierte para ocultar descuentos redondeados a cero.
function normalize(x) {
  return {
    steam: x.steamAppID,
    id: "c" + x.gameID,
    title: x.title,
    image: x.thumb,
    backup: x.thumb,
    meta:
      x.salePrice +
      " USD" +
      (Math.round(x.savings) > 0 ? " · −" + Math.round(x.savings) + "%" : ""),
    info:
      "Precio habitual " +
      x.normalPrice +
      " USD · Steam " +
      (x.steamRatingCount > 0
        ? x.steamRatingPercent + "% de opiniones positivas"
        : "sin valoración"),
    url: "https://www.cheapshark.com/redirect?dealID=" + x.dealID,
  };
}
// Si falta el arte grande se prueba la miniatura original una sola vez.
function photo(g) {
  const img = node("img", "");
  img.alt = "Portada de " + g.title;
  img.loading = "lazy";
  img.onerror = () => {
    if (g.backup && img.src !== g.backup) img.src = g.backup;
    else img.hidden = true;
  };
  if (g.image) img.src = g.image;
  else img.hidden = true;
  return img;
}
// Cada ficha tiene su propia ruta y conserva el catálogo al volver.
const extras = [
  {
    id: 0,
    genres: ["Acción", "Aventura"],
    dev: ["Rockstar Games"],
    date: "19 NOV 2026",
    platforms: ["PS5", "Xbox Series X|S"],
    desc: "Un golpe fallido lleva a Jason y Lucía a recorrer Leonida. Más allá de las luces de Vice City, su alianza se pone a prueba entre los cayos, los pantanos y las carreteras del interior.",
    photos: [
      "https://blog.playstation.com/tachyon/2026/11/fc43cd44ef39d1697bb5bef1fca7d08e7f90c647.jpg",
      "https://i.ytimg.com/vi/QdBZY2fkU-0/maxresdefault.jpg",
      "https://i.ytimg.com/vi/VQRLujxTm3c/maxresdefault.jpg",
    ],
  },
  {
    id: 4080220,
    genres: ["Simuladores", "Deportes"],
    dev: ["EA CANADA", "EA Romania"],
    date: "24 SEP 2026",
    photos: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4080220/5adfa6a72f1ba6f269580d106ef6d6a760aa5119/ss_5adfa6a72f1ba6f269580d106ef6d6a760aa5119.1920x1080.jpg?t=1796407205",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4080220/a6dc5c0e33a2c9b174120be6f7caa26fc9aa8288/ss_a6dc5c0e33a2c9b174120be6f7caa26fc9aa8288.1920x1080.jpg?t=1796407205",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4080220/1a9117db4e8d864dbcee4c377aa12d832f6660c8/ss_1a9117db4e8d864dbcee4c377aa12d832f6660c8.1920x1080.jpg?t=1796407205",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4080220/8b060e82405b4c33c0fae74113d09a21d001e95a/ss_8b060e82405b4c33c0fae74113d09a21d001e95a.1920x1080.jpg?t=1796407205",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4080220/f390f1ffc3aad9710f5824b30868278e97213d38/ss_f390f1ffc3aad9710f5824b30868278e97213d38.1920x1080.jpg?t=1796407205",
    ],
    desc: "Lleva un equipo desde el vestuario hasta el césped. Puedes gestionar la plantilla en el modo Carrera o disputar partidos contra otros jugadores.",
    platforms: ["PC", "PS5", "Xbox Series X|S"],
  },
  {
    id: 1091500,
    genres: ["Rol"],
    dev: ["CD PROJEKT RED"],
    date: "9 DIC 2020",
    photos: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/ss_2f649b68d579bf87011487d29bc4ccbfdd97d34f.1920x1080.jpg?t=1794474878",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/900f9bda156599fcd235f08ffb64667f9baa1afe/ss_900f9bda156599fcd235f08ffb64667f9baa1afe.1920x1080.jpg?t=1794474878",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc/ss_f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc.1920x1080.jpg?t=1794474878",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/0ed9487e305983d60646ba163a3d8970efb6b347/ss_0ed9487e305983d60646ba163a3d8970efb6b347.1920x1080.jpg?t=1794474878",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/ss_0e64170751e1ae20ff8fdb7001a8892fd48260e7.1920x1080.jpg?t=1794474878",
    ],
    desc: "En el papel de V, explora los barrios de Night City. Personaliza tus implantes y decide cómo resolver cada encargo mientras Johnny Silverhand invade tus recuerdos.",
    platforms: ["PC", "PS5", "Xbox Series X|S", "PS4", "Xbox One"],
  },
  {
    id: 1245620,
    genres: ["Acción", "Rol"],
    dev: ["FromSoftware, Inc."],
    date: "24 FEB 2022",
    photos: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_943bf6fe62352757d9070c1d33e50b92fe8539f1.1920x1080.jpg?t=1790290043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_dcdac9e4b26ac0ee5248bfd2967d764fd00cdb42.1920x1080.jpg?t=1790290043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_3c41384a24d86dddd58a8f61db77f9dc0bfda8b5.1920x1080.jpg?t=1790290043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_e0316c76f8197405c1312d072b84331dd735d60b.1920x1080.jpg?t=1790290043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_ef61b771ee6b269b1f0cb484233e07a0bfb5f81b.1920x1080.jpg?t=1790290043",
    ],
    desc: "Un Sinluz vuelve a las Tierras Intermedias para reunir los fragmentos del Círculo de Elden. Explora a caballo, descubre mazmorras y combina armas y hechizos a tu manera.",
    platforms: ["PC", "PS5", "Xbox Series X|S", "PS4", "Xbox One"],
  },
  {
    id: 1174180,
    genres: ["Acción", "Aventura"],
    dev: ["Rockstar Games"],
    date: "5 DIC 2019",
    photos: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_66b553f4c209476d3e4ce25fa4714002cc914c4f.1920x1080.jpg?t=1759502961",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_bac60bacbf5da8945103648c08d27d5e202444ca.1920x1080.jpg?t=1759502961",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_668dafe477743f8b50b818d5bbfcec669e9ba93e.1920x1080.jpg?t=1759502961",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_4ce07ae360b166f0f650e9a895a3b4b7bf15e34f.1920x1080.jpg?t=1759502961",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_d1a8f5a69155c3186c65d1da90491fcfd43663d9.1920x1080.jpg?t=1759502961",
    ],
    desc: "En 1899, Arthur Morgan huye junto a la banda de Van der Linde después de un golpe fallido. Entre cacerías, atracos y días en el campamento, tendrás que decidir a quién ser leal.",
    platforms: ["PC", "PS5", "Xbox Series X|S", "PS4", "Xbox One"],
  },
];
const featured = picks.map(([name, , title, , id], i) => ({
  id: "f" + i,
  title,
  image: "img/cover" + i + ".jpg",
  meta: extras[i].genres.join(" · "),
  url: i ? "https://store.steampowered.com/app/" + id + "/" : id,
}));
const library = new Map(featured.map((g) => [g.id, g]));
const view = node("main", "");
view.id = "game";
view.hidden = true;
$("footer").before(view);
function detail(g) {
  library.set(g.id, g);
  try {
    sessionStorage.setItem("game-" + g.id, JSON.stringify(g));
  } catch {}
  history.pushState({ fase: true }, "", "#juego/" + g.id);
  route();
}
const trailers = [
  "https://www.youtube.com/watch?v=QdBZY2fkU-0",
  "https://video.akamai.steamstatic.com/store_trailers/4080220/1900282602/3682a522ac27a81f43ccbd532a56c76a1d3f2425/1790352546/hls_264_master.m3u8?t=1790353906",
  "https://video.akamai.steamstatic.com/store_trailers/1091500/1136043847/497f6a1915af565c36aadd2d360cc071a1ea621f/1792677578/hls_264_master.m3u8?t=1792682489",
  "https://video.akamai.steamstatic.com/store_trailers/1245620/443048/8b67f7510a29f884842f05a7e55ceb1e4c264d00/1750650456/hls_264_master.m3u8?t=1744748028",
  "https://video.akamai.steamstatic.com/store_trailers/1174180/254769/efa525d1de9a4d54e46083647659459113046baa/1750634263/hls_264_master.m3u8?t=1574881311",
];
extras.forEach((g, i) => (g.video = trailers[i]));
const permanentHome = $(".brand");
permanentHome.ariaLabel = "FASE · Inicio";
permanentHome.id = "permanentHome";
document.body.append(permanentHome);
permanentHome.onclick = (event) => {
  event.preventDefault();
  history.pushState(null, "", location.pathname + location.search);
  route();
  $("#home").click();
  slide(0);
};

// El desenfoque se limita al fondo, dejando intactos texto y controles.
function fadeCover() {
  const head = view.querySelector(".gameHead");
  if (view.hidden || !head) return;
  const amount = Math.min(1, Math.max(0, scrollY / head.offsetHeight));
  head.style.setProperty("--blur", amount * 17 + "px");
  head.style.setProperty("--alpha", 1 - amount * 0.88);
}
window.addEventListener("scroll", fadeCover, { passive: true });
// El fragmento #juego no llega al servidor. Pages siempre entrega index.html y aquí recuperamos la selección.
function route() {
  view.querySelector("video")?.pause();
  const id = location.hash.match(/^#juego\/([frc]\d+)$/)?.[1];
  let g = library.get(id);
  try {
    if (id && !g) g = JSON.parse(sessionStorage.getItem("game-" + id));
  } catch {}
  view.hidden = !g;
  $("main").hidden = !!g;
  $("header").hidden = !!g;
  document.title = g ? g.title + " — FASE" : "Fase — Radar de videojuegos";
  if (!g) {
    schedule();
    if ($("#saved").ariaPressed === "true") favorites();
    return;
  }
  clearTimeout(timer);
  window.scrollTo(0, 0);
  const save = node("button", ""),
    head = node("div", ""),
    content = node("section", "");
  head.className = "gameHead";
  const poster = node("img", "");
  poster.alt = "";
  poster.className = "panorama";
  poster.onload = () => {
    if (poster.naturalWidth >= 950) poster.classList.add("ready");
  };
  if (g.image) poster.src = g.image;
  const title = node("h1", g.title);
  const bar = node("div", "");
  bar.className = "row";
  bar.append(save);
  head.append(poster, bar, node("small", g.meta), title);
  view.replaceChildren(head, content);
  // El texto del botón refleja si el identificador aparece en la colección local.
  function label() {
    save.textContent = favs.some((f) => f.id === id)
      ? "★ Guardado"
      : "☆ Guardar";
  }
  label();
  save.onclick = () => {
    favs = favs.some((f) => f.id === id)
      ? favs.filter((f) => f.id !== id)
      : [g, ...favs];
    try {
      localStorage.setItem("fase", JSON.stringify(favs));
    } catch {}
    label();
  };
  const local = featured.findIndex(
    (f, i) =>
      f.id === id ||
      String(extras[i].id) === String(g.steam) ||
      f.title.toLowerCase() === g.title.toLowerCase(),
  );
  fadeCover();
  if (local >= 0) return display(content, g, extras[local]);
  if (String(g.steam) === "2479810")
    return display(content, g, {
      photos: [
        "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2479810/2fa64e158672ee4026a37d5d4fd6029972225c00/ss_2fa64e158672ee4026a37d5d4fd6029972225c00.1920x1080.jpg?t=1797530708",
        "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2479810/5e7aa829f4b6374289fb5048bca4e1840f851dc5/ss_5e7aa829f4b6374289fb5048bca4e1840f851dc5.1920x1080.jpg?t=1797530708",
        "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2479810/554761289ced02f8b33e1e7f6b89c470032c8def/ss_554761289ced02f8b33e1e7f6b89c470032c8def.1920x1080.jpg?t=1797530708",
        "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2479810/76b7460537ef52f21ebd95faa2dd769e54c2cace/ss_76b7460537ef52f21ebd95faa2dd769e54c2cace.1920x1080.jpg?t=1797530708",
        "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2479810/8e2d54f743a46e3e5eed4ee0ba5267d74f624fd3/ss_8e2d54f743a46e3e5eed4ee0ba5267d74f624fd3.1920x1080.jpg?t=1797530708",
        "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2479810/8fa7f3adb3b7d0252f157e0c9322c9d25c9f3ec9/ss_8fa7f3adb3b7d0252f157e0c9322c9d25c9f3ec9.1920x1080.jpg?t=1797530708",
        "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2479810/7968de28c22b0cdf6fefbad740969fe67afd7d8c/ss_7968de28c22b0cdf6fefbad740969fe67afd7d8c.1920x1080.jpg?t=1797530708",
      ],
      video:
        "https://video.akamai.steamstatic.com/store_trailers/2479810/1611628618/9909a8ddbca5938b363cae45bb661874631dc3f9/1796229888/hls_264_master.m3u8?t=1796301037",
      genres: [
        "Acción",
        "Multijugador masivo",
        "Simuladores",
        "Acceso anticipado",
      ],
      dev: ["MADFINGER Games, a.s."],
      date: "30 ABR 2024",
      desc: "En Lamang, cada incursión exige preparar el equipo, avanzar con tu escuadrón y encontrar una ruta de extracción. El combate táctico se desarrolla en un mundo abierto persistente.",
    });
  content.append(node("p", "Cargando ficha…"));
  // CheapShark identifica el juego con gameID, distinto del identificador de la oferta.
  showPrices(content, g);
}
// Una consulta de detalle permite comparar la oferta actual con el mínimo registrado.
async function showPrices(section, g) {
  const url = new URL("https://www.cheapshark.com/api/1.0/games");
  url.searchParams.set("id", g.id.slice(1));
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw Error();
    const data = await res.json();
    const low = data.cheapestPriceEver?.price;
    display(section, g, {
      desc: low
        ? "Precio mínimo registrado por CheapShark: " + low + " USD."
        : "Sin histórico de precios disponible.",
      platforms: ["PC"],
      photos: [g.image],
    });
  } catch {
    display(section, g, {});
  }
}
// El visor amplía cada captura. Los enlaces a tiendas se mantienen separados de la navegación.
function display(section, g, d) {
  if (!section.isConnected) return;
  const link = node("a", "Página oficial ↗");
  link.href = g.url;
  link.target = "_blank";
  link.rel = "noopener";
  section.replaceChildren(
    node("h2", "Sobre el juego"),
    node("p", d.desc || g.info || g.meta),
  );
  if (g.info && d.desc) section.append(node("p", g.info));
  const facts = node("dl", "");
  for (const [name, value] of Object.entries({
    Desarrollo: d.dev,
    Distribución: d.publisher,
    Lanzamiento: d.date,
    Géneros: d.genres,
    Plataformas: d.platforms,
    Metacritic: d.score,
  })) {
    if (!value || (!value.length && typeof value !== "number")) continue;
    const pair = node("div", "");
    pair.append(node("dt", name), node("dd", [value].flat().join(" · ")));
    facts.append(pair);
  }
  section.append(facts, link);
  const shots = [
    ...new Set(
      (d.photos?.length
        ? d.photos
        : g.photos?.length
          ? g.photos
          : [g.image, g.backup]
      ).filter(Boolean),
    ),
  ];
  const poster = view.querySelector(".panorama");
  if (d.photos?.length && g.steam) poster.src = shots[0];
  if (!d.desc)
    section.append(
      node(
        "p",
        "No se pudo cargar el histórico. Puedes consultar la oferta original.",
      ),
    );
  const info = node("div", ""),
    layout = node("div", "");
  info.className = "summary";
  layout.className = "gameLayout";
  info.append(...section.childNodes);
  layout.append(mediaViewer(g, shots, d.video), info);
  section.append(layout);
  // Primero juegos de géneros compartidos, después otros títulos del catálogo.
  const related = node("div", "");
  related.className = "related";
  const scores = new Map();
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const seen = new Set([clean(g.title)]);
  for (const item of library.values()) {
    if (item.id === g.id || seen.has(clean(item.title))) continue;
    seen.add(clean(item.title));
    const tags = extras[featured.indexOf(item)]?.genres || [item.info || ""];
    scores.set(
      item,
      (d.genres || []).filter((t) =>
        tags.some((tag) => tag.toLowerCase().includes(t.toLowerCase())),
      ).length,
    );
  }
  for (const item of [...scores.keys()]
    .sort((a, b) => scores.get(b) - scores.get(a))
    .slice(0, 6)) {
    const card = node("button", "");
    card.className = "card";
    card.append(photo(item), node("h3", item.title), node("p", item.meta));
    card.onclick = () => detail(item);
    preview(card, item);
    related.append(card);
  }
  section.append(node("h2", "Juegos recomendados"), related);
}
// La vista previa se cancela al retirar el puntero y no modifica la cuadrícula.
const focusLayer = node("div", "");
focusLayer.className = "focusLayer";
focusLayer.setAttribute("aria-hidden", "true");
document.body.append(focusLayer);
let dismissPreview;
for (const event of ["resize", "blur", "hashchange"])
  window.addEventListener(event, () => dismissPreview?.());
window.addEventListener(
  "scroll",
  () => {
    if (focusLayer.classList.contains("open")) dismissPreview?.();
  },
  { passive: true },
);
function preview(card, g) {
  let delay;
  const d = extras[featured.indexOf(g)];
  const cancel = () => {
    clearTimeout(delay);
    if (dismissPreview === cancel) {
      focusLayer.classList.remove("open");
      dismissPreview = null;
    }
  };
  card.onpointerenter = (e) => {
    if (e.pointerType !== "mouse") return;
    dismissPreview?.();
    dismissPreview = cancel;
    delay = setTimeout(() => {
      if (!card.matches(":hover") || !card.isConnected) return;
      const rect = card.getBoundingClientRect();
      const panel = node("div", ""),
        copy = node("div", "");
      panel.className = "focusCard";
      const art = card.querySelector("img").cloneNode();
      art.loading = "eager";
      copy.append(node("h3", g.title), node("small", g.meta));
      if (d) {
        copy.append(node("p", d.dev.join(", ") + "  ·  " + d.date));
        for (const platform of d.platforms) copy.append(node("span", platform));
      } else if (g.info) copy.append(node("p", g.info));
      panel.append(art, copy);
      panel.style.width = Math.min(rect.width * 1.17, innerWidth - 40) + "px";
      focusLayer.replaceChildren(panel);
      const fit = (center, size, limit) =>
        Math.max(16, Math.min(center - size / 2, limit - size - 16)) + "px";
      panel.style.left = fit(
        rect.left + rect.width / 2,
        panel.offsetWidth,
        innerWidth,
      );
      panel.style.top = fit(
        rect.top + rect.height / 2,
        panel.offsetHeight,
        innerHeight,
      );
      focusLayer.classList.add("open");
    }, 1500);
  };
  card.onpointerleave = card.onpointerdown = cancel;
}
// La posición cero corresponde al tráiler. Las flechas recorren las capturas posteriores.
function mediaViewer(g, shots, videoURL) {
  const box = node("div", ""),
    frame = node("img", ""),
    prev = node("button", "‹"),
    next = node("button", "›"),
    play = node("button", "▶"),
    counter = node("span", ""),
    video = node("video", "");
  box.className = "reel";
  video.controls = true;
  video.playsInline = true;
  prev.ariaLabel = "Anterior";
  next.ariaLabel = "Siguiente";
  play.className = "play";
  let i = 0;
  const external = videoURL?.includes("youtube.com")
    ? videoURL
    : g.steam
      ? "https://store.steampowered.com/app/" + g.steam + "/"
      : g.url;
  const fallback = node(
    "a",
    videoURL ? "Ver tráiler en origen ↗" : "Buscar tráiler ↗",
  );
  fallback.href = videoURL
    ? external
    : "https://www.youtube.com/results?search_query=" +
      encodeURIComponent(g.title + " official trailer");
  fallback.target = "_blank";
  fallback.rel = "noopener";
  // Detener el audio antes de cambiar de imagen.
  function stop() {
    video.pause();
    video.hidden = true;
    box.classList.remove("watching");
  }
  // El índice cero abre el vídeo y las fotos comienzan en uno.
  function update() {
    stop();
    const src = i ? shots[i - 1] : shots[0] || g.image;
    frame.alt = g.title + (i ? " · Captura " + i : " · Tráiler");
    if (src) frame.src = src;
    counter.textContent = i
      ? i + " / " + shots.length
      : videoURL
        ? "TRÁILER"
        : "VÍDEO EXTERNO";
    play.hidden = !!i || !videoURL;
    play.ariaLabel = "Reproducir tráiler";
    fallback.hidden = !!i || !!videoURL;
    prev.hidden = next.hidden = !shots.length;
    box.classList.toggle("running", i > 0);
  }
  // El módulo conecta la última imagen con la primera.
  function move(delta) {
    i = (i + delta + shots.length + 1) % (shots.length + 1);
    update();
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  frame.onclick = () => {
    if (!i) return videoURL ? play.click() : fallback.click();
    panel.replaceChildren(frame.cloneNode());
    dialog.classList.add("viewer");
    dialog.showModal();
  };
  // Cuando el navegador no puede decodificar HLS, se ofrece la fuente externa.
  function fail() {
    stop();
    play.hidden = true;
    fallback.hidden = false;
  }
  video.onended = () => move(1);
  video.onerror = fail;
  play.onclick = () => {
    if (
      videoURL.includes("youtube.com") ||
      (!videoURL.includes(".mp4") &&
        !video.canPlayType("application/vnd.apple.mpegurl"))
    )
      return fallback.click();
    video.hidden = false;
    box.classList.add("watching");
    video.src = videoURL;
    video.play().catch(() => {
      if (!video.hidden) fail();
    });
  };
  const exit = node("button", "×");
  exit.ariaLabel = "Volver al visor";
  exit.className = "exitVideo";
  exit.onclick = stop;
  box.append(frame, prev, play, next, counter, video, exit, fallback);
  update();
  return box;
}
window.addEventListener("hashchange", route);
// Las tarjetas son botones para poder abrirlas desde el teclado.
function render(list) {
  for (const g of list) {
    library.set(g.id, g);
    const b = node("button", "");
    b.className = "card";
    b.append(photo(g), node("h3", g.title), node("p", g.meta));
    b.onclick = () => detail(g);
    preview(b, g);
    $("#grid").append(b);
  }
}
// Al cambiar de lista se cancela la petición pendiente para que no borre los favoritos.
function reset(saved) {
  request?.abort();
  $("#saved").ariaPressed = String(saved);
  $("#grid").replaceChildren();
  $("#more").hidden = true;
  $("#label").textContent = saved ? "TU BIBLIOTECA" : "STEAM / CHEAPSHARK";
  $("#heading").textContent = saved
    ? "Favoritos"
    : query
      ? "Resultados"
      : "Radar de ofertas";
}
// La colección se reconstruye con los datos del navegador incluso si la API falla.
function favorites() {
  reset(true);
  render(favs);
  statusLine.textContent = favs.length
    ? ""
    : "Abre un juego para guardarlo aquí.";
  $("#catalog").scrollIntoView();
}
// CheapShark devuelve un array desde la página 0. Cada página contiene hasta 12 ofertas.
// Al cancelar la búsqueda anterior evitamos mezclar respuestas si la red va lenta.
async function load(first = true) {
  if (first) {
    page = 1;
    reset(false);
  }
  request = new AbortController();
  const signal = request.signal;
  const url = new URL("https://www.cheapshark.com/api/1.0/deals");
  url.search = new URLSearchParams({
    storeID: 1,
    pageNumber: page - 1,
    pageSize: 12,
    title: query,
  });
  if (!query) url.searchParams.delete("title");
  statusLine.textContent = "Cargando…";
  $("#more").hidden = true;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
    if (!res.ok) throw Error(res.status);
    const data = await res.json();
    if (signal.aborted) return;
    const games = data;
    render(games.map(normalize));
    statusLine.textContent = games.length
      ? ""
      : first
        ? "Sin resultados. Prueba otro título."
        : "Fin del catálogo.";
    $("#more").hidden = games.length < 12;
    page++;
  } catch (err) {
    if (signal.aborted) return;
    statusLine.textContent = "No se pudo conectar. ";
    const retry = node("button", "Reintentar");
    retry.onclick = () => load(first);
    statusLine.append(retry);
  }
}
$("#search").onsubmit = (e) => {
  e.preventDefault();
  query = input.value.trim();
  load();
  $("#catalog").scrollIntoView();
};
$("#more").onclick = () => load(false);
$("#saved").onclick = favorites;
$("#find").onclick = () => {
  $("#catalog").scrollIntoView();
  input.focus();
};
$("#home").onclick = () => {
  input.value = query = "";
  load();
  window.scrollTo(0, 0);
};

slide(0);
load();
route();
