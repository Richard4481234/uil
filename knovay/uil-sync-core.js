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
    "science": "sc-practice-v1", "computer-science": "cs-practice-v1", "accounting": "acct-practice-v1",
    "spelling-vocabulary": "sv-practice-v1", "literary-criticism": "lc-practice-v1", "social-studies": "ss-practice-v1",
    "current-issues-events": "cie-practice-v1", "copy-editing": "ce-practice-v1",
    "aplus-number-sense": "apns-practice-v1", "aplus-calculator-applications": "apca-practice-v1", "aplus-mathematics": "apma-practice-v1", "aplus-science": "apsc-practice-v1" };
  var ALL = Object.keys(KEYS).map(function(k){ return KEYS[k]; });
  var seg = location.pathname.split("/").filter(Boolean)[0] || "";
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
  function same(a, b){ return canon(a) === canon(b); }

  /* the difference between two saves: counters (n, t, and dy = answered per day) as amounts added, best scores (mk) as bests,
     the missed list as ids added/removed, other maps (h, ed, es, br, p2, f, s, rv = review schedule) entry by entry */
  var COUNTERS = { n: 1 }, COUNTER_MAPS = { t: 1, dy: 1 }, BEST = { mk: 1 }, LISTS = { missed: 1 };
  function numDelta(a, b){ a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : []; var d = [], nz = false;
    for (var i = 0; i < Math.max(a.length, b.length); i++) { var x = (+b[i] || 0) - (+a[i] || 0); d.push(x); if (x) nz = true; }
    return nz ? d : null; }
  function diff(prev, next){
    var d = {}, keys = {}, k, j;
    for (k in prev) keys[k] = 1; for (k in next) keys[k] = 1;
    for (k in keys) {
      var a = prev[k], b = next[k];
      if (same(a, b)) continue;
      if (COUNTERS[k]) { var nd = numDelta(a, b); if (nd) d[k] = { add: nd }; }
      else if (COUNTER_MAPS[k]) { var m = {}, any = false, ks = {}; a = isObj(a) ? a : {}; b = isObj(b) ? b : {};
        for (j in a) ks[j] = 1; for (j in b) ks[j] = 1;
        for (j in ks) { var x = numDelta(a[j], b[j]); if (x) { m[j] = x; any = true; } }
        if (any) d[k] = { addMap: m }; }
      else if (LISTS[k]) { a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : [];
        var add = b.filter(function(v){ return a.indexOf(v) < 0; }), rm = a.filter(function(v){ return b.indexOf(v) < 0; });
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
      else if (op.listAdd) { var L = (Array.isArray(c[k]) ? c[k] : []).filter(function(v){ return op.listRm.indexOf(v) < 0 && op.listAdd.indexOf(v) < 0; }); c[k] = L.concat(op.listAdd); }
      else if (op.set || op.best) { var o = isObj(c[k]) ? c[k] : {}, s = op.set || op.best;
        for (j in s) { if (s[j] === null) delete o[j]; else if (op.best && typeof s[j] === "number" && typeof o[j] === "number") o[j] = Math.max(o[j], s[j]); else o[j] = s[j]; }
        c[k] = o; }
      else if ("put" in op) { if (op.put === null) delete c[k]; else c[k] = op.put; }
    }
    return c;
  }

  function uid(){ return lget("kv-sync-uid"); }
  function jKey(u, k){ return "kv-sync-j:" + u + ":" + k; }
  function journal(k, u){ u = u || uid(); var j = parse(lget(jKey(u, k))); if (!Array.isArray(j.e)) j = { seq: +j.seq || 0, e: [] }; return j; }
  function record(k, d, u){
    u = u || uid(); if (!u || !Object.keys(d).length) return false;
    var j = journal(k, u); j.seq = (j.seq || 0) + 1; j.e.push({ s: j.seq, d: d }); lset(jKey(u, k), JSON.stringify(j));
    return true;
  }
  function dev(fresh){ var d = lget("kv-sync-dev");
    if (!d || fresh) { d = "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); lset("kv-sync-dev", d); }
    return d; }

  var tabPrev = {};                                   // what this tab last saved (or loaded) per entry
  ALL.forEach(function(k){ tabPrev[k] = parse(lget(k)); });
  var listeners = [];
  function changed(k){ listeners.forEach(function(f){ try { f(k); } catch (e) {} }); }
  P.setItem = function(k, v){
    rawSet.call(this, k, v);
    if (this !== LS || ALL.indexOf(k) < 0) return;
    var next = parse(v), d = diff(tabPrev[k] || {}, next); tabPrev[k] = next;
    if (record(k, d)) changed(k);
  };
  P.removeItem = function(k){
    rawRemove.call(this, k);
    if (this !== LS || ALL.indexOf(k) < 0) return;
    var d = diff(tabPrev[k] || {}, {}); tabPrev[k] = {};
    if (record(k, d)) changed(k);
  };

  window.KVSync = {
    KEYS: KEYS, ALL: ALL, OWN: KEYS[seg] || null,
    lget: lget, lset: lset, ldel: ldel, parse: parse, same: same, diff: diff, apply: apply,
    uid: uid, journal: journal, record: record, dev: dev, tabPrev: tabPrev,
    onChange: function(f){ listeners.push(f); },
    /* a new link to an account: this browser gets a fresh device id, and everything saved here so far
       becomes the first journal entry (so it joins whatever the account already holds) */
    link: function(u){
      lset("kv-sync-uid", u); dev(true);
      ALL.forEach(function(k){ ldel(jKey(u, k)); var cur = parse(lget(k)); tabPrev[k] = cur; record(k, diff({}, cur), u); });
    },
    /* signed out: progress leaves this browser (it is in the account) */
    unlink: function(u){
      ALL.forEach(function(k){ ldel(k); ldel(jKey(u, k)); tabPrev[k] = {}; });
      ldel("kv-sync-uid"); ldel("kv-sync-last:" + u); dev(true);
    },
    /* the account's copy replaces this browser's (only on a page that then reloads or re-renders) */
    adopt: function(k, m){ rawSet.call(LS, k, JSON.stringify(m)); tabPrev[k] = m; }
  };
})();
