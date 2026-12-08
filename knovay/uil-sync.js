/* UIL Practice (uil.knovay.com) — progress sync with a Knovay account: the network half.

   uil-sync-core.js (loaded first, no network) keeps a numbered journal of every change a page saves
   while this browser is linked to an account. This file signs people in (the same Knovay accounts as
   GeoProof, Physica and Calculo), sends the journals to the account and brings the account's copy back.

   The account's copy lives in Firestore users/{uid}, field uilSync.<entry> = {d: packed progress,
   dev: {device id: last journal number applied}, at}. A send runs in one transaction: read the copy,
   apply only the journal entries this device hasn't sent yet, write it back. Sending twice changes
   nothing, so nothing is counted twice. On load the copy is pulled; if it holds progress from other
   devices the page reloads with it — only from the home screen, never during practice or a mock.
   Signed out, nothing leaves the browser. The first sign-in on a device adds that device's progress to
   the account; signing out removes it from the browser (it stays in the account). */
import { app, db } from "./uil-firebase.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
         sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, collection, getDocs, runTransaction, getDoc, setDoc, deleteDoc, deleteField } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

var K = window.KVSync;
var ALL = K ? K.ALL : [], OWN = K ? K.OWN : null, HUB = !OWN;
var uid = null, user = null, authKnown = false;
var auth = null;
try { if (K && app && !K.APLUS) auth = getAuth(app); } catch (e) {}   // no sign-in on the grades 2–8 (A+) pages
var state = { busy: false, last: 0, error: "", pendingPull: false, teams: {}, at: {}, notice: "" };
// short contest keys, as the coach view uses them
var SHORT = { "ns-practice-v1": "ns", "ca-practice-v1": "ca", "ma-practice-v1": "ma", "sc-practice-v1": "sc", "cs-practice-v1": "cs", "csp-practice-v1": "csp", "acct-practice-v1": "ac",
  "sv-practice-v1": "sv", "lc-practice-v1": "lc", "ss-practice-v1": "ss", "cie-practice-v1": "ci", "ce-practice-v1": "ce",
  "apns-practice-v1": "pns", "apca-practice-v1": "pca", "apma-practice-v1": "pma", "apsc-practice-v1": "psc",
  "rw-practice-v1": "rw", "ew-practice-v1": "ew", "fw-practice-v1": "fw", "nw-practice-v1": "nw", "hw-practice-v1": "hw",
  "apmg-practice-v1": "pmg", "apss-practice-v1": "pss", "apds-practice-v1": "pds", "apls-practice-v1": "pls", "apart-practice-v1": "part", "apmm-practice-v1": "pmm", "apsp-practice-v1": "psp",
  "apcp-practice-v1": "pcp", "aprw-practice-v1": "prw", "aped-practice-v1": "ped", "apcw-practice-v1": "pcw", "apim-practice-v1": "pim", "apst-practice-v1": "pst", "apor-practice-v1": "por", "apmo-practice-v1": "pmo" };
var timer = null, teamsSeen = "";
function teamsChanged(){ var k = JSON.stringify(state.teams || {}); if (k === teamsSeen) return; teamsSeen = k;
  try { window.dispatchEvent(new CustomEvent("kv-teams")); } catch (e) {} }
function pending(){ return uid ? ALL.some(function(k){ return K.journal(k, uid).e.length; }) : false; }
function schedule(){ clearTimeout(timer); timer = setTimeout(function(){ sync(null); }, 2500); render(); }
if (K) K.onChange(function(){ if (uid) schedule(); });
function docRef(){ return doc(db, "users", uid); }

function b64(buf){ var s = "", b = new Uint8Array(buf); for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
async function pack(obj){
  var s = JSON.stringify(obj);
  if (typeof CompressionStream === "undefined") return "j:" + s;
  return "z:" + b64(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
}
async function unpack(v){
  if (!v || typeof v !== "string") return {};
  if (v.slice(0, 2) === "j:") return K.parse(v.slice(2));
  var bin = atob(v.slice(2)), u = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return K.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
}

/* send every journal (all entries, so a tab closed before it sent is caught up too);
   returns {entry: the account's copy} for the entries `want` lists, or null if it failed */
async function sync(want, quiet){
  if (!uid || !db) return null;
  var me = uid, DEV = K.dev();
  var keys = ALL.filter(function(k){ return K.journal(k, me).e.length || (want && want.indexOf(k) >= 0); });
  if (!keys.length) return {};
  state.busy = true; state.error = ""; render();
  var sent = {}, out = {};
  try {
    await runTransaction(db, async function(tx){
      var ref = doc(db, "users", me), snap = await tx.get(ref);
      var data = snap.exists() ? snap.data() : {}, cloud = data.uilSync || {}, write = {};
      state.teams = Object.assign({}, data.uilTeams || {});
      sent = {}; out = {};
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i], j = K.journal(k, me), c = cloud[k] || {}, seen = (c.dev && c.dev[DEV]) || 0;
        var m = await unpack(c.d), fresh = j.e.filter(function(e){ return e.s > seen; });
        fresh.forEach(function(e){ m = K.apply(m, e.d); });
        out[k] = m; sent[k] = j.seq || 0; state.at[k] = fresh.length ? Date.now() : (c.at || 0);
        if (fresh.length) { var dv = Object.assign({}, c.dev || {}); dv[DEV] = j.seq; write[k] = { d: await pack(m), dev: dv, at: Date.now() }; }
      }
      if (Object.keys(write).length) tx.set(ref, { uilSync: write }, { merge: true });
    });
    // the account has everything up to `sent`: drop those journal entries
    for (var k in sent) { var j = K.journal(k, me); j.e = j.e.filter(function(e){ return e.s > sent[k]; }); K.lset("kv-sync-j:" + me + ":" + k, JSON.stringify(j)); }
    state.last = Date.now(); K.lset("kv-sync-last:" + me, String(state.last)); teamsChanged();
    if (!quiet && Object.keys(state.teams).length) shareTeams(false);
    return out;
  } catch (e) {
    state.error = (e && e.code === "permission-denied") ? "Your account refused the save (database rules)." : "Couldn't reach your account. Your progress is kept here and will be saved later.";
    return null;
  } finally { state.busy = false; render(); }
}

