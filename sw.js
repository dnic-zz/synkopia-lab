/* Synkopia · Service Worker
   Netz zuerst: Jede Seite, jedes Skript und jede Grafik wird frisch vom Server geholt (ohne Browser-Zwischenspeicher),
   damit eine Änderung sofort auf dem Handy ankommt, auch in der App vom Home-Bildschirm.
   Ohne Netz liefert er die zuletzt geladene Fassung aus dem eigenen Speicher (das Labor läuft dann offline weiter). */
var CACHE = "synkopia-v1";

self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;  // Schriften, YouTube usw. normal laden
  e.respondWith(
    fetch(req, { cache: "no-store" }).then(function(res){
      if(res && res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
      return res;
    }).catch(function(){
      return caches.match(req).then(function(hit){ return hit || caches.match("./"); });
    })
  );
});
