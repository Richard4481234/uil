/* UIL Practice — the local half of progress sync (no network, so it works offline too).

   Each contest keeps its progress in one localStorage entry (ns-practice-v1 …). While this browser is
   linked to a Knovay account (localStorage "kv-sync-uid"), every save a page makes is compared with what
   THIS TAB saved last time, and the difference (answered +1, question X now right, essay Y edited …) is
   added to a numbered journal for that entry. uil-sync.js sends the journal to the account; the account
   remembers the last number it applied from this browser, so nothing is ever counted twice — not with
   two tabs open, not when a page closes mid-send, not after a day offline. */
(function(){
  "use strict";
  var KEYS = { "number-sense": "ns-practice-v1", "calculator-applications": "ca-practice-v1", "mathematics": "ma-practice-v1",
    "science": "sc-practice-v1", "computer-science": "cs-practice-v1", "computer-science-programming": "csp-practice-v1", "accounting": "acct-practice-v1",
    "spelling-vocabulary": "sv-practice-v1", "literary-criticism": "lc-practice-v1", "social-studies": "ss-practice-v1",
    "current-issues-events": "cie-practice-v1", "copy-editing": "ce-practice-v1",
    "aplus-number-sense": "apns-practice-v1", "aplus-calculator-applications": "apca-practice-v1", "aplus-mathematics": "apma-practice-v1", "aplus-science": "apsc-practice-v1",
    // added 2026-12-05: the writing contests and the other grades 2–8 pages
    "ready-writing": "rw-practice-v1", "editorial-writing": "ew-practice-v1", "feature-writing": "fw-practice-v1", "news-writing": "nw-practice-v1", "headline-writing": "hw-practice-v1",
    "aplus-maps-graphs-charts": "apmg-practice-v1", "aplus-social-studies": "apss-practice-v1", "aplus-dictionary-skills": "apds-practice-v1", "aplus-listening": "apls-practice-v1", "aplus-art": "apart-practice-v1", "aplus-music-memory": "apmm-practice-v1",
    "aplus-spelling": "apsp-practice-v1", "aplus-chess-puzzle": "apcp-practice-v1", "aplus-ready-writing": "aprw-practice-v1", "aplus-editorial-writing": "aped-practice-v1",
    "aplus-creative-writing": "apcw-practice-v1",
    "aplus-impromptu-speaking": "apim-practice-v1",
    "aplus-storytelling": "apst-practice-v1",
    "aplus-oral-reading": "apor-practice-v1", "aplus-modern-oratory": "apmo-practice-v1" };
  // the entries a browser linked before 2026-12-05 already added to its account when it first signed in
  var FIRST = ["ns-practice-v1", "ca-practice-v1", "ma-practice-v1", "sc-practice-v1", "cs-practice-v1", "acct-practice-v1", "sv-practice-v1", "lc-practice-v1",
    "ss-practice-v1", "cie-practice-v1", "ce-practice-v1", "apns-practice-v1", "apca-practice-v1", "apma-practice-v1", "apsc-practice-v1"];
  /* Grades 2–8 (A+) pages have no accounts (children's privacy, December 2026): their progress never joins an
     account, whatever page the browser signs in on, and signing out leaves it in this browser. */
  var APSTORES = Object.keys(KEYS).filter(function(k){ return /^aplus-/.test(k); }).map(function(k){ return KEYS[k]; });
  Object.keys(KEYS).forEach(function(k){ if (/^aplus-/.test(k)) delete KEYS[k]; });
  FIRST = FIRST.filter(function(k){ return APSTORES.indexOf(k) < 0; });
  var ALL = Object.keys(KEYS).map(function(k){ return KEYS[k]; });
  var seg = location.pathname.split("/").filter(Boolean)[0] || "";
  var APLUS = /^aplus-/.test(seg);
  var LS; try { LS = window.localStorage; } catch (e) { return; }
  var P = Storage.prototype, rawGet = P.getItem, rawSet = P.setItem, rawRemove = P.removeItem;
  function lget(k){ try { return rawGet.call(LS, k); } catch (e) { return null; } }
  function lset(k, v){ try { rawSet.call(LS, k, v); } catch (e) {} }
  function ldel(k){ try { rawRemove.call(LS, k); } catch (e) {} }
  function parse(s){ try { var o = s ? JSON.parse(s) : null; return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function isObj(v){ return v !== null && typeof v === "object" && !Array.isArray(v); }
  // key order doesn't matter: {a,b} and {b,a} are the same progress
  function canon(v){ if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (isObj(v)) return "{" + Object.keys(v).sort().map(function(k){ return JSON.stringify(k) + ":" + canon(v[k]); }).join(",") + "}";
    return JSON.stringify(v === undefined ? null : v); }
  function same(a, b){ if (a === b || JSON.stringify(a) === JSON.stringify(b)) return true; return canon(a) === canon(b); }

  /* the difference between two saves: counters (n, t, and dy = answered per day) as amounts added, best scores (mk) as bests,
     lists (missed, A+ Spelling's mock words mw, Headline Writing's contests mx) as items added/removed,
     other maps (h, ed = essays, es, br, p2, f, s, rv = review schedule) entry by entry.
     LOCAL fields stay in this browser: cur is a timed contest in progress, kept so it can be recovered after a crash. */
  var COUNTERS = { n: 1 }, COUNTER_MAPS = { t: 1, dy: 1 }, BEST = { mk: 1 }, LISTS = { missed: 1, mw: 1, mx: 1 }, LOCAL = { cur: 1 };
  function numDelta(a, b){ a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : []; var d = [], nz = false;
    for (var i = 0; i < Math.max(a.length, b.length); i++) { var x = (+b[i] || 0) - (+a[i] || 0); d.push(x); if (x) nz = true; }
    return nz ? d : null; }
  function diff(prev, next){
    var d = {}, keys = {}, k, j;
    for (k in prev) keys[k] = 1; for (k in next) keys[k] = 1;
    for (k in keys) {
      if (LOCAL[k]) continue;
      var a = prev[k], b = next[k];
      if (same(a, b)) continue;
      if (COUNTERS[k]) { var nd = numDelta(a, b); if (nd) d[k] = { add: nd }; }
      else if (COUNTER_MAPS[k]) { var m = {}, any = false, ks = {}; a = isObj(a) ? a : {}; b = isObj(b) ? b : {};
        for (j in a) ks[j] = 1; for (j in b) ks[j] = 1;
        for (j in ks) { var x = numDelta(a[j], b[j]); if (x) { m[j] = x; any = true; } }
        if (any) d[k] = { addMap: m }; }
      else if (LISTS[k]) { a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : [];
        var ca = a.map(canon), cb = b.map(canon);
        var add = b.filter(function(v, i){ return ca.indexOf(cb[i]) < 0; }), rm = a.filter(function(v, i){ return cb.indexOf(ca[i]) < 0; });
        if (add.length || rm.length) d[k] = { listAdd: add, listRm: rm }; }
      else if (isObj(a) || isObj(b)) { var set = {}, s2 = false, kk = {}; a = isObj(a) ? a : {}; b = isObj(b) ? b : {};
        for (j in a) kk[j] = 1; for (j in b) kk[j] = 1;
        for (j in kk) if (!same(a[j], b[j])) { set[j] = j in b ? b[j] : null; s2 = true; }
        if (s2) d[k] = BEST[k] ? { best: set } : { set: set }; }
      else d[k] = { put: b === undefined ? null : b };
    }
    return d;
  }
  function apply(c, d){
    c = JSON.parse(JSON.stringify(c || {}));
    var i, j;
    for (var k in d) {
      var op = d[k];
      if (op.add) { var arr = Array.isArray(c[k]) ? c[k] : []; for (i = 0; i < op.add.length; i++) arr[i] = Math.max(0, (+arr[i] || 0) + op.add[i]); c[k] = arr; }
      else if (op.addMap) { var m = isObj(c[k]) ? c[k] : {}; for (j in op.addMap) { var t = Array.isArray(m[j]) ? m[j] : [];
          for (i = 0; i < op.addMap[j].length; i++) t[i] = Math.max(0, (+t[i] || 0) + op.addMap[j][i]); m[j] = t; } c[k] = m; }
      else if (op.listAdd) { var rmc = op.listRm.map(canon), adc = op.listAdd.map(canon);
        var L = (Array.isArray(c[k]) ? c[k] : []).filter(function(v){ var cv = canon(v); return rmc.indexOf(cv) < 0 && adc.indexOf(cv) < 0; }); c[k] = L.concat(op.listAdd); }
      else if (op.set || op.best) { var o = isObj(c[k]) ? c[k] : {}, s = op.set || op.best;
        for (j in s) { if (s[j] === null) delete o[j]; else if (op.best && typeof s[j] === "number" && typeof o[j] === "number") o[j] = Math.max(o[j], s[j]); else o[j] = s[j]; }
        c[k] = o; }
      else if ("put" in op) { if (op.put === null) delete c[k]; else c[k] = op.put; }
    }
    return c;
  }
  // without the fields that stay in this browser
  function strip(m){ var o = {}; for (var k in m) if (!LOCAL[k]) o[k] = m[k]; return o; }

  /* two journal entries in a row that only set values (an essay saved again and again while offline) become one,
     so the journal doesn't grow with every save. Safe even if the earlier one is being sent right now: setting
     the same values twice changes nothing, and the merged entry gets the newer number, so it is sent again. */
  function idem(d){ for (var k in d) if (!(d[k].set || "put" in d[k])) return false; return true; }
  function merged(d1, d2){
    if (!idem(d1) || !idem(d2)) return null;
    var out = JSON.parse(JSON.stringify(d1));
    for (var k in d2) { var a = out[k], b = d2[k];
      if (!a) out[k] = b;
      else if (a.set && b.set) { for (var j in b.set) a.set[j] = b.set[j]; }
      else if ("put" in a && "put" in b) out[k] = b;
      else return null; }
    return out;
  }

  function uid(){ return lget("kv-sync-uid"); }
  function jKey(u, k){ return "kv-sync-j:" + u + ":" + k; }
  function inKey(u){ return "kv-sync-in:" + u; }                       // the entries this browser has added to the account
  function journal(k, u){ u = u || uid(); var j = parse(lget(jKey(u, k))); if (!Array.isArray(j.e)) j = { seq: +j.seq || 0, e: [] }; return j; }
  function record(k, d, u){
    u = u || uid(); if (!u || !Object.keys(d).length) return false;
    var j = journal(k, u), last = j.e[j.e.length - 1], m = last ? merged(last.d, d) : null;
    j.seq = (j.seq || 0) + 1;
    if (m) { last.s = j.seq; last.d = m; } else j.e.push({ s: j.seq, d: d });
    lset(jKey(u, k), JSON.stringify(j));
    return true;
  }
  function dev(fresh){ var d = lget("kv-sync-dev");
    if (!d || fresh) { d = "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); lset("kv-sync-dev", d); }
    return d; }

  // changes to A+ entries noted before December 2026 are dropped, never sent
  (function dropAplusJournals(){ var gone = [];
    try { for (var i = 0; i < LS.length; i++) { var key = LS.key(i);
      if (key && key.indexOf("kv-sync-j:") === 0 && APSTORES.some(function(s){ return key.slice(-s.length - 1) === ":" + s; })) gone.push(key); } } catch (e) {}
    gone.forEach(ldel); })();

  var tabPrev = {};                                   // what this tab last saved (or loaded) per entry
  ALL.forEach(function(k){ tabPrev[k] = parse(lget(k)); });
  var listeners = [];
  function changed(k){ listeners.forEach(function(f){ try { f(k); } catch (e) {} }); }
  P.setItem = function(k, v){
    rawSet.call(this, k, v);
    if (this !== LS || ALL.indexOf(k) < 0) return;
    var next = parse(v);
    if (!uid()) { tabPrev[k] = next; return; }        // signed out: nothing to note
    var d = diff(tabPrev[k] || {}, next); tabPrev[k] = next;
    if (record(k, d)) changed(k);
  };
  P.removeItem = function(k){
    rawRemove.call(this, k);
    if (this !== LS || ALL.indexOf(k) < 0) return;
    var d = diff(tabPrev[k] || {}, {}); tabPrev[k] = {};
    if (record(k, d)) changed(k);
  };

  /* a browser that was linked before an entry was synced adds what it saved there to the account once,
     the way a first sign-in does (otherwise the account's copy would start empty and replace it) */
  (function joinNew(){
    var u = uid(); if (!u) return;
    var raw = lget(inKey(u)), have = null;
    try { have = raw ? JSON.parse(raw) : null; } catch (e) {}
    if (!Array.isArray(have)) have = FIRST.slice();
    var add = ALL.filter(function(k){ return have.indexOf(k) < 0; });
    if (raw && !add.length) return;
    lset(inKey(u), JSON.stringify(have.concat(add)));
    add.forEach(function(k){ record(k, diff({}, tabPrev[k]), u); });
  })();

  window.KVSync = {
    KEYS: KEYS, ALL: ALL, OWN: KEYS[seg] || null, APLUS: APLUS,
    lget: lget, lset: lset, ldel: ldel, parse: parse, same: same, diff: diff, apply: apply, strip: strip,
    uid: uid, journal: journal, record: record, dev: dev, tabPrev: tabPrev,
    onChange: function(f){ listeners.push(f); },
    /* a new link to an account: this browser gets a fresh device id, and everything saved here so far
       becomes the first journal entry (so it joins whatever the account already holds) */
    link: function(u){
      lset("kv-sync-uid", u); dev(true); lset(inKey(u), JSON.stringify(ALL));
      ALL.forEach(function(k){ ldel(jKey(u, k)); var cur = parse(lget(k)); tabPrev[k] = cur; record(k, diff({}, cur), u); });
    },
    /* signed out: progress leaves this browser (it is in the account) */
    unlink: function(u){
      ALL.forEach(function(k){ ldel(k); ldel(jKey(u, k)); tabPrev[k] = {}; });
      ldel("kv-sync-uid"); ldel("kv-sync-last:" + u); ldel(inKey(u)); dev(true);
    },
    /* the account's copy replaces this browser's (only on a page that then reloads or re-renders);
       a timed contest in progress here (cur) is kept */
    adopt: function(k, m){ var loc = parse(lget(k)), out = strip(m || {});
      for (var f in LOCAL) if (f in loc) out[f] = loc[f];
      rawSet.call(LS, k, JSON.stringify(out)); tabPrev[k] = out; }
  };
})();
