/* UIL Practice (uil.knovay.com) — sending a piece of writing to the coach, and reading the coach's score.
   Writing pages only (Ready Writing, the journalism contests, A+ Editorial and Creative Writing).

   Nothing leaves the browser unless the student presses Send. A sent piece is a copy kept at
   uilTeams/{code}/members/{uid}/work/{id} for that team's coach, who scores it on the coach page with the
   same UIL rubric (the fb field). The student can change it until it is scored and take it back at any time.
   If the database rules for this aren't published yet (permission-denied), nothing is shown.

   The page tells this file what is on screen through window.UILWork.view(...) (hooks from build_web.py) and
   describes a piece through window.UIL_PAGE.piece(id) / set(ids, label).
   Firestore has no arrays of arrays, so rows are lists of objects: self.rows / fb.rows [{n: rubric row, l: level}],
   items[].cnt [{c: count, a, b: the range, n: line name}], fb.items [{m: mark, t: note}]. */
import { db } from "./uil-firebase.js";
import { doc, collection, getDocs, getDoc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// true since 2026-12-05 (the rules for work/ are published). False hides the invitations for signed-out students and students without a team
// (a student on a team sees the bar only if the database lets them read their sent pieces, whatever this says)
var INVITE = true;
var APLUS = /^\/aplus-/.test(location.pathname);   // grades 2–8 (A+) pages: no accounts, nothing goes to a coach
var PG = window.UIL_PAGE || null;
var A = null;                                  // window.KVAccount (uil-sync.js)
var S = { list: [], coach: {}, loaded: "", loading: null, off: false, at: 0, err: "" };   // list: [{code, wid, d}] for this contest
var mounts = {};                               // what's on screen: {score|practice|results: {id | ids, label}}
var ui = {};                                   // per mount: {ask: true, sure: wid, msg}
var showFb = false;                            // opened from the notice: bring the coach's score into view
var UNIT = (PG && PG.unit) || ["piece", "pieces"];

function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function $(s){ return document.querySelector(s); }
function uid(){ return A && A.user ? A.user.uid : null; }
function codes(){ var t = A ? A.teams : {}; return Object.keys(t).sort(function(a, b){ return (t[a].joined || 0) - (t[b].joined || 0); }); }
function day(t){ try { return new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" }); } catch (e) { return ""; } }
function coachOf(code){ var c = S.coach[code]; return (c && c.coachName) || "your coach"; }
function teamOf(code){ var t = A ? A.teams[code] : null; return (t && t.team) || (S.coach[code] && S.coach[code].name) || code; }
function sig(p){ var s = (p.ti || "") + "\n" + (p.tx || ""), h = 5381; for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + ":" + s.length; }
function newId(){ var c = "abcdefghijkmnpqrstuvwxyz23456789", a = new Uint32Array(16); crypto.getRandomValues(a); return Array.from(a, function(v){ return c[v % c.length]; }).join(""); }
function seen(){ try { return JSON.parse(localStorage.getItem("uil-work-seen") || "{}") || {}; } catch (e) { return {}; } }
function markSeen(w){ if (!w || !w.d.fb) return; var s = seen(); if (s[w.wid] === w.d.fb.at) return; s[w.wid] = w.d.fb.at; try { localStorage.setItem("uil-work-seen", JSON.stringify(s)); } catch (e) {} }

/* ---------- what this student has sent from this contest (all their teams) */
async function load(force){
  var me = uid(), cs = codes(), key = me + "|" + cs.join(",");
  if (!me || !cs.length || !db || !PG) { S.list = []; S.loaded = key; draw(); return; }
  if (!force && S.loaded === key && Date.now() - S.at < 20000) return;
  if (S.loading) return S.loading;
  S.loading = (async function(){
    var out = [], denied = 0;
    for (var i = 0; i < cs.length; i++) {
      var code = cs[i];
      try {
        if (!S.coach[code]) { var t = await getDoc(doc(db, "uilTeams", code)); if (t.exists()) S.coach[code] = t.data(); }
        var q = await getDocs(collection(db, "uilTeams", code, "members", me, "work"));
        q.docs.forEach(function(x){ var d = x.data(); if (d && d.c === PG.key) out.push({ code: code, wid: x.id, d: d }); });
      } catch (e) { if (e && e.code === "permission-denied") denied++; else S.err = "net"; }
    }
    if (me !== uid()) return;
    S.off = denied === cs.length;            // the database doesn't allow it yet: show nothing
    S.list = out; S.loaded = key; S.at = Date.now();
  })();
  try { await S.loading; } finally { S.loading = null; }
  draw();
}
function sent(key){ return S.list.filter(function(w){ return w.d.key === key; }).sort(function(a, b){ return (b.d.at || 0) - (a.d.at || 0); }); }

/* ---------- sending, updating, taking back */
async function send(p, code, w){
  var me = uid(); if (!me) return;
  var tm = (A.teams[code] || {});
  var d = { c: PG.key, key: p.key, id: p.id || "", name: tm.as || "", ti: p.ti || "", tx: p.tx || "", wc: p.wc || 0, lab: p.lab || "", q: p.q || "",
            mk: p.mk || "", sig: sig(p), at: Date.now(), v: w ? (w.d.v || 1) + 1 : 1 };
  if (p.self) d.self = p.self;
  if (p.items) d.items = p.items;
  var wid = w && !w.d.fb ? w.wid : newId();
  await setDoc(doc(db, "uilTeams", code, "members", me, "work", wid), d);
  S.list = S.list.filter(function(x){ return x.wid !== wid; }).concat([{ code: code, wid: wid, d: d }]);
}
async function takeBack(w){
  await deleteDoc(doc(db, "uilTeams", w.code, "members", uid(), "work", w.wid));
  S.list = S.list.filter(function(x){ return x.wid !== w.wid; });
}

/* ---------- drawing */
function css(){
  if (document.getElementById("kvw-css")) return;
  var s = document.createElement("style"); s.id = "kvw-css";
  s.textContent = ""
    + ".kvw[hidden]{display:none!important}"
    + ".kvw-card{margin:22px 0 0;border:2px solid var(--ink);border-radius:12px;padding:16px 18px 14px;background:var(--bg);max-width:820px}"
    + ".kvw-card h3{margin:0 0 6px;font:700 20px/1.25 Tinos,'Times New Roman',serif}"
    + ".kvw-card p{margin:0 0 8px;line-height:1.5}.kvw-card .muted{font-size:14px}"
    + ".kvw-acts{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0 0}"
    + ".kvw-acts .btn{min-height:42px}"
    + ".kvw-share{font-size:14px;background:var(--tint);border-radius:10px;padding:10px 12px;margin:10px 0 0;line-height:1.5}"
    + ".kvw-pick{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0 0;font-size:15px}"
    + ".kvw-pick select{font:inherit;padding:8px 10px;border-radius:8px;border:1.5px solid var(--rule);background:var(--bg);color:var(--ink)}"
    + ".kvw-top{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}"
    + ".kvw-mark{font:700 40px/1 Caveat,cursive;color:var(--red)}"
    + ".kvw-fb table{border-collapse:collapse;width:100%;font-size:15px;margin:10px 0 0}"
    + ".kvw-fb th{font-size:13px;color:var(--soft);font-weight:600;text-align:left;padding:4px 8px}"
    + ".kvw-fb td{border-top:1px solid var(--rule);padding:7px 8px;text-align:left;vertical-align:top}"
    + ".kvw-fb td.c{font:700 21px/1.1 Caveat,cursive;color:var(--red);white-space:nowrap}"
    + ".kvw-fb td.y{color:var(--soft);white-space:nowrap}"
    + ".kvw-cm{margin:12px 0 0;padding:10px 12px;border-left:4px solid var(--red);background:var(--tint);border-radius:0 8px 8px 0}"
    + ".kvw-cm b{display:block;font-size:13px;color:var(--soft);font-weight:600;margin:0 0 2px}"
    + ".kvw-cm p{margin:0 0 8px;white-space:pre-wrap;font:600 21px/1.25 Caveat,cursive;color:var(--ink)}.kvw-cm p:last-child{margin:0}"
    + ".kvw-msg{font-size:14px;color:var(--red);margin:8px 0 0}.kvw-msg:empty{display:none}"
    + ".kvw-badge{display:inline-block;margin:4px 0 0 0;font-size:13px;padding:2px 9px;border-radius:999px;border:1.5px solid var(--rule);color:var(--soft);white-space:nowrap}"
    + ".kvw-badge.fb{border:0;padding:0;font:700 22px/1 Caveat,cursive;color:var(--red)}"
    + ".kvw-news{margin:0 0 18px;border-radius:12px;padding:14px 16px;background:var(--pick);border:2px solid var(--ink)}"
    + ".kvw-news h3{margin:0 0 6px;font:700 18px/1.3 'Public Sans',system-ui,sans-serif}"
    + ".kvw-news ul{margin:0;padding:0;list-style:none}.kvw-news li{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--rule)}"
    + ".kvw-news li:first-child{border-top:0}.kvw-news li span{flex:1;min-width:200px}"
    + ".kvw-news .kvw-mark{font-size:28px}"
    + "@media print{.kvw{display:none!important}}";
  document.head.appendChild(s);
}
function fbHTML(w){
  var f = w.d.fb, me = w.d.self, rows = Array.isArray(f.rows) ? f.rows : [], items = Array.isArray(f.items) ? f.items : [];
  var you = me && Array.isArray(me.rows) ? me.rows : null;
  var h = '<div class="kvw-fb"><div class="kvw-top">' + (f.max ? '<span class="kvw-mark">' + esc(f.pts) + "/" + esc(f.max) + "</span>" : "")
    + "<span>" + esc(f.by || coachOf(w.code)) + (f.max ? "’s score" : "’s notes") + ", " + esc(day(f.at)) + (me && me.max ? ' <span class="muted">· your own: ' + esc(me.pts) + "/" + esc(me.max) + "</span>" : "") + "</span></div>";
  if (rows.length) h += '<table><thead><tr><th scope="col">UIL’s rubric</th><th scope="col">Coach</th>' + (you ? '<th scope="col">You</th>' : "") + "</tr></thead><tbody>"
    + rows.map(function(r, i){ return "<tr><td>" + esc(r.n) + '</td><td class="c">' + esc(r.l || "–") + "</td>" + (you ? '<td class="y">' + esc((you[i] && you[i].l) || "–") + "</td>" : "") + "</tr>"; }).join("") + "</tbody></table>";
  if (items.length) h += '<table><thead><tr><th scope="col">Headline</th><th scope="col">Coach</th></tr></thead><tbody>'
    + items.map(function(r, i){ var it = (w.d.items || [])[i] || {}; return "<tr><td>" + esc((it.ln || []).filter(Boolean).join(" / ") || "(blank)") + '<br><span class="muted">' + esc(it.lab || "") + '</span></td><td class="c">' + esc(r.m || "–") + (r.t ? '<br><span style="font-size:18px">' + esc(r.t) + "</span>" : "") + "</td></tr>"; }).join("") + "</tbody></table>";
  var cm = f.cm || {};
  if (cm.s || cm.i) h += '<div class="kvw-cm">' + (cm.s ? "<b>Strengths</b><p>" + esc(cm.s) + "</p>" : "") + (cm.i ? "<b>Work on</b><p>" + esc(cm.i) + "</p>" : "") + "</div>";
  return h + "</div>";
}
function bar(where, p){
  var el = document.getElementById(where === "score" ? "kvwScore" : where === "practice" ? "kvwPrac" : "kvwRes");
  if (!el) return;
  css();
  if (!A || !A.known || S.off || !p || (!INVITE && (!A.user || !codes().length))) { el.hidden = true; el.innerHTML = ""; return; }
  var u = ui[where] || (ui[where] = {}), one = UNIT[0], cs = codes(), h = '<div class="kvw-card" data-where="' + where + '">';
  if (!A.user) h += "<h3>Want your coach to score this?</h3><p>Sign in and join your team, then send your " + esc(one) + " from here. Your coach scores it with UIL’s rubric and you see the score here.</p>"
    + '<div class="kvw-acts"><button type="button" class="btn" data-w="sign">Sign in</button></div>';
  else if (!cs.length) h += "<h3>Want your coach to score this?</h3><p>Join your team with the six-letter code your coach gives you, then send your " + esc(one) + " from here.</p>"
    + '<div class="kvw-acts"><button type="button" class="btn" data-w="join">Join a team</button></div>';
  else if (S.loaded.indexOf(uid() + "|") !== 0) h += '<p class="muted">Checking what you’ve sent to your coach…</p>';
  else {
    var all = sent(p.key), w = all[0], earlier = all.slice(1).filter(function(x){ return x.d.fb; }), changed = w && w.d.sig !== sig(p);
    if (!w) {
      if (!p.ok) h += "<h3>Send it to your coach</h3><p class=\"muted\">" + (p.why || "Write a little more first, then send it to your coach.") + "</p>";
      else if (!u.ask) h += "<h3>Send it to your coach</h3><p>" + (cs.length === 1 ? esc(coachOf(cs[0])) : "Your coach") + " can read it, score it with UIL’s rubric and leave comments. The score shows up here.</p>"
        + '<div class="kvw-acts"><button type="button" class="btn pri" data-w="ask">Send to ' + esc(cs.length === 1 ? coachOf(cs[0]) : "my coach") + "…</button></div>";
      else h += consent(p, cs, u);
    } else {
      if (w.d.fb) { h += "<h3>Your coach scored it</h3>" + fbHTML(w); markSeen(w); }
      else h += "<h3>Sent to " + esc(coachOf(w.code)) + "</h3><p>" + "Sent " + esc(day(w.d.at)) + " to " + esc(teamOf(w.code)) + ". Waiting for a score" + (changed ? ". You’ve changed your " + esc(one) + " since you sent it." : ".") + "</p>";
      if (earlier.length) h += '<p class="muted" style="margin-top:8px">Earlier: ' + earlier.map(function(x){ return (x.d.fb.max ? x.d.fb.pts + "/" + x.d.fb.max : "notes") + " on " + day(x.d.at); }).join(", ") + ".</p>";
      h += '<div class="kvw-acts">'
        + (changed && p.ok ? '<button type="button" class="btn pri" data-w="resend" data-id="' + esc(w.wid) + '">' + (w.d.fb ? "Send the new version for another score" : "Send the new version") + "</button>" : "")
        + '<button type="button" class="btn lnk" data-w="back" data-id="' + esc(w.wid) + '">' + (u.sure === w.wid ? (w.d.fb ? "Take it back? Your coach’s score goes too. Select again." : "Take it back? Select again.") : "Take it back") + "</button></div>";
    }
  }
  h += '<p class="kvw-msg" role="status">' + esc(u.msg || "") + "</p></div>";
  el.innerHTML = h; el.hidden = false;
  if (showFb && el.querySelector(".kvw-fb")) { showFb = false; setTimeout(function(){ el.scrollIntoView({ block: "start", behavior: "smooth" }); }, 50); }
}
function consent(p, cs, u){
  var pick = u.code && cs.indexOf(u.code) >= 0 ? u.code : cs[0];
  return "<h3>Send it to your coach</h3>"
    + (cs.length > 1 ? '<div class="kvw-pick"><label for="kvwTeam">Send to</label><select id="kvwTeam">' + cs.map(function(c){ return '<option value="' + esc(c) + '"' + (c === pick ? " selected" : "") + ">" + esc(coachOf(c)) + " (" + esc(teamOf(c)) + ")</option>"; }).join("") + "</select></div>" : "")
    + '<div class="kvw-share">' + esc(cs.length > 1 ? "The coach you choose" : coachOf(pick)) + " will see this " + esc(UNIT[0]) + (p.ti ? " and its title" : "") + (p.self ? ", the score you gave it" : "") + ", the prompt it answers and the name you use on the team (" + esc((A.teams[pick] || {}).as || "") + "). Your coach can score it and leave comments. You can take it back at any time.</div>"
    + '<div class="kvw-acts"><button type="button" class="btn pri" data-w="send">Send it</button><button type="button" class="btn lnk" data-w="cancel">Cancel</button></div>';
}
function list(){
  var ul = $("#eList"); if (!ul || !A || !A.user || S.off) return;
  css();
  Array.prototype.forEach.call(ul.children, function(li){
    var b = li.querySelector("[data-open],[data-score]"), key = b && (b.getAttribute("data-open") || b.getAttribute("data-score"));
    var old = li.querySelector(".kvw-badge"); if (old) old.remove();
    var w = key && sent(key)[0]; if (!w) return;
    var s = li.querySelector(".es") || li, t = document.createElement("span");
    t.className = "kvw-badge" + (w.d.fb && w.d.fb.max ? " fb" : "");
    t.title = w.d.fb ? coachOf(w.code) + "’s score" : "Sent to " + coachOf(w.code);
    t.textContent = w.d.fb ? (w.d.fb.max ? "Coach " + w.d.fb.pts + "/" + w.d.fb.max : "Coach’s notes") : "Sent to coach";
    s.appendChild(document.createElement("br")); s.appendChild(t);
  });
}
function home(){
  var el = $("#kvwNews"); if (!el) return;
  var s = seen(), news = S.off || !A || !A.user ? [] : S.list.filter(function(w){ return w.d.fb && s[w.wid] !== w.d.fb.at; }).sort(function(a, b){ return b.d.fb.at - a.d.fb.at; });
  if (!news.length) { el.hidden = true; el.innerHTML = ""; return; }
  css();
  el.innerHTML = '<div class="kvw-news" role="status"><h3>' + (news.length === 1 ? "Your coach scored your " + esc(UNIT[0]) : "Your coach scored " + news.length + " of your " + esc(UNIT[1])) + "</h3><ul>"
    + news.slice(0, 4).map(function(w){ var f = w.d.fb;
      return "<li>" + (f.max ? '<span class="kvw-mark" style="flex:none;min-width:0">' + esc(f.pts) + "/" + esc(f.max) + "</span>" : "") + "<span>" + esc(w.d.ti || w.d.lab || "Untitled") + ' <span class="muted">· ' + esc(f.by || coachOf(w.code)) + ", " + esc(day(f.at)) + "</span></span>"
        + (PG.open && PG.can(w.d.key) ? '<button type="button" class="btn" data-w="open" data-k="' + esc(w.d.key) + '">See it</button>' : "")
        + '<button type="button" class="btn lnk" data-w="seen" data-id="' + esc(w.wid) + '">Got it</button></li>'; }).join("") + "</ul></div>";
  el.hidden = false;
}
function draw(){
  if (!PG) return;
  for (var k in mounts) { var m = mounts[k];
    var p = null; try { p = k === "results" ? PG.set(m.ids, m.label) : PG.piece(m.id); } catch (e) {}
    bar(k, p); }
  list(); home();
}

/* ---------- clicks */
document.addEventListener("click", async function(e){
  var b = e.target.closest("[data-w]"); if (!b || !PG) return;
  var a = b.getAttribute("data-w"), card = b.closest(".kvw-card"), where = card ? card.getAttribute("data-where") : null, u = where ? (ui[where] || (ui[where] = {})) : {};
  var m = where ? mounts[where] : null, p = null; try { p = m ? (where === "results" ? PG.set(m.ids, m.label) : PG.piece(m.id)) : null; } catch (x) {}
  if (a === "sign") return A && A.signIn();
  if (a === "join") return A && A.join();
  if (a === "open") { var k = b.getAttribute("data-k"); showFb = true; try { PG.open(k); } catch (x) {} return; }
  if (a === "seen") { var w0 = S.list.filter(function(x){ return x.wid === b.getAttribute("data-id"); })[0]; markSeen(w0); home(); return; }
  if (a === "ask") { u.ask = true; u.msg = ""; draw(); var f = document.querySelector('.kvw-card[data-where="' + where + '"] [data-w=send]'); if (f) f.focus(); return; }
  if (a === "cancel") { u.ask = false; u.msg = ""; draw(); return; }
  if (!p) return;
  var w = S.list.filter(function(x){ return x.wid === b.getAttribute("data-id"); })[0];
  if (a === "back" && u.sure !== (w && w.wid)) { u.sure = w && w.wid; draw(); return; }
  b.disabled = true; u.msg = "";
  try {
    if (a === "send") { var sel = document.getElementById("kvwTeam"), code = sel ? sel.value : codes()[0]; u.code = code; await send(p, code, null); u.ask = false; }
    else if (a === "resend") await send(p, w.code, w);
    else if (a === "back") { await takeBack(w); u.sure = null; }
  } catch (x) {
    u.msg = x && x.code === "permission-denied" ? "Your team isn’t taking writing right now. Ask your coach." : "Couldn’t reach your coach’s list. Check your connection and try again.";
  }
  draw();
});

/* ---------- the page tells us what's on screen */
if (!APLUS) window.UILWork = {
  view: function(what, a, b){
    if (what === "score" || what === "practice") { mounts = {}; mounts[what] = { id: a }; ui[what] = ui[what] && ui[what].id === a ? ui[what] : { id: a }; }
    else if (what === "results") { mounts = { results: { ids: a, label: b } }; ui.results = {}; }
    if (what !== "list" && what !== "home") load(false);
    draw();
  }
};
function start(){
  A = window.KVAccount;
  if (!A) { setTimeout(start, 100); return; }
  A.onChange(function(){ S.loaded = ""; load(true); });
  window.addEventListener("kv-teams", function(){ load(true); });
  try { var n = PG && PG.now ? PG.now() : null; if (n && n.id && (n.v === "score" || n.v === "practice")) window.UILWork.view(n.v, n.id); } catch (e) {}
}
if (!APLUS) start();
