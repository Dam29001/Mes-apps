const scope = self.registration.scope;
const cachePrefix = "core-memory-meals-" + scope;
const cacheName = cachePrefix + "v39";
const assets = [
  "./",
  "./index.html",
  "./table/app.js?v=t29",
  ...["noyau.js", "vues.js", "plan.js", "combo.js", "createurs.js", "parler.js", "importer.js", "suivi.js", "collections.js", "muse.js", "langue.js", "nuage.js", "recette.js", "etapes.js", "lectures.js", "mixer.js", "extraits.js"].map((n) => "./table/" + n + "?v=t29"),
  "./table/style.css?v=t29",
  "./pages.js?v=t29",
  "./samples.js",
  "./manifest.webmanifest",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "../../shared/brainstorm-fond.webp",
  "../../shared/fonts/figtree.css",
  "../../shared/fonts/figtree-latin-wght-normal.woff2",
  "../../shared/fonts/figtree-latin-ext-wght-normal.woff2",
].map(path => new URL(path, scope).href);
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(cachePrefix) && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin === self.location.origin && url.href === new URL("partager", scope).href &&
      event.request.method === "POST" && event.request.mode === "navigate") {
    event.respondWith(openSharedRecipe(event.request));
    return;
  }
  // Ouverture de l'appli (y compris via le partage Android ?text=…) : réseau, sinon copie hors ligne.
  if (event.request.method === "GET" && event.request.mode === "navigate" &&
      url.origin === self.location.origin && url.href.startsWith(scope) && url.pathname === new URL(scope).pathname) {
    event.respondWith(fetch(event.request).catch(() => caches.match(new URL("./", scope).href)));
    return;
  }
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !assets.includes(url.href)
  )
    return;
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request)),
  );
});

async function openSharedRecipe(request) {
  const fields = await request.formData();
  const payload = new URLSearchParams();
  for (const key of ["title", "text", "url"]) {
    const value = fields.get(key);
    if (typeof value === "string" && value.trim()) payload.set(key, value);
  }
  const target = new URL(scope);
  target.hash = "partage?" + payload;
  return Response.redirect(target.href, 303);
}
