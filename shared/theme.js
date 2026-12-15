/* Interrupteur de thème partagé : "base" = le thème d'origine de l'app, "kaizen" = thème sombre irisé.
   Choix gardé par app sur ce téléphone (localStorage). */
(function () {
  var de = document.documentElement, APP = de.getAttribute("data-app") || "app";
  var DEF = de.getAttribute("data-theme-default") || "base", KEY = "ma-theme-" + APP;
  var cur; try { cur = localStorage.getItem(KEY); } catch (e) {}
  if (cur !== "base" && cur !== "kaizen") cur = DEF;
  var link = document.createElement("link"); link.rel = "stylesheet";
  link.href = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/theme\.js.*$/, "") : "../shared/") + "kaizen.css?v=4";
  document.head.appendChild(link);
  var meta = null, metaBase = null;
  function apply(t) {
    cur = t; de.classList.toggle("ma-kaizen", t === "kaizen"); de.classList.toggle("ma-base", t === "base");
    if (!meta) { meta = document.querySelector('meta[name="theme-color"]'); metaBase = meta && meta.content; }
    if (meta) meta.content = t === "kaizen" ? "#070708" : (DEF === "kaizen" ? "#f4efe3" : metaBase);
    if (btn) { btn.setAttribute("aria-pressed", t === "kaizen"); btn.setAttribute("aria-label", t === "kaizen" ? "Revenir au thème d'origine" : "Passer au thème sombre"); btn.innerHTML = t === "kaizen" ? SUN : MOON; }
    shadows();
  }
  var MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var btn = null;
  // Les composants en Shadow DOM (ex. le linge) reçoivent aussi les règles du thème sombre.
  var SH = null;
  function shadows() {
    document.querySelectorAll("*").forEach(function (el) {
      if (!el.shadowRoot) return;
      var s = el.shadowRoot.querySelector("style[data-ma-kaizen]");
      if (!s) { s = document.createElement("style"); s.setAttribute("data-ma-kaizen", ""); el.shadowRoot.appendChild(s); }
      s.textContent = cur === "kaizen" && SH ? SH : "";
    });
  }
  fetch(link.href.replace("kaizen.css", "kaizen-shadow.css")).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { SH = t; shadows(); }).catch(function () {});
  apply(cur);
  function mount() {
    btn = document.createElement("button"); btn.type = "button"; btn.className = "ma-theme-btn";
    btn.onclick = function () { var t = cur === "kaizen" ? "base" : "kaizen"; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); };
    document.body.appendChild(btn); apply(cur);
    new MutationObserver(function () { if (cur === "kaizen") shadows(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.maTheme = function () { return cur; };
})();
