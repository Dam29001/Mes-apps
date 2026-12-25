/* Couche de données : reproduit l'API "claude.use('db')" (style Firestore) au-dessus de Supabase.
   Les apps n'ont pas besoin d'être réécrites : elles lisent et écrivent comme avant.
   La clé ci-dessous est la clé PUBLIQUE (publishable) : elle est faite pour être visible.
   Ce qui protège les données, c'est la connexion + les règles RLS de la base. */
(function () {
  var SUPA_URL = "https://pktyosdnzdxybnsdzhle.supabase.co";
  var SUPA_KEY = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
  var APP = document.documentElement.getAttribute("data-app");
  var OUBLI = new URL("../mot-de-passe.html", document.currentScript.src).href;
  var sb = window.supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });

  var cache = {}, loaded = {}, subs = {}, docSubs = {}, lastSig = {};
  function err(code, msg) { var e = new Error(msg || code); e.code = code; return e; }
  function clone(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function mkDoc(id, d, exists) { return { id: id, exists: exists, data: function () { return exists ? clone(d) : undefined; } }; }
  function snapColl(c) {
    var m = cache[c] || new Map(), docs = [];
    m.forEach(function (d, id) { docs.push(mkDoc(id, d, true)); });
    return { docs: docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false }, forEach: function (f) { docs.forEach(f); } };
  }
  function snapDoc(c, id) { var m = cache[c], has = m && m.has(id); return mkDoc(id, has ? m.get(id) : null, !!has); }
  function emit(c) {
    (subs[c] || []).forEach(function (s) { try { s.cb(snapColl(c)); } catch (e) { console.error(e); } });
    Object.keys(docSubs).forEach(function (k) {
      var p = k.split("/"); if (p[0] !== c) return;
      docSubs[k].forEach(function (s) { try { s.cb(snapDoc(c, p[1])); } catch (e) { console.error(e); } });
    });
  }
  async function fetchColl(c) {
    var r = await sb.from("docs").select("id,data").eq("app", APP).eq("coll", c);
    if (r.error) throw err(r.error.code || "unavailable", r.error.message);
    var m = new Map(); r.data.forEach(function (row) { m.set(row.id, row.data); });
    cache[c] = m; loaded[c] = true;
  }
  async function refresh(c, force) {
    var before = JSON.stringify(Array.from((cache[c] || new Map()).entries()));
    await fetchColl(c);
    var after = JSON.stringify(Array.from(cache[c].entries()));
    if (force || before !== after) emit(c);
  }
  function watchColl(c, cb, onErr) {
    var s = { cb: cb, err: onErr };
    (subs[c] = subs[c] || new Set()).add(s);
    if (loaded[c]) setTimeout(function () { cb(snapColl(c)); }, 0);
    else refresh(c, true).catch(function (e) { if (onErr) onErr(e); });
    return function () { subs[c].delete(s); };
  }
  function watchDoc(c, id, cb, onErr) {
    var k = c + "/" + id, s = { cb: cb, err: onErr };
    (docSubs[k] = docSubs[k] || new Set()).add(s);
    var go = function () { cb(snapDoc(c, id)); };
    if (loaded[c]) setTimeout(go, 0);
    else fetchColl(c).then(function () { emit(c); }).catch(function (e) { if (onErr) onErr(e); });
    return function () { docSubs[k].delete(s); };
  }
  async function put(c, id, data) {
    var d = clone(data); if (!cache[c]) cache[c] = new Map();
    cache[c].set(id, d); emit(c);
    var r = await sb.from("docs").upsert({ app: APP, coll: c, id: id, data: d, updated_at: new Date().toISOString() });
    if (r.error) { try { await refresh(c, true); } catch (e) {} throw err(r.error.code || "write-failed", r.error.message); }
  }
  async function del(c, id) {
    if (cache[c]) cache[c].delete(id); emit(c);
    var r = await sb.from("docs").delete().eq("app", APP).eq("coll", c).eq("id", id);
    if (r.error) { try { await refresh(c, true); } catch (e) {} throw err(r.error.code || "write-failed", r.error.message); }
  }
  function docRef(c, id) {
    return {
      id: id,
      set: function (data) { return put(c, id, data); },
      update: async function (patch) {
        if (!loaded[c]) await fetchColl(c);
        var base = cache[c] && cache[c].get(id);
        if (base === undefined) throw err("not-found", "Document introuvable");
        return put(c, id, Object.assign({}, base, patch));
      },
      delete: function () { return del(c, id); },
      get: async function () { if (!loaded[c]) await fetchColl(c); return snapDoc(c, id); },
      onSnapshot: function (cb, onErr) { return watchDoc(c, id, cb, onErr); }
    };
  }
  var db = {
    collection: function (c) {
      return {
        doc: function (id) { return docRef(c, id); },
        add: async function (data) { var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await put(c, id, data); return docRef(c, id); },
        onSnapshot: function (cb, onErr) { return watchColl(c, cb, onErr); },
        get: async function () { await refresh(c, false); return snapColl(c); }
      };
    },
    doc: function (path) { var p = path.split("/"); return docRef(p[0], p.slice(1).join("/")); }
  };

  function poll() {
    if (document.hidden) return;
    Object.keys(subs).concat(Object.keys(docSubs).map(function (k) { return k.split("/")[0]; })).filter(function (c, i, a) { return a.indexOf(c) === i; })
      .forEach(function (c) { refresh(c, false).catch(function () {}); });
  }
  setInterval(poll, 20000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) poll(); });

  /* ---------- Connexion (e-mail + mot de passe) ---------- */
  var CSS = ".ma-wrap{position:fixed;inset:0;z-index:99999;background:#f4efe3;display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#3a281f}" +
    ".ma-card{width:100%;max-width:360px;background:#fffaf0;border:1px solid #d9cfb8;border-radius:18px;padding:22px;box-shadow:0 8px 30px rgba(0,0,0,.08)}" +
    ".ma-card h2{margin:0 0 4px;font-size:20px}.ma-card p{margin:0 0 14px;font-size:14px;color:#63534b}" +
    ".ma-card input{width:100%;box-sizing:border-box;padding:12px;margin:0 0 10px;border:1px solid #c9bfa6;border-radius:10px;font-size:16px;background:#fff;color:#3a281f}" +
    ".ma-card button{width:100%;padding:12px;border:0;border-radius:10px;font-size:16px;font-weight:600;background:#6b432f;color:#fff;margin-top:2px}" +
    ".ma-card button.ma-alt{background:transparent;color:#6b432f;font-weight:500;margin-top:6px}" +
    ".ma-oubli{display:flex;min-height:44px;align-items:center;justify-content:center;font-size:14px;color:inherit}.ma-msg{min-height:18px;font-size:13px;color:#a33;margin:0 0 6px}";
  if (["carnet", "household", "cockpit", "moi"].includes(APP)) {
    CSS += ".ma-wrap{background:#0e1013;color:#f2f4f3;font-family:Figtree,system-ui,sans-serif;--ma-bad:#eca596;--ma-ok:#9499a1}.ma-card{background:#181a1e;border-color:#2e3138;border-radius:22px}" +
      ".ma-card p{color:#9499a1}.ma-card input{border-color:#3a3f47;color:#f2f4f3;background:#242428;font-family:inherit}.ma-card input::placeholder{color:#9499a1}" +
      ".ma-card button{background:#b5480f;color:#f2f4f3;border-radius:12px;font-family:inherit}.ma-card button.ma-alt{color:#f2f4f3}" +
      ".ma-card :focus-visible{outline:2px solid #ffb78a;outline-offset:2px}.ma-msg.ma-msg{color:var(--ma-bad)}";
  }
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  var TITLES = { carnet: "Carnet voiture", household: "Household", olympe: "Olympe", cockpit: "Dashboard", moi: "Dashboard perso" };

  function showLogin() {
    return new Promise(function (resolve) {
      var mode = "in";
      var w = document.createElement("div"); w.className = "ma-wrap";
      w.innerHTML = '<form class="ma-card"><h2></h2><p></p><input type="email" autocomplete="email" placeholder="Adresse e-mail" required><input type="password" autocomplete="current-password" placeholder="Mot de passe (8 caractères min.)" required minlength="8"><div class="ma-msg"></div><button type="submit"></button><button type="button" class="ma-alt"></button><a class="ma-oubli">Mot de passe oublié ?</a></form>';
      document.body.appendChild(w);
      var f = w.querySelector("form"), h = f.querySelector("h2"), p = f.querySelector("p"), msg = f.querySelector(".ma-msg"),
        go = f.querySelector("button[type=submit]"), alt = f.querySelector(".ma-alt"), pw = f.querySelector("input[type=password]"), em = f.querySelector("input[type=email]");
      f.querySelector(".ma-oubli").href = OUBLI;
      function paint() {
        h.textContent = TITLES[APP] || "Connexion";
        p.textContent = mode === "in" ? "Connecte-toi pour ouvrir l'app." : "Crée ton compte. Il faudra ensuite que l'accès te soit donné.";
        go.textContent = mode === "in" ? "Se connecter" : "Créer le compte";
        alt.textContent = mode === "in" ? "Première fois ? Créer un compte" : "J'ai déjà un compte";
        pw.autocomplete = mode === "in" ? "current-password" : "new-password"; msg.textContent = "";
      }
      alt.onclick = function () { mode = mode === "in" ? "up" : "in"; paint(); };
      f.onsubmit = async function (ev) {
        ev.preventDefault(); go.disabled = true; msg.style.color = "var(--ma-ok,#63534b)"; msg.textContent = "Un instant…";
        try {
          var r = mode === "in" ? await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value })
                                : await sb.auth.signUp({ email: em.value.trim(), password: pw.value });
          if (r.error) throw r.error;
          if (!r.data.session) { msg.style.color = "var(--ma-bad,#a33)"; msg.textContent = "Compte créé, mais la confirmation par e-mail est encore activée. Préviens Damien."; go.disabled = false; return; }
          w.remove(); resolve(r.data.session);
        } catch (e) {
          var t = String(e.message || e);
          msg.style.color = "var(--ma-bad,#a33)";
          msg.textContent = /Invalid login/i.test(t) ? "E-mail ou mot de passe incorrect." : /signups? not allowed/i.test(t) ? "Inscriptions fermées. Demande une invitation à Damien." : /already registered/i.test(t) ? "Ce compte existe déjà : connecte-toi." : /weak|short|at least/i.test(t) ? "Mot de passe trop faible (8 caractères minimum)." : "Erreur : " + t;
          go.disabled = false;
        }
      };
      paint();
    });
  }
  function showNoAccess() {
    var w = document.createElement("div"); w.className = "ma-wrap";
    w.innerHTML = '<div class="ma-card"><h2>Accès non autorisé</h2><p>Ce compte n\'a pas (encore) accès à cette app. Demande à Damien de t\'ajouter.</p><button type="button">Changer de compte</button></div>';
    document.body.appendChild(w);
    w.querySelector("button").onclick = async function () { await sb.auth.signOut(); location.reload(); };
    return new Promise(function () {});
  }
  window.maSignOut = async function () { await sb.auth.signOut(); location.reload(); };

  var dbPromise = null;
  function getDb() {
    if (dbPromise) return dbPromise;
    dbPromise = (async function () {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) s = await showLogin();
      var ok = await sb.rpc("is_member", { a: APP });
      if (ok.error || ok.data !== true) await showNoAccess();
      return db;
    })();
    return dbPromise;
  }

  /* ---------- Chat (Gemini via la fonction Supabase "ask") : Household seulement ---------- */
  async function sample(messages, opts) {
    opts = opts || {};
    var tools = opts.tools || [], map = {};
    tools.forEach(function (t) { map[t.name] = t; });
    var contents = messages.map(function (m) { return { role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }; });
    var decl = tools.map(function (t) { return { name: t.name, description: t.description, parameters: t.inputSchema }; });
    var text = "";
    for (var round = 0; round < 5; round++) {
      var s = (await sb.auth.getSession()).data.session;
      var res;
      try {
        var names = ["Ask", "ask"];
        for (var n = 0; n < names.length; n++) {
          res = await fetch(SUPA_URL + "/functions/v1/" + names[n], { method: "POST", signal: opts.signal,
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + (s && s.access_token), apikey: SUPA_KEY },
            body: JSON.stringify({ app: APP, contents: contents, tools: decl }) });
          if (res.status !== 404) break;
        }
      } catch (e) { throw err(e && e.name === "AbortError" ? "cancelled" : "error", String(e)); }
      if (!res.ok) throw err(res.status === 429 ? "rate_limited" : res.status === 403 ? "not_granted" : "error", "http " + res.status);
      var j = await res.json(), parts = (j.content && j.content.parts) || [];
      parts.forEach(function (p) { if (p.text && !p.thought) text += (text && !/\s$/.test(text) ? " " : "") + p.text; });
      if (opts.onText) opts.onText({ text: text });
      var calls = parts.filter(function (p) { return p.functionCall; });
      if (!calls.length) break;
      contents.push({ role: "model", parts: parts });
      var resp = [];
      for (var i = 0; i < calls.length; i++) {
        var fc = calls[i].functionCall, out;
        try { out = await map[fc.name].execute(fc.args || {}, {}); } catch (e) { out = "Error: " + (e && e.message || e); }
        resp.push({ functionResponse: { name: fc.name, response: { result: String(out) } } });
      }
      contents.push({ role: "user", parts: resp });
    }
    return { text: text };
  }

  // Lecture seule d'un document d'une autre app (ex. l'agenda de Household pour le Carnet). Les règles RLS s'appliquent.
  window.maReadDoc = async function (app, coll, id) {
    await getDb();
    var r = await sb.from("docs").select("data,updated_at").eq("app", app).eq("coll", coll).eq("id", id).maybeSingle();
    if (r.error) throw err(r.error.code || "unavailable", r.error.message);
    return r.data ? { data: r.data.data, updatedAt: r.data.updated_at } : null;
  };

  // Client Supabase après connexion, pour lire une table directement (ex. "projets" pour le Cockpit). Les règles RLS s'appliquent.
  window.maClient = async function () { await getDb(); return sb; };

  window.claude = {
    use: function (name) {
      if (name === "db") return getDb();
      if (name === "sample" && APP === "household") return getDb().then(function () { return sample; });
      return Promise.reject(err("unavailable", "Fonction indisponible hors Claude : " + name));
    }
  };
})();
