/* UIL Practice service worker: lets the site open and work without a connection.
   - Pages, question banks and the site's scripts: the network first (so updates arrive), the saved copy when offline or slow.
   - Figures and other pictures: the saved copy at once, refreshed in the background.
   - Fonts and the Firebase scripts: kept once fetched.
   Everything opened is kept; the start page's "Practice offline" saves whole contests ahead of time (knovay/uil-offline.js).
   Cache names are shared with uil-offline.js. The build writes the version below. */
"use strict";
var V = "267a426f83a1";
var SHELL = "uil-shell-" + V, PAGES = "uil-pages-v1", DATA = "uil-data-v1", EXT = "uil-ext-v1";
var SHELL_FILES = ["/", "/knovay/uil-firebase.js", "/knovay/uil-labs.js", "/knovay/uil-plan.js", "/knovay/uil-sync-core.js", "/knovay/uil-sync.js", "/knovay/uil-work.js", "/knovay/uil-offline.js", "/knovay/uil-print.js", "/favicon.svg", "/favicon.ico", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/manifest.webmanifest"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(SHELL_FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("uil-shell-") === 0 && k !== SHELL; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function keyOf(req) { var u = new URL(req.url); return new Request(u.origin + u.pathname); }   // ?v=… and the like don't matter
/* a response that came through a redirect can't answer a navigation later: keep a clean copy */
function clean(res) { if (!res.redirected) return Promise.resolve(res); return res.blob().then(function (b) { return new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }); }); }
function store(name, key, res) { if (res && (res.ok || res.type === "opaque")) caches.open(name).then(function (c) { c.put(key, res); }).catch(function () {}); }
/* the network first; the saved copy if the network fails, or if it takes longer than `ms` and a copy exists */
function networkFirst(req, name, ms) {
  var key = keyOf(req);
  var net = fetch(req).then(clean).then(function (res) { store(name, key, res.clone()); return res; });
  return new Promise(function (resolve, reject) {
    var done = false;
    var t = setTimeout(function () { caches.match(key).then(function (hit) { if (hit && !done) { done = true; resolve(hit); } }); }, ms);
    net.then(function (res) { if (!done) { done = true; clearTimeout(t); resolve(res); } }, function (err) {
      clearTimeout(t);
      caches.match(key).then(function (hit) { if (done) return; done = true; if (hit) resolve(hit); else reject(err); });
    });
  });
}
function staleWhileRevalidate(req, name) {
  var key = req.url.indexOf(self.location.origin) === 0 ? keyOf(req) : req;
  return caches.match(key).then(function (hit) {
    var net = fetch(req).then(function (res) { store(name, key, res.clone()); return res; });
    if (hit) { net.catch(function () {}); return hit; }
    return net;
  });
}
function cacheFirst(req, name) {
  return caches.match(req).then(function (hit) { return hit || fetch(req).then(function (res) { store(name, req, res.clone()); return res; }); });
}
var OFFLINE = '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>Offline | UIL Practice</title><style>body{margin:0;font:17px/1.55 system-ui,sans-serif;background:#f7c600;color:#141518;display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box}'
  + 'main{max-width:30em}h1{font:700 34px/1.1 Georgia,serif;margin:0 0 12px}a{color:inherit;font-weight:700}</style>'
  + '<main><h1>You’re offline</h1><p>This page isn’t saved on this device yet. Pages you’ve opened before, and contests saved under “Practice offline” on the start page, work without a connection.</p>'
  + '<p><a href="/">Go to the start page</a></p></main></html>';

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin === self.location.origin) {
    if (req.mode === "navigate") {
      e.respondWith(networkFirst(req, PAGES, 4000).catch(function () {
        return new Response(OFFLINE, { headers: { "content-type": "text/html; charset=utf-8" } });
      }));
    } else if (/\/$|\.html$/.test(u.pathname)) e.respondWith(networkFirst(req, PAGES, 6000));   // a page fetched by "Practice offline"
    else if (/\.(json|js|webmanifest|css)$/.test(u.pathname)) e.respondWith(networkFirst(req, /\/knovay\//.test(u.pathname) ? SHELL : DATA, 6000));
    else e.respondWith(staleWhileRevalidate(req, DATA));
    return;
  }
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") e.respondWith(staleWhileRevalidate(req, EXT));
  else if (u.hostname === "www.gstatic.com" && u.pathname.indexOf("/firebasejs/") === 0) e.respondWith(cacheFirst(req, EXT));
  // everything else (accounts, the database, Google) goes straight to the network
});
