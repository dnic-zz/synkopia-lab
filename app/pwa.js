/* Synkopia · als App auf dem Handy
   Im Browser lassen sich die Leisten auf dem iPhone nicht ausblenden. Als Web-App vom
   Home-Bildschirm gestartet, läuft Synkopia dagegen im Vollbild (siehe manifest.webmanifest).
   Dieses Skript zeigt im Browser einmalig einen kurzen Hinweis, wie das geht:
   - iPhone/iPad (Safari): Teilen → „Zum Home-Bildschirm“
   - Android (Chrome): Knopf „Installieren“, sobald der Browser es anbietet
   Als App gestartet oder nach „Schließen“ erscheint der Hinweis nicht mehr.
   Außerdem meldet es den Service Worker an. */
(function(){
  "use strict";
  /* Service Worker (sw.js im Hauptordner): lädt immer die neueste Fassung, offline die zuletzt geladene */
  if("serviceWorker" in navigator && location.protocol === "https:"){
    var base = document.currentScript ? new URL("../", document.currentScript.src) : new URL("/", location.href);
    navigator.serviceWorker.register(new URL("sw.js", base).href, { scope: base.pathname }).catch(function(){});
  }
  var KEY = "synkopia-pwa-hint";
  var standalone = window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
  if(standalone) return;
  try{ if(localStorage.getItem(KEY)) return; }catch(e){}

  // Teilen-Symbol wie in Safari (Quadrat mit Pfeil nach oben)
  var SHARE = "<svg aria-hidden=\"true\" width=\"14\" height=\"16\" viewBox=\"0 0 14 16\" style=\"vertical-align:-2px\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.5 6H2.5v8.5h9V6h-2M7 10V1.5M4.5 4 7 1.5 9.5 4\"/></svg>";
  var en = (document.documentElement.lang || "").slice(0, 2) === "en";
  var T = en ? {
    ios: "Full screen like an app: tap <b>Share</b> " + SHARE + ", then <b>Add to Home Screen</b>.",
    android: "Install Synkopia as an app for full screen.", install: "Install", close: "Close"
  } : {
    ios: "Vollbild wie eine App: Tippe auf <b>Teilen</b> " + SHARE + " und dann auf <b>Zum Home-Bildschirm</b>.",
    android: "Installiere Synkopia als App, dann läuft es im Vollbild.", install: "Installieren", close: "Schließen"
  };
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function banner(html, action){
    var b = document.createElement("div");
    b.setAttribute("role", "note");
    b.style.cssText = "position:fixed;z-index:9999;left:50%;transform:translateX(-50%);" +
      "bottom:calc(12px + env(safe-area-inset-bottom, 0px));width:min(560px, calc(100% - 24px));" +
      "display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;" +
      "background:#1e2830;color:#dde5e8;border:1px solid #2f3d47;box-shadow:0 6px 24px rgba(0,0,0,.45);" +
      "font:14px/1.4 \"Instrument Sans\", system-ui, -apple-system, sans-serif";
    var p = document.createElement("span"); p.style.flex = "1"; p.innerHTML = html; b.appendChild(p);
    function btn(label, primary, fn){
      var x = document.createElement("button"); x.type = "button"; x.textContent = label;
      x.style.cssText = "flex:none;font:inherit;font-weight:600;border-radius:999px;padding:6px 12px;cursor:pointer;" +
        (primary ? "background:#e2a64a;color:#1a1206;border:1px solid #e2a64a" : "background:transparent;color:#dde5e8;border:1px solid #2f3d47");
      x.onclick = fn; b.appendChild(x);
    }
    function close(){ b.remove(); try{ localStorage.setItem(KEY, "1"); }catch(e){} }
    if(action) btn(T.install, true, function(){ action(); close(); });
    btn(T.close, false, close);
    document.body.appendChild(b);
  }

  if(ios){
    var show = function(){ banner(T.ios); };
    if(document.body) show(); else document.addEventListener("DOMContentLoaded", show);
    return;
  }
  // Android und andere: der Browser meldet selbst, wann eine Installation möglich ist
  window.addEventListener("beforeinstallprompt", function(e){
    e.preventDefault();
    banner(T.android, function(){ e.prompt(); });
  });
})();
