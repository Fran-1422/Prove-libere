// Piccolo pulsante "App" in alto a destra: spiega come aggiungere il sito alla schermata Home (iPhone)
// oppure apre l'installazione diretta dove il browser la offre (Android/Chrome).
(function () {
  var standalone = window.navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  if (standalone) return;
  var css = document.createElement("style");
  css.textContent =
    ".tdf-row{display:flex;justify-content:space-between;align-items:center;gap:12px}.tdf-row h1{margin:0}.tdf-app{flex:none}.tdf-app{font:600 13px/1 system-ui,-apple-system,sans-serif;padding:8px 13px;border-radius:999px;border:1px solid var(--line,#c9d1d9);background:var(--surface,#fff);color:var(--muted,#556473);cursor:pointer;display:inline-flex;gap:5px;align-items:center}" +
    ".tdf-app svg{width:15px;height:15px}" +
    ".tdf-help{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px}" +
    ".tdf-help[hidden]{display:none}" +
    ".tdf-help>div[role=dialog]{max-width:420px;width:100%;background:var(--surface,#fff);color:var(--fg,#111);border-radius:16px;padding:18px 18px 14px;font:15px/1.45 system-ui,-apple-system,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)}" +
    ".tdf-help h2{margin:0 0 8px;font-size:17px}.tdf-help ol{margin:0 0 12px;padding-left:20px}.tdf-help li{margin:6px 0}" +
    ".tdf-help.ios{align-items:center}.tdf-arrow{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 62px);display:flex;flex-direction:column;align-items:center;color:#fff;font:700 14px system-ui,sans-serif;animation:tdfb 1s ease-in-out infinite;pointer-events:none;text-shadow:0 1px 4px rgba(0,0,0,.6)}@keyframes tdfb{50%{transform:translateY(8px)}}.tdf-help p{font-size:14px;color:var(--muted,#556473)}.tdf-help button{font:600 14px system-ui,sans-serif;padding:9px 14px;border-radius:10px;border:0;background:var(--accent,#0b6e8a);color:var(--accent-fg,#fff);cursor:pointer;width:100%}";
  document.head.appendChild(css);
  var b = document.createElement("button");
  b.type = "button"; b.className = "tdf-app"; b.setAttribute("aria-label", "Aggiungi alla schermata Home");
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>App';
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var ua = navigator.userAgent, safari = ios && /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line\/|Telegram|GSA\//.test(ua);
  var siteUrl = location.origin + location.pathname.replace(/[^/]*$/, "");
  var h = document.createElement("div");
  h.className = "tdf-help"; h.hidden = true;
  function steps() {
    var list = ios && !safari
      ? "<li>Questo non è Safari: su iPhone la voce «Aggiungi alla schermata Home» funziona bene solo da <b>Safari</b>.</li><li>Tocca <b>Copia indirizzo</b>, apri <b>Safari</b> e incollalo.</li><li>Poi tocca Condividi e scegli <b>Aggiungi alla schermata Home</b>.</li>"
      : ios
      ? "<li>Tocca il tasto <b>Condividi</b> <svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"vertical-align:-4px\" aria-hidden=\"true\"><path d=\"M12 15V3\"/><path d=\"M7 8l5-5 5 5\"/><path d=\"M5 12v7a2 2 0 0 0 2 2h14\" style=\"display:none\"/><path d=\"M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1\"/></svg> di Safari: la freccia qui sotto indica la barra in basso (se non lo vedi, tocca prima <b>⋯</b>).</li><li>Scorri <b>in fondo</b> all'elenco: se non la trovi tocca <b>Altro</b> (…) o <b>Modifica azioni</b>, poi scegli <b>Aggiungi alla schermata Home</b>.</li><li>Tocca <b>Aggiungi</b>.</li>"
      : "<li>Tocca il menu <b>⋮</b> del browser.</li><li>Scegli <b>Installa app</b> (o <b>Aggiungi a schermata Home</b>).</li><li>Conferma con <b>Installa</b>.</li>";
    var arrow = ios && safari ? '<div class="tdf-arrow" aria-hidden="true"><span>Condividi</span><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15"/><path d="M5 12l7 7 7-7"/></svg></div>' : "";
    h.innerHTML = arrow + '<div role="dialog" aria-modal="true"><h2>Aggiungi TrackDay Finder alla Home</h2>' +
      (ios ? "<p style=\"margin:0 0 8px\">Su iPhone Apple non permette di avviare l'installazione da un pulsante: va fatta dal tasto Condividi di Safari.</p>" : "") +
      "<ol>" + list + "</ol>" + (ios && !safari ? '<button type="button" data-copy style="margin-bottom:8px">Copia indirizzo</button>' : "") + '<button type="button" data-close style="background:transparent;color:inherit;border:1px solid var(--line,#c9d1d9)">Chiudi</button></div>';
  }
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", function () { b.hidden = true; });
  b.addEventListener("click", function () {
    if (deferred) { var d = deferred; deferred = null; d.prompt(); return; }
    steps(); h.classList.toggle("ios", ios); h.hidden = false;
  });
  h.addEventListener("click", function (e) {
    if (e.target === h || e.target.hasAttribute("data-close")) h.hidden = true;
    else if (e.target.hasAttribute("data-copy")) { var t = e.target; try { navigator.clipboard.writeText(siteUrl).then(function () { t.textContent = "Copiato ✓"; }, function () { t.textContent = siteUrl; }); } catch (x) { t.textContent = siteUrl; } }
    else if (e.target.hasAttribute("data-share")) { try { navigator.share({ title: "TrackDay Finder", url: siteUrl }).catch(function () {}); } catch (x) {} }
  });
  function add() {
    var h1 = document.querySelector("header.top h1");
    if (h1) {
      var row = document.createElement("div");
      row.className = "tdf-row";
      h1.parentNode.insertBefore(row, h1); row.appendChild(h1); row.appendChild(b);
    } else { b.style.cssText = "position:absolute;top:8px;right:8px"; document.body.appendChild(b); }
    document.body.appendChild(h);
  }
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
})();
