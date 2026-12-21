import { samples } from "./samples.js";
import {
  blank,
  devices,
  normalize,
  ingredient,
  scaled,
  extract,
  fromStructured,
  validRecipe,
} from "./recipe.js";
import { categories, cloudImport, CloudError, smallPhoto, captureForCloud, guessCategory } from "./cloud.js";
const key = "mijote.carnet.v1",
  $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const icon = (n, size = 18) =>
  `<i data-lucide="${n}" width="${size}" height="${size}" aria-hidden="true"></i>`;
const safeUrl = (s) => {
  try {
    const u = new URL(s);
    return ["https:", "http:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
};
const photo = (s) =>
  /^\/assets\/[\w-]+\.jpg$/.test(s) ? "." + s
  : /^data:image\/(?:jpeg|png|webp);base64,[\w+/=]+$/.test(s || "") ? s
  : safeUrl(s);
const icons = () =>
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.7 } });
const display = (r) => r.title || "Recette sans titre";
const names = {
  home: "Mes recettes",
  favorites: "Mes favoris",
  import: "Importer",
  backup: "Sauvegardes",
  recipe: "Fiche recette",
  review: "Vérification",
  cook: "Mode cuisine",
};
let library = [],
  storageError = "",
  unreadable = false;
try {
  const raw = localStorage.getItem(key);
  library = raw === null ? structuredClone(samples) : JSON.parse(raw);
  if (!Array.isArray(library) || !library.every(validRecipe)) throw Error();
} catch {
  library = [];
  unreadable = true;
  storageError =
    "Le carnet local est illisible. Vous pouvez le restaurer depuis Sauvegardes.";
}
let view = "home",
  rid = "",
  query = "",
  filter = "",
  cat = "",
  slide = 0,
  drawer = false,
  mode = "link",
  link = "",
  pasted = "",
  files = [],
  fallback = "",
  status = "",
  busy = false,
  draft = null,
  originType = "",
  portions = 0,
  step = 0,
  task = 0,
  confirmRestore = null,
  checked = new Set();