/* ---------- teams: the summary a student shares with each team's coach ---------- */
// per contest: answered and right (overall and by topic number), retry-list length, best past-test scores, last practiced.
// For the writing contests, counts and the student's own scores (summarizeWriting). Never essays, drafts, settings or individual answers.
function summarize(k, m){
  if (WRITE[k]) return summarizeWriting(k, m);
  var n = Array.isArray(m.n) ? m.n : null, a = 0, r = 0, j;
  if (n) { if (k === "ce-practice-v1") { a = (+n[0] || 0) + (+n[2] || 0); r = (+n[1] || 0) + (+n[3] || 0); } else { a = +n[0] || 0; r = +n[1] || 0; } }
  else for (j in m.t || {}) { a += +m.t[j][0] || 0; r += +m.t[j][1] || 0; }
  var t = {}, mk = {};
  for (j in m.t || {}) if (Array.isArray(m.t[j]) && +m.t[j][0]) t[j] = [+m.t[j][0] || 0, +m.t[j][1] || 0];
  for (j in m.mk || {}) if (typeof m.mk[j] === "number") mk[j] = m.mk[j];
  if (!a && !Object.keys(mk).length) return null;
  return { a: a, r: r, m: Array.isArray(m.missed) ? m.missed.length : 0, t: t, mk: mk, at: state.at[k] || 0 };
}
/* the writing contests: how many pieces are written (as each page counts them: at least `min` words; Headline Writing, any line),
   how many under contest time (Headline Writing: contests of six stories), and the scores the student gave their own work.
   [min words, the page's score scale, "jw" = the journalism pages' word count] — t_sync_write.py checks these against the pages. */
var WRITE = { "rw-practice-v1": [50, 30], "aprw-practice-v1": [50, 200], "ew-practice-v1": [50, 20, "jw"], "fw-practice-v1": [50, 20, "jw"], "nw-practice-v1": [50, 20, "jw"],
  "aped-practice-v1": [50, 12, "jw"], "apcw-practice-v1": [20, 20], "hw-practice-v1": [0, 0],
  "apim-practice-v1": [0, 40, "sp"],    // A+ Impromptu Speaking: speeches (sp) of at least 20 seconds, contest rounds, self-ratings out of 40
  "apst-practice-v1": [0, 9, "sp"],    // A+ Storytelling: tellings (sp) of at least 20 seconds, contest practice, yes answers out of UIL's nine
  "apor-practice-v1": [0, 12, "sp"],   // A+ Oral Reading: readings (sp), contest practice, yes answers to UIL's twelve questions
  "apmo-practice-v1": [0, 8, "sp"],   // A+ Modern Oratory: speeches (sp), contest practice, yes answers to UIL's eight questions
  "csp-practice-v1": [0, 720, "pg"] }; // Computer Science Programming: problems solved (pg), contests taken, contest scores out of 720
