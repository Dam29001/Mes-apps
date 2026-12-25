"""Test rapide des Dashboards à 390 px : chaque page s'ouvre, sans erreur ni débordement, hors ligne signalé, panne notée.
   python3 tests/fumee.py            (données d'exemple ; DONNEES=copie.json CAPTURES=dossier pour les vraies, hors de git)
"""
import base64, functools, http.server, json, os, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright

RACINE = pathlib.Path(os.environ.get("RACINE") or pathlib.Path(__file__).resolve().parent.parent)
D = json.load(open(os.environ["DONNEES"])) if os.environ.get("DONNEES") else {
    "docs": [
        {"app": "household", "coll": "calendar", "id": "family", "data": {"events": []}, "updated_at": "2026-01-01T08:00:00Z"},
        {"app": "household", "coll": "tasks", "id": "t1", "data": {"t": "Tâche d'exemple"}, "updated_at": "2026-01-01T08:00:00Z"},
    ],
    "projets": [{"id": "exemple", "nom": "Exemple", "statut": "En cours", "pct": 40, "debut": "2026-01-01", "fin": "2026-12-31",
                 "prochaine_etape": "[Claude] Corriger un exemple", "en_attente": "Valider l'exemple", "liens": [], "maj": "2026-01-01T08:00:00Z"}],
    "activite": [],
}
# Faux Supabase : lit la copie ci-dessus, n'envoie jamais rien.
FAUX = "window.__D=" + json.dumps(D).replace("</", "<\\/") + """;window.__ecrits=[];
window.supabase={createClient(){
 const from=t=>{let l=[...(window.__D[t]||[])],un=false,ecrit=false,pret=false;const val=(r,c)=>c.includes('->>')?r[c.split('->>')[0]]?.[c.split('->>')[1]]:r[c]
  const q=new Proxy({},{get(_,k){
   if(k==='then')return pret&&((ok,ko)=>Promise.resolve({data:ecrit?null:un?l[0]||null:l,error:null,count:l.length}).then(ok,ko))
   return(...a)=>{pret=true // comme le vrai : pas de réponse avant select/upsert
    if(k==='eq')l=l.filter(r=>String(val(r,a[0]))===String(a[1]))
    else if(k==='neq')l=l.filter(r=>val(r,a[0])!==a[1])
    else if(k==='in')l=l.filter(r=>a[1].includes(val(r,a[0])))
    else if(k==='order')l.sort((x,y)=>String(val(x,a[0])).localeCompare(String(val(y,a[0])))*(a[1]?.ascending===false?-1:1))
    else if(k==='limit')l=l.slice(0,a[0])
    else if(k==='single'||k==='maybeSingle')un=true
    else if(['upsert','insert','update','delete'].includes(k)){ecrit=true;window.__ecrits.push([t,k,a[0]])}
    return q}}});return q}
 const canal={on(){return canal},subscribe(){return canal},unsubscribe(){}}
 const s={access_token:'x',user:{id:'test',email:'test@example.com'}}
 return{from,rpc:()=>Promise.resolve({data:true,error:null}),channel:()=>canal,removeChannel(){},
  auth:{getSession:async()=>({data:{session:s}}),getUser:async()=>({data:{user:s.user}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},
  storage:{from:()=>({createSignedUrls:async()=>({data:[],error:null}),createSignedUrl:async()=>({data:null,error:null}),list:async()=>({data:[],error:null})})}}}}"""
PAGES = {"famille": "", "perso": "moi/", "ensemble": "moi/#ensemble", "projets": "cockpit/#projets", "idees": "cockpit/#idees"}


class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Muet, directory=str(RACINE)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base, rates, sortie = f"http://127.0.0.1:{srv.server_port}/", 0, os.environ.get("CAPTURES")


def regle(ctx):
    def route(r):
        u = r.request.url
        if "supabase-js" in u or "/vendor/supabase-" in u: r.fulfill(body=FAUX, content_type="text/javascript")
        elif u.startswith(base): r.continue_()
        else: r.abort()  # aucun appel à l'extérieur
    ctx.route("**/*", route)


