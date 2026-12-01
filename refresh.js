// Aggiornamento dell'app: controlla se c'e' una versione nuova e, se serve, ricarica la pagina.
// In piu' abilita il "tira giu' per aggiornare" (swipe dall'alto) con un'animazione in cima.
(function () {
  async function hardRefresh() {
    try { var reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) await reg.update(); } catch (e) {}
    try { var keys = await caches.keys(); await Promise.all(keys.map(function (k) { return caches.delete(k); })); } catch (e) {}
    var urls = [location.pathname, "index.html", "diario.html", "install.js", "refresh.js", "firebase-config.js", "manifest.webmanifest", "sw.js"];
    await Promise.all(urls.map(function (u) { return fetch(u, { cache: "reload" }).catch(function () {}); }));
    location.reload();
  }
  // "reloading" = c'e' una versione nuova e la pagina si sta ricaricando; "same" = gia' aggiornata.
  async function checkApp() {
    var v = null;
    try { var t = await (await fetch("sw.js", { cache: "reload" })).text(); var m = t.match(/CACHE = "([^"]+)"/); v = m && m[1]; } catch (e) { return "offline"; }
    var cur = null; try { cur = localStorage.getItem("tdf.ver"); } catch (e) {}
    if (v && v !== cur) { try { localStorage.setItem("tdf.ver", v); } catch (e) {} await hardRefresh(); return "reloading"; }
    return "same";
  }
  window.TDF_hardRefresh = hardRefresh;
  window.TDF_checkApp = checkApp;

  // ---- tira giu' per aggiornare
  var css = document.createElement("style");
  css.textContent =
    "html{overscroll-behavior-y:contain}" +
    ".tdf-ptr{position:fixed;left:50%;top:0;z-index:200;width:40px;height:40px;margin-left:-20px;border-radius:50%;background:var(--surface,#151517);border:1px solid var(--line,#2c2c31);box-shadow:0 4px 14px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;color:var(--accent,#f02a3c);pointer-events:none;opacity:0;transform:translateY(-50px)}" +
    ".tdf-ptr svg{width:20px;height:20px}" +
    ".tdf-ptr.spin svg{animation:tdfspin .8s linear infinite}@keyframes tdfspin{to{transform:rotate(360deg)}}" +
    ".tdf-ptr.snap{transition:transform .25s ease,opacity .25s ease}";
  document.head.appendChild(css);
  var el = document.createElement("div");
  el.className = "tdf-ptr"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>';
  function mount() { document.body.appendChild(el); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

  var start = null, dist = 0, busy = false, TH = 70;
  var inTop = function () { return (window.scrollY || document.documentElement.scrollTop || 0) <= 0 && !document.querySelector("dialog[open]"); };
  function place(d) {
    var y = Math.min(d, 110) * 0.8 - 50;
    el.style.transform = "translateY(" + (y + (window.visualViewport ? 0 : 0)) + "px) rotate(" + Math.round(d * 3) + "deg)";
    el.style.opacity = Math.min(1, d / TH);
    el.style.top = "env(safe-area-inset-top,0px)";
  }
  document.addEventListener("touchstart", function (e) {
    if (busy || e.touches.length !== 1 || !inTop()) { start = null; return; }
    start = e.touches[0].clientY; dist = 0; el.classList.remove("snap");
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (start == null || busy) return;
    var d = e.touches[0].clientY - start;
    if (d <= 0 || !inTop()) { dist = 0; el.style.opacity = 0; return; }
    dist = d; place(d);
  }, { passive: true });
  document.addEventListener("touchend", async function () {
    if (start == null || busy) return;
    var go = dist >= TH; start = null;
    el.classList.add("snap");
    if (!go) { el.style.opacity = 0; el.style.transform = "translateY(-50px)"; return; }
    busy = true; el.classList.add("spin"); el.style.opacity = 1; el.style.transform = "translateY(26px)";
    var t0 = Date.now();
    try { if (window.TDF_onRefresh) await window.TDF_onRefresh(); else await checkApp(); } catch (e) {}
    var wait = Math.max(0, 700 - (Date.now() - t0));
    setTimeout(function () { el.classList.remove("spin"); el.style.opacity = 0; el.style.transform = "translateY(-50px)"; busy = false; }, wait);
  }, { passive: true });
})();
