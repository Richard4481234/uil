/* UIL Practice study plan (uil.knovay.com).
   - A question you miss comes back the next day; each time you get it right when it's due, it comes back
     4, then 14 days later, and after that it leaves the plan. Questions missed before the plan existed are due now.
   - Saved inside each contest's own progress entry, so it syncs with the rest of it (knovay/uil-sync-core.js):
       rv: {questionId: [step, dueDay]}   dy: {day: [answered, right]}   pg: daily goal
     Days are counted in the student's local time (days since 1 Jan 1970).
   - Each contest page sets window.UIL_PAGE (build_web.py) and calls UILPlan.note/undo from its record();
     the start page calls UILPlan.hub(). Loaded before the page's own script; nothing here uses the network. */
(function () {
  "use strict";
  var GAPS = [1, 4, 14], GOALS = [10, 20, 30, 50], GOAL = 20, CAP = 20;
  var obj = function (v) { return v && typeof v === "object" && !Array.isArray(v); };
  function day(t) { var d = t == null ? new Date() : new Date(t); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* questions due today: older missed ones without a schedule first, then by due day */
  function queue(s, today, has) {
    today = today == null ? day() : today;
    var rv = obj(s && s.rv) ? s.rv : {}, out = [], seen = {};
    (Array.isArray(s && s.missed) ? s.missed : []).forEach(function (id, i) {
      if (!(id in rv) && !seen[id] && (!has || has(id))) { seen[id] = 1; out.push([-1e9 + i, id]); }
    });
    Object.keys(rv).forEach(function (id) {
      var e = rv[id];
      if (Array.isArray(e) && +e[1] <= today && !seen[id] && (!has || has(id))) { seen[id] = 1; out.push([+e[1], id]); }
    });
    out.sort(function (a, b) { return a[0] - b[0]; });
    return out.map(function (x) { return x[1]; });
  }
  function right(rv, id, was, today) {
    if (!was) return;
    if (+was[1] > today) { rv[id] = was; return; }     // right before it was due: the schedule stays
    var s = (+was[0] || 0) + 1;
    if (s >= GAPS.length) delete rv[id]; else rv[id] = [s, today + GAPS[s]];
  }
  /* one answer; returns what undo() needs if the student then says "my answer was right" */
  function note(s, id, ok, skipped) {
    var today = day();
    if (!obj(s.rv)) s.rv = {};
    var was = Array.isArray(s.rv[id]) ? s.rv[id].slice() : null;
    if (ok) right(s.rv, id, was, today); else s.rv[id] = [0, today + GAPS[0]];
    if (!skipped) {
      if (!obj(s.dy)) s.dy = {};
      var c = Array.isArray(s.dy[today]) ? s.dy[today] : (s.dy[today] = [0, 0]);
      c[0] += 1; if (ok) c[1] += 1;
    }
    return { id: id, was: was, ok: !!ok, counted: !skipped, day: today };
  }
  function undo(s, tok, id) {
    if (!tok || tok.id !== id || tok.ok) return;
    if (!obj(s.rv)) s.rv = {};
    if (tok.was) right(s.rv, id, tok.was, tok.day); else delete s.rv[id];
    if (tok.counted && obj(s.dy) && Array.isArray(s.dy[tok.day])) s.dy[tok.day][1] += 1;
    tok.ok = true;
  }
  /* options from knovay.com/settings/ (saved in this browser): {goal, plan: false = hide the plan, review: false = no review schedule} */
  function prefs() { try { var p = JSON.parse(localStorage.getItem("uil-prefs") || "null"); return obj(p) ? p : {}; } catch (e) { return {}; } }
  function reviewOn() { return prefs().review !== false; }
  function answeredOn(s, d) { var c = obj(s && s.dy) ? s.dy[d] : null; return Array.isArray(c) ? +c[0] || 0 : 0; }
  function goalOf(s) { var g = +(s && s.pg), d = +prefs().goal; return GOALS.indexOf(g) >= 0 ? g : GOALS.indexOf(d) >= 0 ? d : GOAL; }

  /* ---------- look: the contest pages' test-sheet style (ink rules, Tinos, red-pencil Caveat, #2-pencil yellow) */
  var CSS = ".kvp{margin:0 0 26px}"
    + ".kvp-h{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;margin:0 0 10px}"
    + ".kvp-h h2{font:700 clamp(24px,2.6vw,30px)/1.15 Tinos,'Times New Roman',serif;margin:0}"
    + ".kvp-h p{margin:0;font-size:14px;color:var(--soft)}"
    + ".kvp-box{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:18px 28px;border:2px solid var(--ink);border-radius:10px;padding:18px 20px;background:var(--bg)}"
    + "@media(max-width:860px){.kvp-box{grid-template-columns:minmax(0,1fr);padding:16px}}"
    + ".kvp-day{display:grid;gap:10px;align-content:start}"
    + ".kvp-num{margin:0;font-size:15px;color:var(--soft)}"
    + ".kvp-num b{font:700 40px/1 Caveat,cursive;color:var(--red);margin-right:6px;vertical-align:-3px}"
    + ".kvp-num.met b{color:var(--ink)}"
    + ".kvp-bar{height:6px;border-radius:3px;background:var(--tint);border:1px solid var(--rule);overflow:hidden}"
    + ".kvp-bar i{display:block;height:100%;background:var(--ink)}"
    + ".kvp-wk{border-collapse:collapse;width:100%;max-width:300px;table-layout:fixed;font-size:12px}"
    + ".kvp-wk th{font-weight:600;color:var(--soft);padding:0 0 3px;text-align:center}"
    + ".kvp-wk th.now{color:var(--ink)}"
    + ".kvp-wk td{border:1px solid var(--ink);height:34px;text-align:center;font:700 21px/1 Caveat,cursive;color:var(--red);padding:0}"
    + ".kvp-wk td.met{background:var(--yel);color:#141518}"
    + ".kvp-wk td.now{border-width:2px}"
    + ".kvp-goal{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--soft)}"
    + ".kvp-goal select{font:inherit;color:var(--ink);background:var(--bg);border:1.5px solid var(--ink);border-radius:6px;padding:4px 6px;min-height:36px}"
    + ".kvp-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;align-content:start}"
    + ".kvp-it{display:grid;gap:3px;align-content:start;text-align:left;border:2px solid var(--ink);border-radius:8px;background:var(--bg);color:var(--ink);padding:12px 14px;cursor:pointer;font:inherit;text-decoration:none;min-height:88px}"
    + ".kvp-it:hover{background:var(--tint)}"
    + ".kvp-it b{font:700 20px/1.2 Tinos,'Times New Roman',serif}"
    + ".kvp-it span{font-size:14px;color:var(--soft)}"
    + ".kvp-it .n{font:700 30px/.8 Caveat,cursive;color:var(--red);margin-right:4px}"
    + ".kvp-it.due{border-color:#141518;background:var(--yel);color:#141518}"
    + ".kvp-it.due span{color:#3a3d44}.kvp-it.due .n{color:#b30f1a}"
    + ".kvp-it.due:hover{filter:brightness(.97)}"
    + ".kvp-done{margin:0;font-size:15px;color:var(--soft);align-self:center}"
    + ".kvp-list.sm{grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:10px}"
    + ".kvp-list.sm .kvp-it{min-height:0;padding:9px 12px}.kvp-list.sm .kvp-it b{font-size:18px}"
    + ".kvp-why{grid-column:1/-1;margin:0;font-size:13px;color:var(--soft);border-top:1px solid var(--rule);padding-top:10px}"
    + ".kvp-why a,.kvp-done a{color:inherit;text-underline-offset:2px}";
  function style() {
    if (document.getElementById("kvp-css")) return;
    var st = document.createElement("style"); st.id = "kvp-css"; st.textContent = CSS; document.head.appendChild(st);
  }

  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  /* the last seven days, today last: count in red pencil, yellow where the goal was met (goal 0 = just practiced) */
  function week(count, goal, today) {
    var hs = "", cs = "";
    for (var d = today - 6; d <= today; d++) {
      var wd = new Date(d * 86400000).getUTCDay(), n = count(d), met = goal ? n >= goal : n > 0, now = d === today ? " now" : "";
      var lab = (d === today ? "Today" : DAYS[wd]) + ": " + (n ? n + " answered" + (goal && met ? ", goal met" : "") : "none");
      hs += '<th scope="col" class="' + now.trim() + '" aria-hidden="true">' + DAYS[wd].charAt(0) + "</th>";
      cs += '<td class="' + ((met && goal ? "met" : "") + now).trim() + '" aria-label="' + esc(lab) + '">' + (n ? (n > 999 ? "999+" : n) : "") + "</td>";
    }
    return '<table class="kvp-wk"><caption class="kv-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Answered in the last seven days</caption><tr>' + hs + "</tr><tr>" + cs + "</tr></table>";
  }

  /* ---------- a contest page: api = window.UIL_PAGE */
  function draw(api) {
    if (!api || !api.ready()) return;
    var home = document.getElementById("home"); if (!home) return;
    var box = document.getElementById("kvp");
    if (prefs().plan === false) { if (box) box.remove(); return; }
    style();
    if (!box) { box = document.createElement("section"); box.id = "kvp"; box.className = "kvp"; box.setAttribute("aria-labelledby", "kvp-h"); home.insertBefore(box, home.firstChild); }
    var s = api.store(), today = day(), goal = goalOf(s), n = answeredOn(s, today), one = api.noun[0], many = api.noun[1];
    var rev = reviewOn(), q = rev ? queue(s, today, api.has) : [], total = 0, t = obj(s.t) ? s.t : {};
    var names = api.topics(), stats = [];
    names.forEach(function (nm, i) {
      var c = Array.isArray(t[i]) ? t[i] : [0, 0], a = +c[0] || 0, r = +c[1] || 0; total += a;
      if (nm) stats.push({ i: i, n: nm, a: a, r: r });
    });
    var avail = function (x) { try { return api.count(x.i) > 0; } catch (e) { return false; } };
    var weak = stats.filter(function (x) { return x.a >= 5 && x.r / x.a < 0.85; })
      .sort(function (x, y) { return (x.r + 1) / (x.a + 2) - (y.r + 1) / (y.a + 2); }).filter(avail);
    var fresh = stats.filter(function (x) { return x.a === 0; }).filter(avail);
    var mock = api.mockName(), items = [];
    if (q.length) {
      var k = Math.min(q.length, CAP);
      items.push('<button type="button" class="kvp-it due" data-a="review"><b><span class="n">' + k + "</span> to review</b><span>"
        + (q.length > CAP ? "The " + k + " longest waiting of " + q.length + " " + many + " due" : (k === 1 ? "A " + one + " you missed, due again today" : many.charAt(0).toUpperCase() + many.slice(1) + " you missed, due again today")) + "</span></button>");
    }
    var topicItem = function (x, why) { return '<button type="button" class="kvp-it" data-a="topic" data-t="' + x.i + '"><b>' + esc(x.n) + "</b><span>" + why + "</span></button>"; };
    var mockItem = function (why) { return mock ? '<button type="button" class="kvp-it" data-a="mock"><b>' + esc(mock) + "</b><span>" + why + "</span></button>" : ""; };
    if (!total && !q.length) {
      items.push(mockItem("See where you stand. Your plan builds from your answers."));
      if (fresh[0]) items.push(topicItem(fresh[0], "Or start with one topic"));
    } else {
      if (weak[0]) items.push(topicItem(weak[0], "Your weakest topic: " + Math.round(100 * weak[0].r / weak[0].a) + "% right of " + weak[0].a));
      if (fresh[0]) items.push(topicItem(fresh[0], "A topic you haven’t tried yet"));
      else if (weak[1]) items.push(topicItem(weak[1], "Next weakest: " + Math.round(100 * weak[1].r / weak[1].a) + "% right of " + weak[1].a));
      if (items.length < 2) items.push(mockItem(q.length ? "Timed, scored like the real test" : "Nothing due and no weak topic: time yourself"));
    }
    items = items.filter(Boolean);
    var met = n >= goal;
    box.innerHTML = '<div class="kvp-h"><h2 id="kvp-h">Today’s plan</h2>'
      + "<p>" + (!rev ? "Review schedule is off" : q.length ? q.length + " " + (q.length === 1 ? one : many) + " due for review" : "Nothing due for review today") + "</p></div>"
      + '<div class="kvp-box"><div class="kvp-day">'
      + '<p class="kvp-num' + (met ? " met" : "") + '"><b>' + n + "</b>" + (met ? "answered today. Goal met." : "of " + goal + " answered today") + "</p>"
      + '<div class="kvp-bar" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(100 * n / goal)) + '%"></i></div>'
      + week(function (d) { return answeredOn(s, d); }, goal, today)
      + '<label class="kvp-goal">Daily goal <select id="kvp-goal">' + GOALS.map(function (g) { return '<option value="' + g + '"' + (g === goal ? " selected" : "") + ">" + g + " " + many + "</option>"; }).join("") + "</select></label>"
      + "</div>"
      + (items.length ? '<div class="kvp-list">' + items.join("") + "</div>" : '<p class="kvp-done">Nothing to suggest yet.</p>')
      + '<p class="kvp-why">' + (rev ? many.charAt(0).toUpperCase() + many.slice(1) + " you miss come back the next day. Get one right when it’s due and it comes back 4 days later, then 14, then it’s done."
        : "The review schedule is off.") + ' Change your plan in <a href="https://knovay.com/settings/#practice">Knovay settings</a>.</p>'
      + "</div>";
    box.onclick = function (e) {
      var b = e.target.closest(".kvp-it"); if (!b) return;
      if (b.dataset.a === "review") api.review(queue(api.store(), day(), api.has).slice(0, CAP));
      else if (b.dataset.a === "topic") api.topic(+b.dataset.t);
      else if (b.dataset.a === "mock") api.mock();
    };
    box.querySelector("#kvp-goal").onchange = function (e) { api.store().pg = +e.target.value; api.save(); draw(api); };
  }

  /* ---------- the start page: answered today across the contests, reviews due, links straight into them */
  function hub(root, contests) {
    if (!root) return;
    style();
    var today = day(), stores = contests.map(function (c) { var s = null; try { s = JSON.parse(localStorage.getItem(c.store) || "null"); } catch (e) {} return obj(s) ? s : {}; });
    var ever = stores.some(function (s) { return (Array.isArray(s.n) && s.n.some(function (x) { return +x > 0; })) || (Array.isArray(s.missed) && s.missed.length) || obj(s.dy); });
    if (!ever) { root.hidden = true; root.innerHTML = ""; return; }
    var count = function (d) { return stores.reduce(function (t, s) { return t + answeredOn(s, d); }, 0); };
    var n = count(today), due = [], rev = reviewOn();
    if (rev) contests.forEach(function (c, i) { var k = queue(stores[i], today).length; if (k) due.push([c, k]); });
    root.hidden = false;
    root.className = "kvp";
    root.setAttribute("aria-labelledby", "kvp-h");
    root.innerHTML = '<div class="kvp-h"><h2 id="kvp-h">Today</h2><p>' + (!rev ? "Review schedule is off" : due.length ? "Reviews due in " + due.length + (due.length === 1 ? " contest" : " contests") : "Nothing due for review today") + "</p></div>"
      + '<div class="kvp-box"><div class="kvp-day">'
      + '<p class="kvp-num"><b>' + n + "</b>answered today across your contests</p>"
      + week(count, 0, today)
      + "</div>"
      + (due.length ? '<div class="kvp-list sm">' + due.map(function (x) {
          var c = x[0], k = x[1];
          return '<a class="kvp-it" href="' + c.path + '#review"><b><span class="n">' + Math.min(k, CAP) + "</span> to review</b><span>" + c.name + (k > CAP ? ": " + k + " " + c.noun + " due" : "") + "</span></a>";
        }).join("") + "</div>"
        : '<p class="kvp-done">' + (rev ? "Missed questions come back here the next day, then 4 and 14 days after you get them right." : 'The review schedule is off. Turn it on in <a href="https://knovay.com/settings/#practice">Knovay settings</a>.') + "</p>")
      + "</div>";
  }

  window.UILPlan = { GAPS: GAPS, day: day, queue: queue, prefs: prefs, reviewOn: reviewOn, note: note, undo: undo, answeredOn: answeredOn, goalOf: goalOf, draw: draw, hub: hub };
  if (window.UIL_PAGE) try { draw(window.UIL_PAGE); } catch (e) {}
})();
