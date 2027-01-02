const scope = self.registration.scope;
const cachePrefix = "core-memory-meals-" + scope;
const cacheName = cachePrefix + "v49";
const assets = [
  "./",
  "./index.html",
  "./table/app.js?v=t39",
  ...["noyau.js", "vues.js", "fiche.js", "cuisine.js", "accueil.js", "adapter.js", "cuisson.js", "perso.js", "appareils.js", "semaine.js", "textes.js", "heure.js", "partage.js", "liaison.js", "aliments.js", "prepa.js", "ticket.js", "reserves.js", "assiettes.js", "visuels.js", "famille.js", "tickets.js", "scans.js", "learning.js", "plan.js", "lectures.js", "mixer.js", "combo.js", "createurs.js", "parler.js", "importer.js", "collections.js", "suivi.js", "extraits.js", "muse.js", "langue.js", "nuage.js", "recette.js", "etapes.js"].map((n) => "./table/" + n + "?v=t39"),
  ...["theme.css", "style.css", "a8.css", "maison.css", "epure.css"].map((n) => "./table/" + n + "?v=t39"),
  "./pages.js?v=t39",
  "./samples.js",
  "./manifest.webmanifest",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "../../shared/fonts/figtree.css",
  ...["figtree-latin-wght", "figtree-latin-ext-wght"].map((n) => "../../shared/fonts/" + n + "-normal.woff2"),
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
  // Le panneau de mise à jour reste facultatif. Il reprend la version en ligne à la reconnexion.
  if (event.request.method === "GET" && url.href === new URL("../../shared/update.js?v=langue1", scope).href) {
    const vide = () => new Response("", { headers: { "Content-Type": "application/javascript" } });
    event.respondWith(self.navigator.onLine ? fetch(event.request).catch(vide) : vide());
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

// Un minuteur a sonné pendant que l'app était cachée : toucher l'alerte y ramène.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => { const c = l.find((x) => x.url.startsWith(scope)); return c ? c.focus() : self.clients.openWindow(scope); }));
});
