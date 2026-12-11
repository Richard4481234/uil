/* UIL Practice start page: "Practice offline" — save whole contests on this device, and install the site as an app.
   offline.json (written by build_web.py) lists each contest's files and size. Saving fetches them into the same
   caches the service worker (sw.js) answers from; "uil-offline" in this browser remembers what was saved and when. */
(function () {
  "use strict";
  var root = document.getElementById("offline"); if (!root) return;
  var PAGES = "uil-pages-v1", DATA = "uil-data-v1", KEY = "uil-offline";
  var ok = "serviceWorker" in navigator && "caches" in window;
  var list = null, busy = {}, installEvt = null, open = false;
  /* the start page shows one level at a time (body data-level, set by its tabs): list that level's contests */
  function level() { return document.body.dataset.level === "ap" ? "ap" : "hs"; }
  function shown() { return list.filter(function (c) { return (/^aplus-/.test(c.path) ? "ap" : "hs") === level(); }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mb(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + " MB"; }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY) || "{}"); return s && typeof s === "object" ? s : {}; } catch (e) { return {}; } }
  function setSaved(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function when(t) { var d = new Date(t); return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
  var standalone = window.matchMedia && matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function draw() {
    var s = saved();
    var install = standalone ? '<p class="off-note">You’re using UIL Practice as an app.</p>'
      : installEvt ? '<button type="button" class="btn" id="offInstall">Install UIL Practice as an app</button>'
      : ios ? '<p class="off-note">To add it to your home screen: tap Share, then <b>Add to Home Screen</b>.</p>' : "";
    if (!ok) { root.innerHTML = '<h2 id="offH">Practice offline</h2><p class="off-note">This browser can’t keep UIL Practice for offline use. Try Chrome, Edge, Firefox or Safari (not a private window).</p>'; return; }
    /* while offline.json loads: the same closed box as the finished one (and as the page's own placeholder), so nothing below it moves */
    if (!list) { root.innerHTML = '<details class="off-box"><summary><h2 id="offH">Practice offline</h2><span class="off-sum">Save contests to use with no connection</span></summary><p class="off-note">Loading…</p></details>'; return; }
    var total = 0, here = 0, L = shown();
    list.forEach(function (c) { if (s[c.k]) total += c.bytes; });
    var rows = L.map(function (c) {
      var sv = s[c.k], b = busy[c.k];
      if (sv) here++;
      var right = b ? '<span class="off-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + b.pct + '" aria-label="Saving ' + esc(c.name) + '"><i style="width:' + b.pct + '%"></i></span>'
        : sv ? '<span class="off-ok">Saved ' + when(sv.at) + '</span><button type="button" class="btn lnk" data-rm="' + c.k + '">Remove</button>'
        : '<button type="button" class="btn" data-save="' + c.k + '">Save</button>';
      return '<li><span class="off-name">' + esc(c.name) + ' <small>' + mb(c.bytes) + "</small></span>" + right + "</li>";
    }).join("");
    var isOpen = open || Object.keys(busy).length > 0;
    root.innerHTML = '<details class="off-box"' + (isOpen ? " open" : "") + '><summary><h2 id="offH">Practice offline</h2><span class="off-sum">'
      + (here ? here + " of " + L.length + " saved on this device" : "Save contests to use with no connection") + "</span></summary>"
      + '<div class="row"><button type="button" class="btn" id="offAll">Save all ' + L.length + '</button>' + install + "</div>"
      + '<p class="off-note">Save a contest to practice it with no connection: on a bus to a meet, or where school Wi-Fi blocks the site. Pages you open are kept too. Your progress is saved on the device as usual and goes to your account when you’re back online.'
      + (total ? " Saved here: " + mb(total) + "." : "") + "</p>"
      + '<ul class="off-list">' + rows + "</ul></details>";
  }

  async function save(k) {
    var c = list.filter(function (x) { return x.k === k; })[0]; if (!c || busy[k]) return;
    busy[k] = { pct: 0 }; draw();
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      var pages = await caches.open(PAGES), data = await caches.open(DATA), i = 0, failed = 0;
      var queue = c.files.slice(), workers = [];
      for (var w = 0; w < 6; w++) workers.push((async function () {
        while (queue.length) {
          var f = queue.shift(), url = location.origin + f;
          try {
            var res = await fetch(url, { cache: "no-cache" });
            if (!res.ok) throw new Error(res.status);
            await (/\/$/.test(f) ? pages : data).put(url, res);
          } catch (e) { failed++; }
          i++; busy[k].pct = Math.round(100 * i / c.files.length);
          var bar = root.querySelector('[aria-label="Saving ' + c.name.replace(/"/g, "") + '"]');
          if (bar) { bar.setAttribute("aria-valuenow", busy[k].pct); bar.firstChild.style.width = busy[k].pct + "%"; }
        }
      })());
      await Promise.all(workers);
      if (failed) throw new Error(failed + " files");
      var s = saved(); s[k] = { at: Date.now(), v: list.v }; setSaved(s);
    } catch (e) { alertLater(c.name); }
    delete busy[k]; draw();
  }
  function alertLater(name) { setTimeout(function () { var n = root.querySelector(".off-note"); if (n) n.insertAdjacentHTML("afterend", '<p class="off-err" role="alert">Couldn’t save all of ' + esc(name) + '. Check your connection (and free space on the device), then try again.</p>'); }, 0); }
  async function remove(k) {
    var c = list.filter(function (x) { return x.k === k; })[0]; if (!c) return;
    var pages = await caches.open(PAGES), data = await caches.open(DATA);
    await Promise.all(c.files.map(function (f) { var url = location.origin + f; return Promise.all([pages.delete(url), data.delete(url)]); }));
    var s = saved(); delete s[k]; setSaved(s); draw();
  }
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.save) save(b.dataset.save);
    else if (b.dataset.rm) remove(b.dataset.rm);
    else if (b.id === "offAll") { var s = saved(), L = shown(); (async function () { for (var i = 0; i < L.length; i++) if (!s[L[i].k]) await save(L[i].k); })(); }
    else if (b.id === "offInstall" && installEvt) { installEvt.prompt(); installEvt.userChoice.finally(function () { installEvt = null; draw(); }); }
  });
  root.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("off-box")) open = e.target.open; }, true);
  window.addEventListener("uil-level", function () { if (list) draw(); });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; draw(); });
  window.addEventListener("appinstalled", function () { installEvt = null; standalone = true; draw(); });
  draw();
  if (ok) fetch("/offline.json").then(function (r) { return r.json(); }).then(function (j) {
    list = j.contests; list.v = j.v; draw();
  }).catch(function () { root.innerHTML = '<h2 id="offH">Practice offline</h2><p class="off-note">Connect to the internet to save contests for offline use.</p>'; });
})();