let notices;
let dupWarned = ""; // id de la fiche pour laquelle on a déjà signalé un doublon
function toast(s) {
  $("#notice").textContent = s;
  $("#notice").classList.add("on");
  clearTimeout(notices);
  notices = setTimeout(() => $("#notice").classList.remove("on"), 4300);
}
function persist(next, restore = false) {
  try {
    if (unreadable && !restore) throw Error("corrupt");
    localStorage.setItem(key, JSON.stringify(next));
    library = next;
    unreadable = false;
    storageError = "";
    return true;
  } catch (e) {
    toast(
      e.message === "corrupt"
        ? "Restaurez d’abord votre sauvegarde pour protéger le carnet local."
        : "Enregistrement impossible. Vérifiez l’espace disponible sur cet appareil.",
    );
    return false;
  }
}
function route(name, id = "") {
  const h = "#/" + name + (id ? "/" + encodeURIComponent(id) : "");
  if (location.hash === h) readRoute();
  else location.hash = h;
}
function openSharedImport() {
  const fields = new URLSearchParams(location.hash.slice("#partage?".length));
  const text = (fields.get("text") || "").trim();
  const title = (fields.get("title") || "").trim();
  // Chrome can put the URL in its own field. Instagram often includes it in the text.
  const rawUrl = (fields.get("url") || "").trim();
  const sharedLink = safeUrl(rawUrl);
  const token = (text + "\n" + title).match(/https?:\/\/[^\s<>"«»]+/i)?.[0] || "";
  let candidate = token.replace(/[.,;!:?]+$/, "");
  while (candidate.endsWith(")") && candidate.split(")").length > candidate.split("(").length)
    candidate = candidate.slice(0, -1);
  task++;
  busy = false;
  clearImport();
  link = sharedLink || safeUrl(candidate);
  const withoutLink = (value) => link ? value.replace(sharedLink ? rawUrl : candidate, "").trim() : value;
  pasted = [...new Set([withoutLink(title), withoutLink(text)].filter(Boolean))].join("\n");
  mode = link ? "link" : pasted ? "text" : "link";
  // Consume the share once. Reloading or navigating back must not start a second import.
  history.replaceState(null, "", "./#/import");
  readRoute();
  if (link || pasted) runImport();
  else toast("Le partage est vide. Collez le lien ou le texte de la recette.");
}

function readRoute() {
  if (location.hash.startsWith("#partage?")) {
    openSharedImport();
    return;
  }
  let [, v, id] = location.hash.split("/");
  try {
    rid = decodeURIComponent(id || "");
  } catch {
    rid = "";
  }
  view = names[v] ? v : "home";
  if (view === "review" && !draft) view = "import";
  if (["recipe", "cook"].includes(view) && !current()) view = "home";
  if (view === "recipe") {
    portions = Number(current().servings);
    checked.clear();
  }
  if (view === "cook") step = 0;
  if (view !== "import") {
    task++;
    busy = false;
    status = "";
  }
  drawer = false;
  render();
  window.scrollTo(0, 0);
}
function current() {
  return library.find((r) => r.id === rid);
}
const nav = (id, ic, label) =>
  `<button class="nav ${view === id || (id === "home" && ["recipe", "cook"].includes(view)) || (id === "import" && view === "review") ? "active" : ""}" data-go="${id}">${icon(ic, 20)}<span>${label}</span></button>`;
const tabOptions = {
  home: ["book-open", "Recettes"],
  favorites: ["heart", "Favoris"],
  import: ["square-plus", "Importer"],
  capture: ["scan-line", "Capture"],
  text: ["type", "Texte"],
  backup: ["archive", "Sauvegardes"],
};
const tabKey = "mijote.onglets.v1";
function defaultTabs() {
  return ["home", "favorites", "import"].map(id => ({id, label: tabOptions[id][1]}));
}
function loadTabs() {
  try {
    const saved = JSON.parse(localStorage.getItem(tabKey));
    if (Array.isArray(saved) && saved.length && saved.length <= 4 &&
        saved.every(t => Object.hasOwn(tabOptions, t.id) && typeof t.label === "string" && t.label.trim()) &&
        new Set(saved.map(t => t.id)).size === saved.length) return saved;
  } catch {}
  return defaultTabs();
}
let tabs = loadTabs();
let tabDraft;
function bottomNav() {
  const selected = view === "import" ? (mode === "link" ? "import" : mode) : view;
  return `<nav class="bottomnav" aria-label="Raccourcis">${tabs.map(({id, label}) =>
    `<button data-shortcut="${id}" ${selected === id ? 'aria-current="page"' : ""}>${icon(tabOptions[id][0], 21)}<span>${esc(label)}</span></button>`
  ).join("")}<button data-act="customize" aria-label="Personnaliser les onglets">${icon("sliders-horizontal", 21)}<span>Onglets</span></button></nav>`;
}
function editTabs() {
  const dialog = $("#tabeditor");
  const available = Object.keys(tabOptions).filter(id => !tabDraft.some(t => t.id === id));
  dialog.innerHTML = `<h2 id="tabheading">Mes onglets</h2>
    <p class="muted">4 raccourcis au plus.</p>
    ${tabDraft.map(({id,label}, i) => `<div class="tabrow">
      <label>${tabOptions[id][1]}<input maxlength="14" data-label="${i}" value="${esc(label)}"></label>
      <button class="iconbtn" data-move="${i}" aria-label="Monter ${tabOptions[id][1]}" ${i ? "" : "disabled"}>${icon("arrow-up")}</button>
      <button class="iconbtn" data-drop="${i}" aria-label="Retirer ${tabOptions[id][1]}" ${tabDraft.length === 1 ? "disabled" : ""}>${icon("x")}</button>
    </div>`).join("")}
    ${tabDraft.length < 4 ? `<div class="actions">${available.map(id => `<button class="secondary" data-addtab="${id}">${icon("plus",15)}${tabOptions[id][1]}</button>`).join("")}</div>` : ""}
    <div class="actions"><button class="primary" data-act="savetabs">Enregistrer</button><button class="secondary" data-act="closetabs">Annuler</button></div>`;
  icons();
  if (!dialog.open) dialog.showModal();
}
function startPastedLink(value) {
  if (busy) return;
  const url = value.trim();
  if (!/^https?:\/\/\S+$/i.test(url) || !safeUrl(url)) {
    toast("Collez une adresse complète commençant par https:// ou http://.");
    return;
  }
  if (view !== "import") {
    clearImport();
    history.pushState(null, "", "#/import");
    readRoute();
  }
  link = url;
  runImport();
}
document.addEventListener("paste", event => {
  if (!["quicklink", "link"].includes(event.target.id)) return;
  const value = event.clipboardData?.getData("text/plain");
  if (!value) return;
  event.preventDefault();
  startPastedLink(value);
});
document.addEventListener("keydown", event => {
  if (event.key === "Enter" && ["quicklink", "link"].includes(event.target.id)) {
    event.preventDefault();
    startPastedLink(event.target.value);
  }
});

const brand = `<span class="brandicon">${icon("cooking-pot", 27)}</span><span class="wordmark">Core Memory Meals<span>.</span></span>`;
// Keep the glass canvas and the original shortcut controls between screens.
function syncShortcuts(reset = false) {
  let bar = document.querySelector("nav.bottomnav");
  if (reset) { bar?.remove(); bar = null; }
  const fresh = !bar;
  if (fresh) {
    document.body.insertAdjacentHTML("beforeend", bottomNav());
    bar = document.querySelector("nav.bottomnav");
  }
  bar.hidden = view === "cook";
  const active = view === "import" ? (mode === "link" ? "import" : mode) : view;
  for (const b of bar.querySelectorAll("[data-shortcut]")) {
    if (b.dataset.shortcut === active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  icons();
  if (fresh) {
    // Lucide must not replace the elements tracked by Flow on subsequent renders.
    bar.querySelectorAll("svg[data-lucide]").forEach(svg => svg.removeAttribute("data-lucide"));
    document.dispatchEvent(new Event("flowrecipes"));
  }
}
function render() {
  document.title = (names[view] || "Mes recettes") + " · Core Memory Meals";
  $("#shell").innerHTML =
    `<div class="mobilebar"><a href="../../" style="color:inherit;font-size:14px;text-decoration:none;font-weight:600;display:flex;align-items:center;gap:8px"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg> Dashboard</a><button data-go="home" class="brand" style="font-size:13px">Recettes</button><button class="iconbtn" data-act="menu" aria-label="Ouvrir le menu">${icon("menu", 22)}</button></div>
 ${drawer ? '<button class="scrim" data-act="menu" aria-label="Fermer le menu"></button>' : ""}
 <aside class="${drawer ? "opened" : ""}"><button data-go="home" class="brand">${brand}</button><div class="navblock"><a class="nav" style="text-decoration:none" href="../../"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg> Dashboard</a><div class="caption navtitle">MON CARNET</div>${nav("home", "book-open", "Mes recettes")}${nav("favorites", "heart", "Mes favoris")}${nav("import", "square-plus", "Importer")}</div><div class="navblock lower"><div class="caption navtitle">PRÉFÉRENCES</div>${nav("backup", "archive", "Sauvegardes")}</div><div class="local"><span class="deviceicon">${icon("smartphone", 20)}</span><div><b>Mon carnet personnel</b><small>Stocké sur cet appareil</small></div></div></aside>
 <main><header class="topbar"><span>${icon("notebook-text", 16)} Mon espace ${icon("chevron-right", 13)} <b>${names[view]}</b></span><span class="private"><i></i>Carnet privé</span></header><div id="content" tabindex="-1">${storageError ? `<div class="alert">${esc(storageError)}</div>` : ""}${screen()}</div></main>

  <dialog id="tabeditor" aria-labelledby="tabheading"></dialog>`;
  syncShortcuts();
  if (view === "review") warnings();
}
function screen() {
  switch (view) {
    case "home":
    case "favorites":
      return libraryPage();
    case "import":
      return importPage();
    case "review":
      return reviewPage();
    case "backup":
      return backupPage();
    case "recipe":
      return recipePage();
    case "cook":
      return cookPage();
  }
}
function heading(title, sub, actions = "") {
  return `<div class="head"><div><h1>${esc(title)}</h1></div>${actions}</div>`;
}
const importBtn = `<button class="primary" data-act="newimport">${icon("plus", 19)}Importer une recette</button>`;
function duration(r) {
  const times = [r.prep, r.cook].filter(Boolean);
  if (times.length === 2 && times.every((t) => /^\d+ min$/.test(t)))
    return parseInt(times[0]) + parseInt(times[1]) + " min";
  return times.join(" + ");
}
function libraryPage() {
  const fav = view === "favorites",
    collection = fav ? library.filter((r) => r.favorite) : library;
  const featured = library
    .filter((r) => photo(r.photo))
    .sort((a, b) => Number(b.id === "farfalle") - Number(a.id === "farfalle"));
  const r = featured[slide % featured.length];
  return (
    heading(
      fav ? "Mes favoris" : "Mes recettes",
      fav
        ? "Les recettes que vous aimez retrouver."
        : "Vos trouvailles gourmandes, réunies dans un seul carnet.",
      importBtn,
    ) +
    (!fav ? `<div class="quickimport">${icon("link",18)}<input type="url" id="quicklink" aria-label="Coller un lien de recette" placeholder="Collez un lien de recette…" enterkeyhint="go"><button data-act="pasteurl">${icon("clipboard",16)}Coller</button></div>` : "") +
    (!fav && r
      ? `<section class="hero"><img class="heroimg" src="${esc(photo(r.photo))}" alt=""><div class="heroshade"></div><div class="herocontent"><span class="heroeyebrow">${icon("sparkles", 15)} À LA UNE</span><h2>${esc(display(r))}</h2><div class="herometa">${duration(r) ? icon("clock-3", 15) + " " + esc(duration(r)) : ""}${duration(r) && r.servings ? "<i></i>" : ""}${r.servings ? icon("users", 16) + " " + esc(r.servings) + " portions" : ""}</div><button class="herobtn" data-open="${esc(r.id)}">Voir la recette ${icon("arrow-right", 16)}</button></div>${featured.length > 1 ? `<div class="heronav"><button data-act="backslide" aria-label="Suggestion précédente">${icon("chevron-left", 16)}</button><button data-act="nextslide" aria-label="Suggestion suivante">${icon("chevron-right", 16)}</button></div>` : ""}</section>`
      : "") +
    `<section><div class="collecthead"><div class="collecttitle"><h2>${fav ? "Recettes favorites" : "Ma collection"}</h2><span class="count">${collection.length}</span></div><label class="search">${icon("search", 17)}<input id="search" value="${esc(query)}" placeholder="Rechercher une recette…" aria-label="Rechercher par nom ou ingrédient"></label></div>
 <div class="chips" aria-label="Filtrer par catégorie">${["", ...categories.filter((c) => collection.some((r) => (r.category || "Plat principal") === c)), ...new Set(collection.map((r) => r.category).filter((c) => c && !categories.includes(c)))]
   .map((c) => `<button class="chip ${cat === c ? "chosen" : ""}" data-cat="${esc(c)}" aria-pressed="${cat === c}">${c ? esc(c) : icon("layout-grid", 15) + "Toutes"}</button>`)
   .join("")}<label class="chip more ${filter ? "chosen" : ""}">${icon("cooking-pot", 15)}<select aria-label="Filtrer par appareil" id="otherfilter"><option value="">Appareil</option>${[
   ...new Set([...devices, ...library.flatMap((r) => r.equipment)]),
 ]
   .filter(Boolean)
   .map((d) => `<option ${filter === d ? "selected" : ""}>${esc(d)}</option>`)
   .join("")}</select></label></div><div id="cards">${cards(collection)}</div></section>`
  );
}
function cards(collection) {
  const term = normalize(query.trim()),
    list = collection.filter(
      (r) =>
        (!filter || r.equipment.includes(filter)) &&
        (!cat || (r.category || "Plat principal") === cat) &&
        normalize([r.title, r.category, ...r.ingredients].join(" ")).includes(term),
    );
  if (!list.length)
    return `<div class="empty">${icon(view === "favorites" ? "heart" : "book-open", 35)}<h3>${query || filter || cat ? "Aucune recette trouvée" : view === "favorites" ? "Vos favoris vous attendent ici" : "Votre carnet est prêt"}</h3><p>${query || filter || cat ? "" : view === "favorites" ? "Touchez ♥ sur une recette." : ""}</p>${query || filter || cat ? '<button class="secondary" data-act="clear">Effacer les filtres</button>' : view === "home" ? importBtn : ""}</div>`;
  return `<div class="grid">${list.map((r) => `<article class="card"><button class="cardlink" data-open="${esc(r.id)}"><div class="cardvisual"><div class="placeholder">${icon("cooking-pot", 38)}</div>${photo(r.photo) ? `<img src="${esc(photo(r.photo))}" alt="" loading="lazy">` : ""}${duration(r) ? `<span class="time">${icon("clock-3", 13)}${esc(duration(r))}</span>` : ""}</div><div class="cardbody"><span class="caption cat">${esc(r.category || "Recette")}</span><h3>${esc(display(r))}</h3><div class="cardmeta">${r.servings ? `${icon("users", 14)}${esc(r.servings)} portions` : ""}${r.servings && r.equipment.length ? "<i></i>" : ""}${esc(r.equipment[0] || "")}</div></div></button><button class="heart ${r.favorite ? "liked" : ""}" data-heart="${esc(r.id)}" aria-pressed="${r.favorite}" aria-label="${r.favorite ? "Retirer des" : "Ajouter aux"} favoris : ${esc(display(r))}">${icon("heart", 17)}</button></article>`).join("")}</div>`;
}
function importPage() {
  return (
    heading(
      "Importer une recette",
      "Choisissez la source de votre prochaine recette.",
    ) +
    `<section class="panel formpanel"><div class="tabs">${[
      ["link", "link", "Lien"],
      ["capture", "scan-line", "Capture"],
      ["text", "type", "Texte"],
    ]
      .map(
        ([id, i, n]) =>
          `<button data-mode="${id}" class="${mode === id ? "sel" : ""}" ${busy ? "disabled" : ""}>${icon(i)}${n}</button>`,
      )
      .join("")}</div>
 ${
   mode === "link"
     ? `<h2>Depuis un lien</h2><label class="field">Adresse de la recette<input id="link" type="url" placeholder="https://…" value="${esc(link)}" ${busy ? "disabled" : ""}></label>`
     : `<h2>${mode === "capture" ? "Depuis des captures" : "Depuis un texte"}</h2>${link ? `<p class="origin">${icon("link", 15)} Lien conservé · ${esc(link)}</p>` : ""}
 ${
   mode === "text"
     ? `<label class="field">Légende ou texte de la recette<textarea id="pasted" rows="9" placeholder="Collez ici le titre, les ingrédients et les étapes…">${esc(pasted)}</textarea></label>`
     : `<p class="muted">Dans l’ordre de lecture.</p><div class="actions"><label class="secondary filebtn">${icon("images")}Ajouter des captures<input type="file" id="images" accept="image/*" multiple ${busy ? "disabled" : ""}></label><label class="secondary filebtn">${icon("camera")}Prendre une photo<input type="file" id="camera" accept="image/*" capture="environment" ${busy ? "disabled" : ""}></label></div><ol class="files">${files.map((f, i) => `<li><span>${esc(f.name)}</span><button class="iconbtn" data-up="${i}" aria-label="Monter l’image ${i + 1}" ${busy || !i ? "disabled" : ""}>${icon("arrow-up", 16)}</button><button class="iconbtn" data-remove="${i}" aria-label="Retirer l’image ${i + 1}" ${busy ? "disabled" : ""}>${icon("x", 16)}</button></li>`).join("")}</ol>`
 }`
 }
 ${fallback ? `<div class="alert" role="alert"><b>Import à compléter</b><p>${esc(fallback)}</p>${mode === "link" ? '<div class="actions"><button class="secondary" data-mode="capture">Importer des captures</button><button class="secondary" data-mode="text">Coller la légende</button></div>' : ""}</div>` : ""}
 <div class="formfoot"><button class="primary" data-act="extract" ${busy ? "disabled" : ""}>${icon(busy ? "loader-circle" : "scan-text")}${busy ? "Lecture en cours…" : "Extraire la recette"}</button><span role="status">${esc(status)}</span></div></section>`
  );
}
async function api(path, body, type, signal) {
  if (location.pathname.endsWith("/public/") || location.pathname.endsWith("/public/index.html")) {
    const { importInBrowser } = await import("./pages.js");
    return importInBrowser(path, body, signal);
  }
  const res = await fetch("./api/" + path, {
    method: "POST",
    headers: { "Content-Type": type, "X-Mijote": "1" },
    body,
    signal,
  });
  if (!res.headers.get("Content-Type")?.includes("application/json")) throw Error("Le serveur est indisponible. Réessayez dans un instant.");
  const d = await res.json();
  if (!res.ok) throw Error(d.error || "La source est indisponible.");
  return d;
}
async function captureBody(file) {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  }).catch(() => { throw Error("Image illisible. Essayez un fichier JPEG, PNG ou WebP."); });
  const ratio = Math.min(1, 3000 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * ratio);
  c.height = Math.round(bitmap.height * ratio);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  return await new Promise((res, rej) =>
    c.toBlob(
      (b) => (b ? res(b) : rej(Error("Image illisible."))),
      "image/jpeg",
      0.94,
    ),
  );
}
// Transforme la réponse du service en fiche, photo comprise (gardée sur l'appareil).
async function fromCloud(d, origin) {
  const r =
    d.kind === "recipe"
      ? fromStructured({ title: d.title, ingredients: d.ingredients || [], steps: d.steps || [], servings: d.servings || "",
          prep: d.prep || "", cook: d.cook || "", category: d.category || "", source: d.source || origin.source }, safeUrl(d.url) || origin.url)
      : extract(d.text || "", { ...origin, source: d.source || origin.source }, true);
  // Vidéo : celle du blog (lisible dans la fiche) ou le lien de la publication.
  if (safeUrl(d.video)) { r.video = safeUrl(d.video); r.videoDirect = !!d.videoDirect; }
  if (d.photo) {
    try { r.photo = await smallPhoto(d.photo); } catch { r.photo = ""; }
  }
  if (!r.photo && d.photoUrl) r.photo = safeUrl(d.photoUrl);
  return r;
}
async function runImport() {
  if (busy) return;
  const token = ++task,
    active = () => task === token && view === "import";
  fallback = "";
  status = "";
  busy = true;
  originType = mode;
  const say = (s) => { status = s; if (active()) render(); };
  try {
    let r;
    const origin = {
      url: link,
      source: link
        ? safeUrl(link) && new URL(link).hostname.replace(/^www\./, "")
        : mode === "capture"
          ? "Captures"
          : "Texte collé",
    };
    if (mode === "link") {
      if (!safeUrl(link))
        throw Error("Saisissez une adresse complète commençant par https:// ou http://.");
      say(/instagram\.com/i.test(link) ? "Lecture de la publication Instagram…" : "Lecture de la page…");
      let cloudProblem;
      try {
        const d = await cloudImport({ url: link }, AbortSignal.timeout(60000));
        r = await fromCloud(d, origin);
        originType = d.kind === "recipe" ? "structured" : "link";
      } catch (e) {
        if (e instanceof CloudError && e.final) throw e;
        cloudProblem = e;
      }
      if (!r) {
        if (/instagram\.com/i.test(link))
          throw Error(cloudProblem?.message && !/Connexion/.test(cloudProblem.message)
            ? cloudProblem.message
            : "Instagram n’a pas pu être lu. Faites des captures de la recette ou collez la légende.");
        const d = await api("import", JSON.stringify({ url: link }), "application/json", AbortSignal.timeout(55000));
        r = d.kind === "recipe"
          ? fromStructured(d, link)
          : extract(d.text, { ...origin, source: d.source, photo: d.photo, photos: d.photos || [] }, true);
        originType = d.kind === "recipe" ? "structured" : "link";
      }
      if (!r.ingredients.length && !r.steps.length)
        throw Error("Le texte accessible ne contient pas la recette. Faites des captures ou collez la légende.");
    } else if (mode === "text") {
      if (!pasted.trim()) throw Error("Collez d’abord le texte de la recette.");
      say("Analyse du texte…");
      try {
        r = await fromCloud(await cloudImport({ text: pasted }, AbortSignal.timeout(60000)), origin);
      } catch (e) {
        if (e instanceof CloudError && e.final) throw e;
        r = extract(pasted, origin);
      }
    } else {
      if (!files.length) throw Error("Ajoutez au moins une image.");
      say(`Analyse de ${files.length > 1 ? files.length + " captures" : "la capture"}…`);
      try {
        const images = [];
        for (const f of files.slice(0, 8)) images.push(await captureForCloud(f));
        if (!active()) return;
        r = await fromCloud(await cloudImport({ images }, AbortSignal.timeout(90000)), origin);
      } catch (e) {
        if (e instanceof CloudError && e.final) throw e;
        if (!active()) return;
        const texts = [];
        for (let i = 0; i < files.length; i++) {
          if (!active()) return;
          say(`Lecture sur l’appareil · image ${i + 1} sur ${files.length}…`);
          const d = await api("ocr", await captureBody(files[i]), "image/jpeg", AbortSignal.timeout(90000));
          if (!d.text.trim()) throw Error(`Aucun texte lisible sur l’image ${i + 1}. Remplacez-la par une capture plus nette.`);
          texts.push(d.text);
        }
        r = extract(texts.join("\n\n"), origin);
      }
    }
    if (!active()) return;
    r.notes = "";
    if (!r.category || r.category === "Recette") r.category = guessCategory(r);
    if (!r.url && link) r.url = link;
    draft = r;
    route("review");
  } catch (e) {
    if (active())
      fallback =
        e instanceof TypeError || e.name === "TimeoutError"
          ? "La source est indisponible. Réessayez ou poursuivez avec une capture ou le texte."
          : e.message;
  } finally {
    if (active()) {
      busy = false;
      status = "";
      render();
    }
  }
}
const fields = {
  title: "Titre",
  source: "Source",
  url: "Lien d’origine",
  photo: "Photo principale",
  photos: "Autres photos (une adresse par ligne)",
  video: "Adresse de la vidéo",
  category: "Catégorie",
  servings: "Portions d’origine",
  prep: "Temps de préparation",
  cook: "Temps de cuisson",
  equipment: "Matériel",
  ingredients: "Ingrédients",
  steps: "Étapes",
  notes: "Mes notes",
};
function field(k, rows = 0, hint = "") {
  const val = Array.isArray(draft[k]) ? draft[k].join("\n") : draft[k];
  return `<label class="field">${fields[k]}${rows ? `<textarea name="${k}" rows="${rows}" placeholder="${esc(hint)}">${esc(val)}</textarea>` : `<input name="${k}" value="${esc(val)}" placeholder="${esc(hint)}" ${k === "servings" ? 'type="number" min="1" step="1"' : ""}>`}<small data-warn="${k}"></small></label>`;
}
function reviewPage() {
  const cats = [...new Set([...categories, draft.category].filter((c) => c && c !== "Recette"))];
  const pic = photo(draft.photo);
  return (
    heading(
      "Vérifier la recette",
      "Seul l’essentiel est gardé : photo, ingrédients et étapes. Corrigez si besoin puis enregistrez.",
    ) +
    `<form id="review" class="panel formpanel">
    <div class="photopick">${pic ? `<img src="${esc(pic)}" alt="Photo de la recette">` : `<div class="placeholder">${icon("image", 34)}</div>`}
      <div class="actions"><label class="secondary filebtn">${icon("image-plus")}${pic ? "Changer la photo" : "Ajouter une photo"}<input type="file" id="pickphoto" accept="image/*"></label>${pic ? `<button type="button" class="secondary" data-act="nophoto">${icon("x")}Retirer</button>` : ""}</div></div>
    ${field("title")}
    <div class="twocol"><label class="field">Catégorie<select name="category">${cats.map((c) => `<option ${draft.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select><small data-warn="category"></small></label>${field("servings")}</div>
    ${field("ingredients", 6, "Un ingrédient par ligne")}${field("steps", 6, "Une étape par ligne")}
    <details class="disclosure"><summary>Temps, source et autres détails</summary><div class="twocol">${field("prep")}${field("cook")}</div>${field("source")}${field("url")}${field("equipment", 2, "Un appareil par ligne")}${field("photos", 2)}${field("video")}${field("notes", 3, "Vos remarques personnelles")}</details>
    <div class="actions"><button type="submit" class="primary">${icon("check")}Enregistrer la recette</button><button type="button" class="secondary" data-act="cancelreview">Annuler</button></div></form>`
  );
}
function warnings() {
  for (const node of document.querySelectorAll("[data-warn]")) {
    const k = node.dataset.warn,
      value = draft[k];
    let msg = "";
    if (!["notes", "photos", "video"].includes(k) && (!value || (Array.isArray(value) && !value.length)))
      msg = "Non renseigné";
    else if (k === "ingredients" && value.length) {
      const uncertain = value.flatMap((l, i) => {
        const x = ingredient(l);
        return (!x.quantity && !/au goût|selon|à volonté|qs\b/i.test(l)) ||
          x.ambiguous ||
          !x.name
          ? [i + 1]
          : [];
      });
      if (uncertain.length)
        msg =
          "Quantité ou libellé à vérifier · ligne" +
          (uncertain.length > 1 ? "s " : " ") +
          uncertain.join(", ");
    }
    if (
      !msg &&
      [
        "title",
        "ingredients",
        "steps",
        "equipment",
        "servings",
        "prep",
        "cook",
      ].includes(k) &&
      ["capture", "text", "link"].includes(originType)
    )
      msg =
        originType === "capture"
          ? "Texte reconnu par OCR · à vérifier"
          : "Extrait du texte · à vérifier";
    node.textContent = msg;
  }
}
function recipeMedia(r) {
  const images = [...new Set([r.photo, ...(r.photos || [])].map(photo).filter(Boolean))];
  const video = safeUrl(r.video);
  const direct = r.videoDirect || /\.(?:mp4|webm|m4v|ogv)(?:$|[?#])/i.test(video);
  const gallery = images.length ? `<div class="recipephotos" aria-label="Photos de la recette">${images.map((url, i) =>
    `<a href="${esc(url)}" target="_blank" rel="noreferrer"><img loading="lazy" src="${esc(url)}" alt="Photo ${i + 1} de ${esc(display(r))}"></a>`).join("")}</div>` : "";
  if (!video) return gallery;
  const link = `<a href="${esc(video)}" target="_blank" rel="noreferrer">${icon("external-link", 16)} ${direct ? "Ouvrir la vidéo sur le site" : "Voir la vidéo"}</a>`;
  const movie = direct
    ? `<details class="disclosure recipevideo"><summary>Voir la vidéo</summary><video controls playsinline preload="none" aria-label="Vidéo de la recette" src="${esc(video)}"></video>${link}</details>`
    : `<div class="recipevideo">${link}</div>`;
  return gallery + movie;
}
// Source affichée : courte (« Instagram · Géraldine Leverd »), sans la légende recopiée.
const shortSource = (s = "") => { const t = s.split(/\s+sur Instagram|[:"«]/)[0].trim(); return t.length > 60 ? t.slice(0, 57) + "…" : t; };
function recipePage() {
  const r = current(),
    base = Number(r.servings);
  return `<button class="back" data-go="home">${icon("arrow-left", 16)}Mon carnet</button><div class="detailhead"><div><span class="caption cat">${esc(r.category || "Recette")}</span><h1>${esc(display(r))}</h1><p class="muted">${esc(shortSource(r.source) || "Source à préciser")}${safeUrl(r.url) ? ` · <a href="${esc(safeUrl(r.url))}" target="_blank" rel="noreferrer">Ouvrir la source ↗</a>` : ""}</p></div><div class="actions"><button class="heart big ${r.favorite ? "liked" : ""}" data-heart="${esc(r.id)}" aria-pressed="${r.favorite}" aria-label="${r.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}">${icon("heart", 20)}</button><button class="secondary" data-act="edit">${icon("pencil", 16)}Modifier</button></div></div>
 ${recipeMedia(r)}
 <div class="detailsmeta">${[
   ["clock-3", "Préparation", r.prep],
   ["flame", "Cuisson", r.cook],
   ["cooking-pot", "Matériel", r.equipment.join(", ")],
 ]
   .filter(([, , v]) => v)
   .map(
     ([i, l, v]) =>
       `<div>${icon(i, 19)}<span><small>${l}</small><b>${esc(v || "À compléter")}</b></span></div>`,
   )
   .join("")}</div>
 <div class="recipegrid"><section class="panel"><h2>Ingrédients</h2>${base ? `<div class="portion"><button class="iconbtn" data-act="minus" aria-label="Diminuer les portions" ${portions <= 1 ? "disabled" : ""}>${icon("minus", 16)}</button><b>${portions} portion${portions > 1 ? "s" : ""}</b><button class="iconbtn" data-act="plus" aria-label="Augmenter les portions">${icon("plus", 16)}</button></div>` : '<p class="muted">Portions à compléter.</p>'}<ul class="inglist">${r.ingredients.map((l, i) => `<li><label><input type="checkbox" data-ing="${i}" ${checked.has(i) ? "checked" : ""}><span>${esc(scaled(l, base, portions))}</span></label></li>`).join("") || "<li>À compléter</li>"}</ul></section>
 <section class="panel"><h2>Préparation</h2>${r.steps.length ? `<button class="primary cooking" data-act="cook">${icon("chef-hat")}Mode cuisine</button><ol class="steps">${r.steps.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>` : '<p class="muted">Étapes à compléter.</p>'}</section></div>
 <div class="footactions"><button class="back" data-heart="${esc(r.id)}">${icon("heart")}${r.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}</button><button class="back remove" data-act="delete">${icon("trash-2", 16)}Supprimer la recette</button></div>`;
}
function cookPage() {
  const r = current();
  if (!r.steps.length) return "<p>Étapes à compléter.</p>";
  return `<button class="back" data-open="${esc(r.id)}">${icon("arrow-left", 16)}Quitter le mode cuisine</button>${heading(display(r), "Mode cuisine")}<section class="panel cookpanel"><span class="caption cat">ÉTAPE ${step + 1} SUR ${r.steps.length}</span><progress value="${step + 1}" max="${r.steps.length}"></progress><h2>${esc(r.steps[step])}</h2><div class="cookbuttons"><button class="secondary" data-act="prev" ${step === 0 ? "disabled" : ""}>${icon("chevron-left")}Précédent</button><button class="primary" data-act="next">${step === r.steps.length - 1 ? "Terminer" : "Suivant"}${icon("chevron-right")}</button></div></section>`;
}
function backupPage() {
  return (
    heading(
      "Sauvegardes",
      "Gardez une copie de votre carnet ou transférez-le sur un autre appareil.",
    ) +
    `<section class="panel formpanel"><h2>Exporter mon carnet</h2><button class="primary" data-act="export">${icon("download")}Exporter la sauvegarde</button><hr><h2>Restaurer un carnet</h2><label class="secondary filebtn">${icon("upload")}Choisir une sauvegarde<input type="file" accept=".json,application/json" id="restore"></label>${confirmRestore ? `<div class="alert"><b>Restaurer ${confirmRestore.length} recette(s) ?</b><p>Cette sauvegarde remplacera les ${library.length} recette(s) de cet appareil.</p><div class="actions"><button class="primary" data-act="restore">Confirmer la restauration</button><button class="secondary" data-act="cancelrestore">Annuler</button></div></div>` : ""}</section>`
  );
}
function clearImport() {
  mode = "link";
  pasted = "";
  files = [];
  link = "";
  fallback = "";
  status = "";
  draft = null;
  originType = "";
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.shortcut) {
    const id = b.dataset.shortcut;
    if (["import", "capture", "text"].includes(id)) {
      if (busy) return;
      if (view !== "import") clearImport();
      mode = id === "import" ? "link" : id;
      fallback = "";
      route("import");
    } else {
      query = filter = cat = "";
      route(id);
    }
    return;
  }
  if (b.dataset.move || b.dataset.drop || b.dataset.addtab) {
    if (b.dataset.move) {
      const i = Number(b.dataset.move);
      [tabDraft[i - 1], tabDraft[i]] = [tabDraft[i], tabDraft[i - 1]];
    } else if (b.dataset.drop) tabDraft.splice(Number(b.dataset.drop), 1);
    else {
      const id = b.dataset.addtab;
      tabDraft.push({id, label: tabOptions[id][1]});
    }
    editTabs();
    return;
  }
  if (b.dataset.go) {
    if (b.dataset.go === "import" && view !== "import") clearImport();
    if (["home", "favorites"].includes(b.dataset.go)) {
      query = "";
      filter = "";
      cat = "";
    }
    route(b.dataset.go);
    return;
  }
  if (b.dataset.open) {
    route("recipe", b.dataset.open);
    return;
  }
  if (b.dataset.heart) {
    const id = b.dataset.heart;
    if (
      persist(
        library.map((r) => (r.id === id ? { ...r, favorite: !r.favorite } : r)),
      )
    )
      render();
    return;
  }
  if (b.hasAttribute("data-cat")) {
    cat = b.dataset.cat;
    render();
    return;
  }
  if (b.hasAttribute("data-filter")) {
    filter = b.dataset.filter;
    render();
    return;
  }
  if (b.dataset.mode) {
    mode = b.dataset.mode;
    fallback = "";
    status = "";
    render();
    return;
  }
  if (b.dataset.up) {
    const i = +b.dataset.up;
    [files[i - 1], files[i]] = [files[i], files[i - 1]];
    render();
    return;
  }
  if (b.dataset.remove) {
    files.splice(+b.dataset.remove, 1);
    render();
    return;
  }
  const a = b.dataset.act;
  switch (a) {
    case "pasteurl": {
      const input = $("#quicklink");
      if (input.value.trim()) return startPastedLink(input.value);
      const manual = () => {
        if (!input.isConnected) return;
        input.focus();
        toast("Collez le lien directement dans le champ.");
      };
      if (!navigator.clipboard?.readText) return manual();
      navigator.clipboard.readText().then(value => {
        if (input.isConnected) startPastedLink(value);
      }, manual);
      break;
    }
    case "customize":
      tabDraft = structuredClone(tabs);
      editTabs();
      break;
    case "closetabs":
      $("#tabeditor").close();
      break;
    case "savetabs":
      for (const t of tabDraft) t.label = t.label.trim() || tabOptions[t.id][1];
      try {
        localStorage.setItem(tabKey, JSON.stringify(tabDraft));
        tabs = tabDraft;
        $("#tabeditor").close();
        syncShortcuts(true);
      } catch {
        $("#tabeditor").close();
        toast("Impossible de conserver les onglets sur cet appareil.");
      }
      break;
    case "menu":
      drawer = !drawer;
      render();
      break;
    case "newimport":
      clearImport();
      route("import");
      break;
    case "clear":
      query = "";
      filter = "";
      cat = "";
      render();
      break;
    case "backslide":
    case "nextslide": {
      const n = library.filter((r) => photo(r.photo)).length;
      slide = (slide + (a === "nextslide" ? 1 : -1) + n) % n;
      render();
      break;
    }
    case "extract":
      runImport();
      break;
    case "edit":
      draft = structuredClone(current());
      originType = "edit";
      route("review");
      break;
    case "nophoto":
      draft.photo = "";
      render();
      break;
    case "cancelreview":
      route(
        originType === "edit" ? "recipe" : "import",
        originType === "edit" ? draft.id : "",
      );
      break;
    case "plus":
    case "minus":
      portions = Math.max(1, portions + (a === "plus" ? 1 : -1));
      render();
      break;
    case "cook":
      route("cook", rid);
      break;
    case "prev":
      step--;
      render();
      break;
    case "next":
      if (step === current().steps.length - 1) route("recipe", rid);
      else {
        step++;
        render();
      }
      break;
    case "delete":
      if (
        confirm(
          "Supprimer « " +
            display(current()) +
            " » du carnet de cet appareil ?",
        ) &&
        persist(library.filter((r) => r.id !== rid))
      ) {
        route("home");
        toast("Recette supprimée.");
      }
      break;
    case "export": {
      const data = new Blob(
          [
            JSON.stringify(
              { format: "mijote", version: 1, recipes: library },
              null,
              2,
            ),
          ],
          { type: "application/json" },
        ),
        url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "core-memory-meals-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      break;
    }
    case "restore":
      if (confirmRestore && persist(confirmRestore, true)) {
        confirmRestore = null;
        query = "";
        filter = "";
        route("home");
        toast("Votre carnet a été restauré.");
      }
      break;
    case "cancelrestore":
      confirmRestore = null;
      render();
      break;
  }
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.dataset.label !== undefined) tabDraft[Number(el.dataset.label)].label = el.value;
  if (el.id === "search") {
    query = el.value;
    $("#cards").innerHTML = cards(
      view === "favorites" ? library.filter((r) => r.favorite) : library,
    );
    icons();
  }
  if (el.id === "pasted") pasted = el.value;
  if (el.id === "link") link = el.value.trim();
  if (el.closest("#review") && Object.hasOwn(fields, el.name)) {
    draft[el.name] = ["ingredients", "steps", "equipment", "photos"].includes(el.name)
      ? el.value
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
      : el.value;
    if (el.name === "video") draft.videoDirect = false;
    warnings();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "review") return;
  e.preventDefault();
  if (draft.url && !safeUrl(draft.url)) {
    toast("Vérifiez le lien d’origine ou laissez-le vide.");
    return;
  }
  if (draft.photo && !photo(draft.photo)) {
    toast("Vérifiez l’adresse de la photo ou laissez-la vide.");
    return;
  }
  if ((draft.video && !safeUrl(draft.video)) || (draft.photos || []).some(url => !photo(url))) {
    toast("Vérifiez les adresses des photos et de la vidéo.");
    return;
  }
  if (!validRecipe(draft)) {
    toast("Vérifiez les portions et les champs de la recette.");
    return;
  }
  const twin = !library.some((r) => r.id === draft.id) && duplicateOf(draft);
  if (twin && dupWarned !== draft.id) {
    dupWarned = draft.id;
    toast("« " + twin.title + " » est déjà dans votre carnet. Touchez de nouveau Enregistrer pour l’ajouter quand même.");
    return;
  }
  dupWarned = "";
  const id = draft.id,
    next = library.some((r) => r.id === id)
      ? library.map((r) => (r.id === id ? draft : r))
      : [draft, ...library];
  if (persist(next)) {
    clearImport();
    filter = "";
    query = "";
    route("recipe", id);
    toast("Recette enregistrée dans votre carnet.");
  }
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.id === "otherfilter") {
    filter = el.value;
    render();
  }
  if (el.id === "pickphoto" && el.files[0]) {
    try {
      draft.photo = await smallPhoto(el.files[0]);
      render();
    } catch {
      toast("Image illisible. Essayez une photo JPEG ou PNG.");
    }
  }
  if (el.id === "images" || el.id === "camera") {
    files.push(...el.files);
    fallback = "";
    render();
  }
  if (el.dataset.ing !== undefined) {
    const i = +el.dataset.ing;
    if (el.checked) checked.add(i);
    else checked.delete(i);
  }
  if (el.id === "restore" && el.files[0]) {
    try {
      if (el.files[0].size > 15_000_000) throw Error();
      const b = JSON.parse(await el.files[0].text());
      if (
        b.format !== "mijote" ||
        b.version !== 1 ||
        !Array.isArray(b.recipes) ||
        !b.recipes.every(validRecipe) ||
        new Set(b.recipes.map((r) => r.id)).size !== b.recipes.length
      )
        throw Error();
      confirmRestore = b.recipes;
      render();
    } catch {
      confirmRestore = null;
      el.value = "";
      render();
      toast("Sauvegarde illisible ou incompatible avec Core Memory Meals.");
    }
  }
});
document.addEventListener(
  "error",
  (e) => {
    if (e.target.tagName === "IMG") e.target.style.display = "none";
  },
  true,
);
window.addEventListener("hashchange", readRoute);
window.addEventListener("storage", (e) => {
  if (e.key === key) {
    try {
      const v = JSON.parse(e.newValue);
      if (Array.isArray(v) && v.every(validRecipe)) {
        library = v;
        if (
          (view === "recipe" && !current()) ||
          (view === "cook" && !current())
        )
          route("home");
        else if (view !== "review") render();
      }
    } catch {
      toast("Rechargez le carnet pour consulter sa dernière version.");
    }
  }
});
// Partage Android (manifeste en GET) : ?title=…&text=…&url=… devient #partage?…
{
  const q = new URLSearchParams(location.search);
  if (["title", "text", "url"].some((k) => q.get(k))) {
    const payload = new URLSearchParams();
    for (const k of ["title", "text", "url"]) if (q.get(k)) payload.set(k, q.get(k));
    history.replaceState(null, "", location.pathname + "#partage?" + payload);
  }
}
readRoute();
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
// Muse can only add recipes. Never send the local notebook to GitHub.
const museKey = key + ".muse.v1";
let syncingMuse = false;
// Clé de comparaison d'un lien : sans www, http/https, suivi (utm_, fbclid, igsh…), ancre ni slash final.
function sourceKey(url) {
  const href = safeUrl(url);
  if (!href) return "";
  const u = new URL(href);
  u.hash = "";
  u.protocol = "https:";
  u.hostname = u.hostname.replace(/^(www|m)\./, "");
  for (const k of [...u.searchParams.keys()])
    if (/^(utm_|fbclid$|gclid$|igsh(id)?$|mc_[ce]id$|si$|_ga$)/i.test(k)) u.searchParams.delete(k);
  u.searchParams.sort();
  // Instagram : /reel/CODE, /reels/CODE, /tv/CODE et /p/CODE désignent la même publication.
  const ig = u.hostname === "instagram.com" && u.pathname.match(/^\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/);
  if (ig) u.pathname = "/p/" + ig[1];
  u.pathname = u.pathname.replace(/\/+$/, "") || "/";
  return u.href.replace(/\/(?=$|\?)/, "");
}
// Clé de comparaison d'un titre : sans accents, majuscules, ponctuation ni espaces en trop.
const titleKey = (s) => normalize(String(s || "")).replace(/[^a-z0-9]+/g, " ").trim();
// Recette déjà présente dans le carnet (même lien ou même titre), en ignorant la fiche elle-même.
function duplicateOf(r, list = library) {
  const url = sourceKey(r.url), title = titleKey(r.title);
  return list.find((o) => o.id !== r.id && ((url && sourceKey(o.url) === url) || (title && titleKey(o.title) === title)));
}
function museRecipe(raw) {
  if (!raw || typeof raw.id !== "string" || !/^[a-z0-9-]{1,100}$/.test(raw.id)) return;
  const r = blank();
  r.id = "muse-" + raw.id;
  for (const k of ["title","source","url","photo","prep","cook","notes","category"])
    if (typeof raw[k] === "string") r[k] = raw[k].trim();
  r.servings = String(raw.servings ?? "");
  for (const k of ["ingredients","steps","equipment"]) {
    const list = raw[k] ?? [];
    if (!Array.isArray(list) || !list.every(s => typeof s === "string" && s.trim())) return;
    r[k] = list.map(s => s.trim());
  }
  if (!r.title || !r.ingredients.length || !r.steps.length ||
      (r.url && !safeUrl(r.url)) || (r.photo && !safeUrl(r.photo)) || !validRecipe(r)) return;
  if (!categories.includes(r.category)) r.category = guessCategory(r);
  if (!r.source) r.source = r.url ? new URL(r.url).hostname : "Muse";
  return r;
}
async function syncMuse() {
  if (syncingMuse || unreadable || document.hidden) return;
  syncingMuse = true;
  try {
    const response = await fetch("./muse.json", {cache:"no-store", signal:AbortSignal.timeout(12000)});
    if (!response.ok) return;
    const feed = await response.json();
    if (!Array.isArray(feed) || !feed.length || unreadable) return;
    const previous = JSON.parse(localStorage.getItem(museKey) || "[]");
    if (!Array.isArray(previous)) return;
    const seen = new Set(previous);
    const saved = localStorage.getItem(key);
    const current = saved === null ? library : JSON.parse(saved);
    if (!Array.isArray(current) || !current.every(validRecipe)) return;
    const ids = new Set(current.map(r => r.id));
    const urls = new Set(current.map(r => sourceKey(r.url)).filter(Boolean));
    const titles = new Set(current.map(r => titleKey(r.title)));
    const added = [];
    for (const raw of feed) {
      if (seen.has("muse-" + raw?.id)) continue;
      const r = museRecipe(raw);
      if (!r) continue;
      seen.add(r.id);
      const url = sourceKey(r.url), title = titleKey(r.title);
      if (ids.has(r.id) || (url && urls.has(url)) || (title && titles.has(title))) continue;
      added.push(r);
      ids.add(r.id);
      if (url) urls.add(url);
      titles.add(title);
    }
    if (added.length && !persist([...added.reverse(), ...current])) return;
    if (seen.size !== previous.length) localStorage.setItem(museKey, JSON.stringify([...seen]));
    if (added.length) {
      if (["home","favorites"].includes(view) && !drawer && !confirmRestore && !document.activeElement?.matches("input,textarea")) render();
      toast(added.length === 1 ? "Muse a ajouté « " + added[0].title + " »." : "Muse a ajouté " + added.length + " recettes.");
    }
  } catch {
    // Offline or unavailable feed. Retry on the next foreground event.
  } finally {
    syncingMuse = false;
  }
}
document.addEventListener("visibilitychange", syncMuse);
window.addEventListener("online", syncMuse);
syncMuse();