with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
    for nom, chemin in PAGES.items():
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, service_workers="block", locale="fr-CH", timezone_id="Europe/Zurich")
        regle(ctx); page = ctx.new_page(); pannes = []
        page.on("pageerror", lambda e: pannes.append(str(e)))
        page.on("console", lambda m: pannes.append(m.text[:200]) if "Content Security Policy" in m.text else None)
        page.goto(base + chemin); page.wait_for_timeout(1800)
        if sortie: page.screenshot(path=f"{sortie}/{nom}.png")
        large = page.evaluate("document.documentElement.scrollWidth")
        if page.get_by_text("Chargement…", exact=True).locator("visible=true").count(): erreurs_charge = ["reste sur Chargement…"]
        else: erreurs_charge = []
        garde = page.evaluate("[...document.scripts].some(s=>/garde\\.js/.test(s.src))")
        erreurs = [f"erreur : {x}" for x in pannes] + ([f"déborde : {large}px"] if large > 390 else []) + erreurs_charge
        if garde:
            ctx.set_offline(True); page.wait_for_timeout(300)
            if not page.locator(".garde").is_visible(): erreurs.append("hors ligne non signalé")
            if sortie: page.screenshot(path=f"{sortie}/{nom}-horsligne.png")
            ctx.set_offline(False); page.wait_for_timeout(300)
            if page.locator(".garde").is_visible(): erreurs.append("bandeau resté après le retour du réseau")
            page.evaluate("()=>{for(let i=0;i<9;i++)setTimeout(()=>{throw new Error('panne simulée')})}"); page.wait_for_timeout(500)
            n = page.evaluate("window.__ecrits.filter(e=>e[2]&&e[2].coll==='erreurs').length")
            if n != 1: erreurs.append(f"panne notée {n} fois au lieu d'une")
        elif not os.environ.get("RACINE"): erreurs.append("garde.js absent")
        rates += len(erreurs); print(("NON " if erreurs else "OK  ") + nom, *erreurs, sep=" · "); ctx.close()
    # Mot de passe oublié : vraie bibliothèque, réponses du serveur imitées.
    ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-CH")
    appels = []
    def auth(r):
        u, m = r.request.url, r.request.method
        if u.startswith(base): return r.continue_()
        if "supabase.co/auth/v1/" not in u: return r.abort()
        entetes = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"}
        if m == "OPTIONS": return r.fulfill(status=200, headers=entetes)
        appels.append((m, u.split("/auth/v1/")[1], r.request.post_data or ""))
        r.fulfill(status=200, headers=entetes, content_type="application/json", body=json.dumps({"id": "u", "aud": "authenticated", "email": "test@example.com"}))
    ctx.route("**/*", auth)
    page = ctx.new_page(); erreurs = []
    page.on("pageerror", lambda e: erreurs.append(str(e)))
    page.on("console", lambda m: erreurs.append(m.text[:200]) if "Content Security Policy" in m.text else None)
    page.goto(base + "mot-de-passe.html"); page.fill("#demande input", "test@example.com")
    if sortie: page.screenshot(path=f"{sortie}/oubli.png")
    page.click("#demande button"); page.wait_for_timeout(400)
    if not any(x[1].startswith("recover") and "mot-de-passe.html" in x[1] for x in appels): erreurs.append("demande du lien absente")
    partie = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
    jeton = ".".join([partie({"alg": "HS256", "typ": "JWT"}), partie({"sub": "u", "exp": int(time.time()) + 3600}), "eA"])
    page.goto("about:blank"); page.goto(f"{base}mot-de-passe.html#access_token={jeton}&refresh_token=r&type=recovery"); page.wait_for_timeout(600)
    if "access_token" in page.url: erreurs.append("le jeton reste dans l'adresse")
    if page.locator("#nouveau").is_visible():
        if sortie: page.screenshot(path=f"{sortie}/nouveau.png")
        page.fill("#nouveau input", "court"); page.click("#nouveau button"); page.wait_for_timeout(200)
        if any(x[0] == "PUT" for x in appels): erreurs.append("mot de passe court accepté")
        page.fill("#nouveau input", "un-long-mot-de-passe"); page.click("#nouveau button"); page.wait_for_timeout(500)
        if not any(x[0] == "PUT" for x in appels): erreurs.append("mot de passe non envoyé")
        if not any("logout" in x[1] for x in appels): erreurs.append("sessions non fermées")
    else: erreurs.append("formulaire du nouveau mot de passe absent")
    page.goto("about:blank"); page.goto(base + "mot-de-passe.html#error=access_denied&error_code=otp_expired"); page.wait_for_timeout(300)
    if "expiré" not in page.locator("#msg").inner_text(): erreurs.append("lien expiré non expliqué")
    rates += len(erreurs); print(("NON " if erreurs else "OK  ") + "mot de passe", *erreurs, sep=" · ")
    nav.close()
sys.exit(bool(rates))