function words(t, jw){
  var s = String(t || "");
  if (jw) return (s.match(/[A-Za-z0-9$][A-Za-z0-9\u2019'\u2019.,%$-]*/g) || []).filter(function(w){ return /[A-Za-z0-9]/.test(w); }).length;
  return (s.match(/[A-Za-z0-9][A-Za-z0-9\u2019'\u2019-]*/g) || []).length;
}
function summarizeWriting(k, m){
  if (WRITE[k][2] === "pg") {   // problems whose output matched the judges' (cp[id].ok), contests (sp, each with mk), contest scores
    var cp = m.cp && typeof m.cp === "object" ? m.cp : {}, cs = m.sp && typeof m.sp === "object" ? m.sp : {}, pw = 0, px = 0, ps = [];
    for (var pid in cp) if (cp[pid] && typeof cp[pid] === "object" && cp[pid].ok) pw++;
    for (var cid in cs) { var c = cs[cid]; if (!c || typeof c !== "object") continue; if (c.mk) px++; if (c.sc && typeof c.sc.pts === "number" && isFinite(c.sc.pts)) ps.push(c.sc.pts); }
    if (!pw && !px) return null;
    var po = { w: pw, x: px, at: state.at[k] || 0 };
    if (ps.length) { po.n = ps.length; po.b = Math.max.apply(null, ps); po.v = Math.round(10 * ps.reduce(function(a, v){ return a + v; }, 0) / ps.length) / 10; po.mx = WRITE[k][1]; }
    return po;
  }
  if (WRITE[k][2] === "sp") {
    var sp = m.sp && typeof m.sp === "object" ? m.sp : {}, gw = 0, gx = 0, gs = [];
    for (var sid in sp) { var s = sp[sid]; if (!s || typeof s !== "object") continue;
      if ((+s.ms || 0) >= 20000) { gw++; if (s.mk) gx++; }
      if (s.sc && typeof s.sc.pts === "number" && isFinite(s.sc.pts)) gs.push(s.sc.pts); }
    if (!gw && !gs.length) return null;
    var go = { w: gw, x: gx, at: state.at[k] || 0 };
    if (gs.length) { go.n = gs.length; go.b = Math.max.apply(null, gs); go.v = Math.round(10 * gs.reduce(function(a, v){ return a + v; }, 0) / gs.length) / 10; go.mx = WRITE[k][1]; }
    return go;
  }
  var spec = WRITE[k], ed = m.ed && typeof m.ed === "object" ? m.ed : {}, w = 0, x = 0, sc = [], hw = k === "hw-practice-v1";
  for (var id in ed) { var e = ed[id]; if (!e || typeof e !== "object") continue;
    var done = hw ? Array.isArray(e.ln) && e.ln.some(function(v){ return String(v || "").trim(); }) : words(e.tx, spec[2]) >= spec[0];
    if (done) { w++; var lab = e.mk && typeof e.mk === "object" ? e.mk.label : e.mk; if (!hw && e.mk && lab !== "Left unfinished") x++; }
    if (e.sc && typeof e.sc.pts === "number" && isFinite(e.sc.pts)) sc.push(e.sc.pts);
  }
  if (hw) x = Array.isArray(m.mx) ? m.mx.length : 0;
  if (!w && !x && !sc.length) return null;
  var o = { w: w, x: x, at: state.at[k] || 0 };
  if (sc.length) { o.n = sc.length; o.b = Math.max.apply(null, sc); o.v = Math.round(10 * sc.reduce(function(s, v){ return s + v; }, 0) / sc.length) / 10; o.mx = spec[1]; }
  return o;
}
var lastShare = 0, sharing = false, shareTimer = null;
async function shareTeams(force){
  if (!uid || !db || sharing || !Object.keys(state.teams).length) return;
  var wait = 45000 - (Date.now() - lastShare);
  if (!force && wait > 0) { clearTimeout(shareTimer); shareTimer = setTimeout(function(){ shareTeams(true); }, wait); return; }
  sharing = true;
  try {
    var got = await sync(ALL, true);
    if (!got) return;
    var c = {};
    ALL.forEach(function(k){ var x = summarize(k, got[k] || {}); if (x) c[SHORT[k]] = x; });
    var codes = Object.keys(state.teams);
    for (var i = 0; i < codes.length; i++) {
      var code = codes[i], tm = state.teams[code];
      var row = { name: tm.as || "", joined: tm.joined || Date.now(), updated: Date.now(), c: c }, g = asgProgress(got, code);
      if (g) row.g = g;
      try { await setDoc(doc(db, "uilTeams", code, "members", uid), row); }
      catch (e) { if (e && (e.code === "permission-denied" || e.code === "not-found")) await dropTeam(code, true); }
    }
    lastShare = Date.now();
  } finally { sharing = false; render(); }
}
/* coach assignments: each team's uilTeams/{code}.asg, kept in this browser ("uil-asg") for knovay/uil-plan.js */
async function loadAsg(){
  if (!uid || !db) return;
  var codes = Object.keys(state.teams), list = [];
  for (var i = 0; i < codes.length; i++) {
    var code = codes[i];
    try {
      var t = await findTeam(code); if (!t) continue;
      var a = t.asg && typeof t.asg === "object" ? t.asg : {};
      Object.keys(a).forEach(function(id){ var x = a[id];
        if (x && typeof x === "object" && x.c) list.push(Object.assign({}, x, { id: id, team: code, teamName: t.name || code, by: x.by || t.coachName || "" })); });
    } catch (e) { return; }                         // offline: keep what this browser has
  }
  var prev = K.parse(K.lget("uil-asg"));
  K.lset("uil-asg", JSON.stringify({ at: Date.now(), uid: uid, list: list }));
  if (!K.same(prev.list || [], list)) {
    try { if (window.UILPlan && window.UIL_PAGE) window.UILPlan.draw(window.UIL_PAGE); else window.dispatchEvent(new StorageEvent("storage", { key: "uil-asg" })); } catch (e) {}
    if (Object.keys(state.teams).length) shareTeams(true);
  }
}
function asgProgress(got, code){             // what each of this team's assignments shows, for the coach
  var g = {}, list = K.parse(K.lget("uil-asg")).list || [], rev = {};
  if (!window.UILPlan) return null;
  for (var k in SHORT) rev[SHORT[k]] = k;
  list.forEach(function(a){ if (a.team !== code || !rev[a.c]) return;
    var p = window.UILPlan.asgProgress(got[rev[a.c]] || {}, a);
    g[a.id] = [p.n, p.r, p.score == null ? -1 : p.score, p.done ? 1 : 0, p.started ? 1 : 0]; });
  return g;
}
function cleanCode(v){ return String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
async function findTeam(code){
  var snap = await getDoc(doc(db, "uilTeams", code));
  return snap.exists() ? snap.data() : null;
}
async function joinTeam(code, as, team){
  var now = Date.now();
  await setDoc(doc(db, "uilTeams", code, "members", uid), { name: as, joined: now, updated: now, c: {} });
  var entry = {}; entry[code] = { team: team.name || code, as: as, joined: now };
  await setDoc(doc(db, "users", uid), { uilTeams: entry }, { merge: true });
  state.teams[code] = entry[code]; teamsChanged();
  await shareTeams(true);
  loadAsg();
}
async function dropTeam(code, removed){
  var name = (state.teams[code] && state.teams[code].team) || code;
  if (!removed) {
    try { var ws = await getDocs(collection(db, "uilTeams", code, "members", uid, "work")); for (var i = 0; i < ws.docs.length; i++) await deleteDoc(ws.docs[i].ref || doc(db, "uilTeams", code, "members", uid, "work", ws.docs[i].id)); } catch (e) {}   // writing sent to this coach
    try { await deleteDoc(doc(db, "uilTeams", code, "members", uid)); } catch (e) {} }
  var entry = {}; entry[code] = deleteField();
  try { await setDoc(doc(db, "users", uid), { uilTeams: entry }, { merge: true }); } catch (e) {}
  delete state.teams[code]; teamsChanged();
  var cached = K.parse(K.lget("uil-asg"));
  if (Array.isArray(cached.list)) { cached.list = cached.list.filter(function(a){ return a.team !== code; }); K.lset("uil-asg", JSON.stringify(cached)); }
  state.notice = removed ? "You're no longer on the team " + name + "." : "You left " + name + ".";
  render();
}

function onHome(){ var v = document.body && document.body.dataset.v; return !v || v === "home"; }
/* bring the account's copy into this page */
async function pull(){
  var want = HUB ? ALL : [OWN];
  var got = await sync(want);
  if (!got) return;
  var changed = want.filter(function(k){ var m = got[k]; return m && Object.keys(m).length && !K.same(K.strip(m), K.strip(K.parse(K.lget(k)))); });
  if (!changed.length) { state.pendingPull = false; render(); return; }
  if (HUB) {                                        // the start page only displays progress: refresh it
    changed.forEach(function(k){ K.adopt(k, got[k]); });
    window.dispatchEvent(new StorageEvent("storage", { key: changed[0] }));
    return;
  }
  var lastAuto = +sessionStorage.getItem("kv-sync-reload-at") || 0;
  if (onHome() && Date.now() - lastAuto > 30000) {
    K.adopt(OWN, got[OWN]);
    sessionStorage.setItem("kv-sync-reload-at", String(Date.now()));
    location.reload();
  } else { state.pendingPull = true; render(); }
}

/* ---------- practice options (uil-prefs: daily goal, Today's plan, review schedule) follow the account as users/{uid}.uilPrefs;
   whichever copy was changed last wins (uil-plan.js and knovay.com/settings/ stamp "at") */
var GOALS = [10, 20, 30, 50], prefsBusy = false;
function cleanPrefs(p){ var o = {}; if (GOALS.indexOf(+p.goal) >= 0) o.goal = +p.goal; if (typeof p.plan === "boolean") o.plan = p.plan;
  if (typeof p.review === "boolean") o.review = p.review; o.at = +p.at || 0; return o; }
function redrawPrefs(){
  try { if (window.UILPlan && window.UIL_PAGE) UILPlan.draw(window.UIL_PAGE); } catch (e) {}
  try { window.dispatchEvent(new StorageEvent("storage", { key: "uil-prefs" })); } catch (e) {}   // the start page redraws on this
}
async function syncPrefs(){
  if (!uid || !db || prefsBusy) return;
  prefsBusy = true;
  try {
    var me = uid, ref = doc(db, "users", me), snap = await getDoc(ref);
    if (me !== uid) return;
    var cloud = snap.exists() && snap.data().uilPrefs ? cleanPrefs(snap.data().uilPrefs) : null, mine = cleanPrefs(K.parse(K.lget("uil-prefs")));
    if (cloud && cloud.at > mine.at) { K.lset("uil-prefs", JSON.stringify(Object.assign(K.parse(K.lget("uil-prefs")), cloud))); redrawPrefs(); }
    else if (mine.at > (cloud ? cloud.at : 0)) await setDoc(ref, { uilPrefs: mine }, { merge: true });
  } catch (e) {} finally { prefsBusy = false; }
}
window.addEventListener("kv-prefs", function(){ if (uid) syncPrefs(); });
window.addEventListener("storage", function(e){                 // changed in another tab, or by knovay.com/settings/
  if (e.key !== "uil-prefs" || !e.isTrusted) return;
  try { if (window.UILPlan && window.UIL_PAGE) UILPlan.draw(window.UIL_PAGE); } catch (x) {}
  if (uid) syncPrefs();
});

var listeners = [];
window.KVAccount = {
  get user(){ return user; }, get known(){ return authKnown; }, db: db,
  get teams(){ return Object.assign({}, state.teams); },             // {code: {team, as, joined}}; "kv-teams" fires when it changes
  signIn: function(){ openSign(); },
  join: function(){ if (uid) openJoin(); else openSign(); },
  onChange: function(f){ listeners.push(f); if (authKnown) f(user); }
};
if (auth) onAuthStateChanged(auth, async function(u){
  authKnown = true; user = u; uid = u ? u.uid : null;
  listeners.forEach(function(f){ try { f(u); } catch (e) {} });
  if (uid && K.uid() !== uid) K.link(uid);           // first sign-in on this browser
  if (!uid) { state.teams = {}; teamsChanged(); }
  if (uid) state.last = +K.lget("kv-sync-last:" + uid) || 0;
  render();
  if (uid) { var u0 = K.parse(K.lget("uil-asg")); if (u0.uid && u0.uid !== uid) K.ldel("uil-asg"); await pull(); loadAsg(); syncPrefs(); }
  else K.ldel("uil-asg");
});

// last chance to send what's waiting when the page is hidden or closed
document.addEventListener("visibilitychange", function(){ if (document.visibilityState === "hidden" && uid && pending()) { clearTimeout(timer); sync(null); } });

/* ---------- the account button and dialog ---------- */
var ACCENT = "#141518";
function css(){
  if (document.getElementById("kv-sync-css")) return;
  var s = document.createElement("style"); s.id = "kv-sync-css";
  s.textContent = ""
    + "nav.contests{display:flex;align-items:stretch}nav.contests .wrap{flex:1;min-width:0}"
    + ".kv-acct{flex:none;display:flex;align-items:center;margin-left:14px;position:relative}"
    + ".kv-acct-btn{display:inline-flex;align-items:center;gap:8px;background:#f7c600;color:#141518;border:0;border-radius:999px;padding:7px 13px;font-weight:700;font-size:13.5px;line-height:1;font-family:inherit;cursor:pointer;white-space:nowrap}"
    + ".kv-acct-btn:not(.in){gap:0}"
    + ".kv-acct-btn.in{background:transparent;color:#ecebe6;border:1px solid #4a4b50;padding:6px 11px 6px 6px}"
    + ".kv-acct-btn:focus-visible{outline:3px solid #f7c600;outline-offset:2px}"
    + ".kv-av{width:22px;height:22px;border-radius:50%;background:#f7c600;color:#141518;display:grid;place-items:center;font-weight:800;font-size:12px;line-height:1;font-family:inherit}"
    + ".kv-dot{width:8px;height:8px;border-radius:50%;background:#3ecf73;flex:none}.kv-dot.busy{background:#f7c600}.kv-dot.err{background:#ff7a6b}"
    + ".kv-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:3000;background:#fff;color:#1a1a1a;border-radius:14px;box-shadow:0 18px 50px -12px rgba(0,0,0,.45);padding:14px;width:min(300px,86vw);font-weight:400;font-size:14px;line-height:1.45;font-family:inherit}"
    + ".kv-menu[hidden]{display:none}.kv-menu .em{font-weight:700;word-break:break-all}.kv-menu .st{color:#4b5563;font-size:13px;margin:4px 0 12px}"
    + ".kv-menu .st.err{color:#b42318}.kv-menu button{display:block;width:100%;text-align:left;background:none;border:0;border-radius:9px;padding:9px 10px;font-weight:600;font-size:14px;line-height:1.2;font-family:inherit;color:#1a1a1a;cursor:pointer}"
    + ".kv-menu button:hover{background:#f2f2f4}.kv-menu .note{font-size:12px;color:#6b7280;margin:2px 10px 0}"
    + "#kv-sign{position:fixed;inset:0;z-index:4000;background:rgba(20,21,24,.55);display:grid;place-items:center;padding:16px}"
    + "#kv-sign[hidden]{display:none}#kv-sign .card{background:#fff;color:#1a1a1a;border-radius:18px;max-width:420px;width:100%;padding:24px 24px 20px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);font-weight:400;font-size:15px;line-height:1.5;font-family:inherit;max-height:calc(100vh - 32px);overflow:auto}"
    + "#kv-sign h3{margin:0 0 6px;font-weight:800;font-size:21px;line-height:1.25;font-family:inherit}#kv-sign p{margin:0 0 14px;color:#374151;font-size:14px}"
    + "#kv-sign label{display:block;font-size:13px;font-weight:600;color:#374151;margin:0 0 5px}"
    + "#kv-sign input{width:100%;box-sizing:border-box;border:1px solid #c9ccd3;border-radius:10px;padding:10px 12px;font-weight:400;font-size:15px;line-height:1.4;font-family:inherit;margin:0 0 12px;color:#1a1a1a;background:#fff}"
    + "#kv-sign input:focus{outline:none;border-color:#141518;box-shadow:0 0 0 3px rgba(247,198,0,.45)}"
    + "#kv-sign .go{width:100%;border:0;border-radius:999px;padding:12px;background:" + ACCENT + ";color:#fff;font-weight:700;font-size:15px;line-height:1;font-family:inherit;cursor:pointer}"
    + "#kv-sign .go:disabled{opacity:.5;cursor:default}"
    + "#kv-sign .gg{width:100%;border:1px solid #c9ccd3;border-radius:999px;padding:11px;background:#fff;color:#1a1a1a;font-weight:600;font-size:15px;line-height:1;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}"
    + "#kv-sign .or{display:flex;align-items:center;gap:10px;color:#9aa0aa;font-size:12.5px;margin:14px 0}#kv-sign .or:before,#kv-sign .or:after{content:'';flex:1;height:1px;background:#e5e7eb}"
    + "#kv-sign .row{display:flex;justify-content:space-between;gap:10px;margin-top:12px;font-size:13.5px}"
    + "#kv-sign .row button{background:none;border:0;padding:0;color:#1d4ed8;font-weight:600;font-size:13.5px;line-height:1.3;font-family:inherit;cursor:pointer;text-decoration:underline}"
    + "#kv-sign .msg{min-height:18px;font-size:13px;color:#b42318;margin:8px 0 0}#kv-sign .msg.ok{color:#1e7a3c}"
    + "#kv-sign .x{float:right;background:none;border:0;font-size:22px;line-height:1;color:#6b7280;cursor:pointer;margin:-6px -6px 0 0;padding:6px}"
    + "#kv-sign .fine{font-size:12px;color:#6b7280;margin:14px 0 0}#kv-sign .fine a{color:inherit}"
    + ".kv-tm{border-top:1px solid #eceef1;border-bottom:1px solid #eceef1;margin:6px 0 8px;padding:6px 0}"
    + ".kv-tm-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 10px;font-size:13.5px}.kv-tm-row small{color:#6b7280}"
    + ".kv-menu .kv-leave{width:auto;display:inline-block;border:1px solid #c9ccd3;border-radius:999px;padding:6px 11px;font-size:12.5px;flex:none}"
    + ".kv-menu a.kv-mlink{display:block;padding:9px 10px;border-radius:9px;color:#1a1a1a!important;font-weight:600;text-decoration:none}.kv-mlink:hover{background:#f2f2f4}"
    + ".kv-notice{margin:2px 10px 6px;color:#1e5a32}"
    + "#kv-sign .team{border:2px solid #141518;border-radius:10px;padding:12px 14px;margin:0 0 14px;background:#fff8d6}#kv-sign .team b{font-size:17px}"
    + "#kv-sign .share{font-size:13px;color:#374151;background:#f4f5f7;border-radius:10px;padding:10px 12px;margin:0 0 14px}"
    + "#kv-code{text-transform:uppercase;letter-spacing:.18em;font-weight:700}"
    + "body[data-v=exam] .kv-acct{display:none!important}"
    + "@media(max-width:600px){.kv-acct-btn .lg{display:none}.kv-acct{margin-left:10px}}";
  document.head.appendChild(s);
}
function ago(t){ if (!t) return "not yet"; var s = Math.round((Date.now() - t) / 1000);
  return s < 10 ? "just now" : s < 60 ? s + " seconds ago" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : new Date(t).toLocaleDateString(); }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
var box = null, menu = null;
function render(){
  var nav = document.querySelector("nav.contests");
  if (!nav || !authKnown) return;
  css();
  if (!box) { box = document.createElement("div"); box.className = "kv-acct"; nav.appendChild(box);
    box.addEventListener("click", onClick);
    document.addEventListener("click", function(e){ if (menu && !menu.hidden && !box.contains(e.target)) menu.hidden = true; });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape" && menu && !menu.hidden) { menu.hidden = true; box.querySelector("button").focus(); } }); }
  var open = menu && !menu.hidden;
  if (!uid) { box.innerHTML = '<button type="button" class="kv-acct-btn" data-a="sign" aria-haspopup="dialog">Sign in<span class="lg">&nbsp;to save progress</span></button>'; menu = null; return; }
  var pend = pending();
  var dot = state.error ? "err" : (state.busy || pend) ? "busy" : "";
  var label = state.error ? "Sync paused" : (state.busy || pend) ? "Saving…" : "Synced";
  var name = (user.displayName || user.email || "?").trim();
  box.innerHTML = '<button type="button" class="kv-acct-btn in" data-a="menu" aria-haspopup="true" aria-label="Account: ' + label + '" aria-expanded="' + (open ? "true" : "false") + '">'
    + '<span class="kv-av" aria-hidden="true">' + esc(name.charAt(0).toUpperCase()) + '</span><span class="kv-dot ' + dot + '" aria-hidden="true"></span>'
    + '<span class="lg">' + label + '</span></button>'
    + '<div class="kv-menu" role="menu"' + (open ? "" : " hidden") + '><div class="em">' + esc(user.email || name) + '</div>'
    + '<div class="st' + (state.error ? " err" : "") + '">' + (state.error ? esc(state.error) : (state.busy || pend) ? "Saving to your account…" : "Progress saved to your account " + ago(state.last) + ".") + '</div>'
    + (state.pendingPull ? '<button type="button" role="menuitem" data-a="reload">Load progress from your other devices</button><div class="note">Opens this page again. Do it when you aren\'t in the middle of a set.</div>' : "")
    + teamsHTML()
    + '<button type="button" role="menuitem" data-a="now">Sync now</button>'
    + '<button type="button" role="menuitem" data-a="out">Sign out</button><div class="note">Signing out removes your progress from this browser. It stays in your account.</div></div>';
  menu = box.querySelector(".kv-menu");
}
function teamsHTML(){
  var codes = Object.keys(state.teams), h = '<div class="kv-tm">';
  if (state.notice) h += '<div class="note kv-notice">' + esc(state.notice) + '</div>';
  codes.forEach(function(c){ var t = state.teams[c];
    h += '<div class="kv-tm-row"><span><b>' + esc(t.team || c) + '</b><br><small>Your coach sees your totals as ' + esc(t.as || "") + '</small></span><button type="button" class="kv-leave" data-a="leave" data-c="' + esc(c) + '">Leave</button></div>'; });
  h += '<button type="button" role="menuitem" data-a="join">' + (codes.length ? "Join another team" : "Join a team") + '</button>'
    + '<a class="kv-mlink" role="menuitem" href="/coach/">Coach view (for coaches)</a>'
    + '<a class="kv-mlink" role="menuitem" href="https://knovay.com/settings/">Settings: look, your data, practice options</a></div>';
  return h;
}
async function onClick(e){
  var b = e.target.closest("button[data-a]"); if (!b) return;
  var a = b.dataset.a;
  if (a === "sign") return openSign();
  if (a === "menu") { if (menu) { menu.hidden = !menu.hidden; b.setAttribute("aria-expanded", String(!menu.hidden)); } return; }
  if (a === "now") { await pull(); await loadAsg(); await syncPrefs(); await shareTeams(true); if (menu) menu.hidden = false; return; }
  if (a === "join") { openJoin(); return; }
  if (a === "leave") { var c = b.dataset.c, t = state.teams[c];
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Leave " + ((t && t.team) || c) + "?"; return; }
    b.disabled = true; await dropTeam(c, false); if (menu) menu.hidden = false; return; }
  if (a === "reload") { location.reload(); return; }
  if (a === "out") {
    b.disabled = true; b.textContent = "Saving your progress first…";
    clearTimeout(timer);
    var ok = await sync(null);
    if (!ok && pending()) { b.disabled = false; b.textContent = "Sign out"; state.error = "Couldn't save your latest progress, so you're still signed in. Check your connection and try again."; render(); if (menu) menu.hidden = false; return; }
    K.unlink(uid); K.ldel("uil-asg");
    try { await signOut(auth); } catch (err) {}
    location.reload();
  }
}

var dlg = null, mode = "in";
function openSign(){
  css();
  if (!dlg) {
    dlg = document.createElement("div"); dlg.id = "kv-sign"; dlg.hidden = true;
    dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", "kv-sign-h");
    document.body.appendChild(dlg);
    dlg.addEventListener("click", function(e){ if (e.target === dlg) closeSign(); });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape" && dlg && !dlg.hidden) closeSign(); });
  }
  drawSign(); dlg.hidden = false;
  var f = dlg.querySelector("#kv-em"); if (f) f.focus();
}
function closeSign(){ if (dlg) dlg.hidden = true; var b = box && box.querySelector("button"); if (b) b.focus(); }
function drawSign(msg, ok){
  var make = mode === "new";
  dlg.innerHTML = '<div class="card"><button type="button" class="x" aria-label="Close">&times;</button>'
    + '<h3 id="kv-sign-h">' + (make ? "Make a Knovay account" : "Save your progress") + '</h3>'
    + '<p>Sign in and your answers, missed questions, mock scores and essay drafts follow you to any device where you sign in. It\'s the same account as GeoProof, Physica and Calculo.</p>'
    + '<button type="button" class="gg" data-g><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>Continue with Google</button>'
    + '<div class="or">or with your email</div>'
    + '<form novalidate><label for="kv-em">Email</label><input id="kv-em" type="email" autocomplete="email" required>'
    + '<label for="kv-pw">Password' + (make ? " (6 characters or more)" : "") + '</label><input id="kv-pw" type="password" autocomplete="' + (make ? "new-password" : "current-password") + '" required minlength="6">'
    + '<button class="go" type="submit">' + (make ? "Make my account" : "Sign in") + '</button></form>'
    + '<div class="msg' + (ok ? " ok" : "") + '" role="status">' + (msg ? esc(msg) : "") + '</div>'
    + '<div class="row"><button type="button" data-m>' + (make ? "I already have an account" : "Make an account") + '</button>' + (make ? "" : '<button type="button" data-r>Forgot password?</button>') + '</div>'
    + '<p class="fine">Signed out, your progress stays only in this browser. What is saved with an account is described in the <a href="https://knovay.com/privacy.html" target="_blank" rel="noopener">privacy policy</a>.</p></div>';
  dlg.querySelector(".x").onclick = closeSign;
  if (msg) setTimeout(function(){ var f = dlg.querySelector("#kv-em"); if (f && !dlg.hidden) f.focus(); }, 0);
  dlg.querySelector("[data-m]").onclick = function(){ mode = make ? "in" : "new"; drawSign(); dlg.querySelector("#kv-em").focus(); };
  var r = dlg.querySelector("[data-r]");
  if (r) r.onclick = function(){ var em = dlg.querySelector("#kv-em").value.trim();
    if (!em) return drawSign("Type your email first, then choose Forgot password.");
    sendPasswordResetEmail(auth, em).then(function(){ drawSign("If there's an account for " + em + ", a reset link is on its way.", true); })
      .catch(function(err){ drawSign(why(err)); }); };
  dlg.querySelector("[data-g]").onclick = function(){
    signInWithPopup(auth, new GoogleAuthProvider()).then(closeSign).catch(function(err){ drawSign(why(err)); }); };
  dlg.querySelector("form").onsubmit = function(ev){
    ev.preventDefault();
    var em = dlg.querySelector("#kv-em").value.trim(), pw = dlg.querySelector("#kv-pw").value, go = dlg.querySelector(".go");
    if (!em || !pw) return drawSign("Type your email and password.");
    go.disabled = true;
    (make ? createUserWithEmailAndPassword(auth, em, pw) : signInWithEmailAndPassword(auth, em, pw))
      .then(closeSign).catch(function(err){ drawSign(why(err)); var e2 = dlg.querySelector("#kv-em"); e2.value = em; });
  };
}
function openJoin(){
  if (menu) menu.hidden = true;
  openSign(); drawJoin();
}
function drawJoin(found, msg){
  var name = (user && (user.displayName || "")) || "";
  dlg.innerHTML = '<div class="card"><button type="button" class="x" aria-label="Close">&times;</button>'
    + '<h3 id="kv-sign-h">Join your team</h3>'
    + (found ? '<div class="team"><b>' + esc(found.t.name) + '</b><br>' + (found.t.school ? esc(found.t.school) + ' · ' : '') + 'Coach: ' + esc(found.t.coachName || "your coach") + '</div>'
      : '<p>Your coach gives you a six-letter team code.</p>')
    + '<form novalidate>' + (found ? '' : '<label for="kv-code">Team code</label><input id="kv-code" autocomplete="off" spellcheck="false" maxlength="9" required>')
    + '<label for="kv-as">Your name, as your coach will see it</label><input id="kv-as" autocomplete="name" maxlength="60" required value="' + esc(found ? found.as : name) + '">'
    + '<div class="share">Your coach will see this name and, for each contest: how many questions you have answered and got right (overall and by topic), how many are on your retry list, your best past-test scores, when you last practiced, and your progress on the team’s assignments. For the writing contests: how many pieces you have written, how many under contest time, and the scores you gave them. Not your essays, stories, drafts or individual answers, unless you send a piece to your coach yourself. You can leave the team at any time from this menu.</div>'
    + '<button class="go" type="submit">' + (found ? "Join " + esc(found.t.name) : "Find my team") + '</button></form>'
    + '<div class="msg" role="status">' + (msg ? esc(msg) : "") + '</div></div>';
  dlg.querySelector(".x").onclick = closeSign;
  setTimeout(function(){ var f = dlg.querySelector(found ? "#kv-as" : "#kv-code"); if (f) f.focus(); }, 0);
  dlg.querySelector("form").onsubmit = async function(ev){
    ev.preventDefault();
    var go = dlg.querySelector(".go"), as = dlg.querySelector("#kv-as").value.trim().slice(0, 60);
    if (!as && found) return drawJoin(found, "Type your name so your coach knows who you are.");
    go.disabled = true;
    if (!found) {
      var code = cleanCode(dlg.querySelector("#kv-code").value);
      if (code.length !== 6) { go.disabled = false; return drawJoin(null, "A team code has six letters and numbers."); }
      if (state.teams[code]) return drawJoin(null, "You're already on that team.");
      try { var t = await findTeam(code); }
      catch (err) { return drawJoin(null, err && err.code === "permission-denied" ? "Teams aren't switched on yet. Ask your coach." : "Couldn't check the code. Check your connection and try again."); }
      if (!t) return drawJoin(null, "No team has the code " + code + ". Check it with your coach.");
      return drawJoin({ code: code, t: t, as: as });
    }
    try { await joinTeam(found.code, as, found.t); }
    catch (err) { return drawJoin(found, err && err.code === "permission-denied" ? "This team isn't taking you right now. Ask your coach." : "Couldn't join. Check your connection and try again."); }
    closeSign(); state.notice = "You joined " + found.t.name + "."; render(); if (menu) menu.hidden = false;
  };
}
function why(err){
  var c = (err && err.code) || "";
  if (c === "auth/unauthorized-domain" || c === "auth/operation-not-allowed") return "Google sign-in isn't switched on for this site yet. Use your email and password instead.";
  if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "";
  if (c === "auth/popup-blocked") return "Your browser blocked the Google window. Allow pop-ups for this site, or use your email.";
  if (c === "auth/invalid-credential" || c === "auth/wrong-password" || c === "auth/user-not-found" || c === "auth/invalid-login-credentials") return "That email and password don't match an account.";
  if (c === "auth/email-already-in-use") return "There's already an account with that email. Choose \"I already have an account\".";
  if (c === "auth/weak-password") return "Use a password of 6 characters or more.";
  if (c === "auth/invalid-email") return "That doesn't look like an email address.";
  if (c === "auth/too-many-requests") return "Too many tries. Wait a minute and try again.";
  if (c === "auth/network-request-failed") return "No connection. Check your internet and try again.";
  return "Something went wrong (" + (c || "unknown") + "). Try again.";
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
