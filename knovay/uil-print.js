/* Printable practice tests for UIL Practice (uil.knovay.com).
   A contest page describes its test with window.UIL_PRINT (written into the page by uilweb/print_patch.py);
   UILPrint.open() lays it out as paper: the test, an answer sheet, any extra handouts (a word list for the reader),
   and a separate answer key, each starting on a new page. The preview shows what will print; the checkboxes choose
   which parts go to the printer, so the key can be printed on its own. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const CSS = `
#kvPrint{position:fixed;inset:0;z-index:2147483000;background:#dcdcd8;overflow:auto;color:#111;-webkit-overflow-scrolling:touch}
#kvPrint .kvp-bar{position:sticky;top:0;z-index:2;background:#fff;border-bottom:1px solid #bbb;padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;font:15px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;color:#111}
#kvPrint .kvp-bar h2{font:600 16px/1.3 system-ui,-apple-system,'Segoe UI',sans-serif;margin:0;flex:1 1 220px;color:#111}
#kvPrint .kvp-bar h2 small{display:block;font-weight:400;color:#555;font-size:13px}
#kvPrint .kvp-parts{display:flex;flex-wrap:wrap;gap:4px 14px}
#kvPrint .kvp-parts label{display:flex;gap:6px;align-items:center;cursor:pointer;white-space:nowrap}
#kvPrint .kvp-parts input{width:18px;height:18px;margin:0;accent-color:#222}
#kvPrint .kvp-acts{display:flex;gap:8px;flex-wrap:wrap}
#kvPrint .kvp-acts button{font:600 15px system-ui,-apple-system,'Segoe UI',sans-serif;padding:8px 14px;border-radius:8px;border:1px solid #888;background:#fff;color:#111;cursor:pointer}
#kvPrint .kvp-acts button.pri{background:#1d1d1b;border-color:#1d1d1b;color:#fff}
#kvPrint .kvp-acts button:focus-visible,#kvPrint .kvp-parts input:focus-visible{outline:3px solid #2a6ad8;outline-offset:2px}
#kvPrint .kvp-msg{flex-basis:100%;margin:0;font-size:13px;color:#555}
#kvPrint .kvp-doc{max-width:8.5in;margin:18px auto 40px;font-size:15px;line-height:1.45}
#kvPrint .kvp-part{background:#fff;color:#000;padding:.55in .6in;margin:0 0 18px;box-shadow:0 1px 5px rgba(0,0,0,.25);overflow-wrap:break-word}
#kvPrint .kvp-part:not(.on){display:none}
#kvPrint .kvp-doc,#kvPrint .kvp-doc *{color:#000!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#kvPrint .kvp-doc *{background-color:transparent!important;box-shadow:none!important;text-shadow:none!important}
#kvPrint .kvp-doc img{filter:none!important;max-width:100%;height:auto}
#kvPrint .kvp-q *{border-color:#555!important}
#kvPrint .kvp-q .prob{font-size:1.08em!important;margin:0!important;line-height:1.55!important}
#kvPrint .kvp-q .mtext{line-height:1.5}
#kvPrint .kvp-q :is(.q,.sent,.setup,.ld,.psg){font-size:1.02em!important}
#kvPrint .kvp-q .q{margin:0 0 .2em!important}
#kvPrint .kvp-q .opts{font-size:.95em}
#kvPrint .kvp-h{border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:14px}
#kvPrint .kvp-h .kvp-t{display:flex;justify-content:space-between;gap:12px;align-items:baseline;flex-wrap:wrap}
#kvPrint .kvp-h .kvp-t b{font-size:1.25em}
#kvPrint .kvp-h .kvp-t span{font-size:.9em}
#kvPrint .kvp-h .kvp-who{display:flex;gap:24px;margin-top:12px;flex-wrap:wrap}
#kvPrint .kvp-h .kvp-who span{flex:1 1 200px;display:flex;gap:6px;white-space:nowrap}
#kvPrint .kvp-h .kvp-who i{font-style:normal;flex:1;border-bottom:1px solid #000;min-width:80px}
#kvPrint .kvp-h .kvp-rules{margin:10px 0 0;font-size:.88em}
#kvPrint .kvp-sec{margin:0 0 6px}
#kvPrint .kvp-sec>h3{font-size:1.05em;margin:14px 0 4px;border-bottom:1px solid #000;padding-bottom:2px;break-after:avoid}
#kvPrint .kvp-sec>.kvp-note{margin:0 0 10px;font-size:.9em}
#kvPrint .kvp-qs.c2{columns:2;column-gap:.4in;column-rule:1px solid #999}
#kvPrint .kvp-q{break-inside:avoid;margin:0 0 1em;display:flow-root}
#kvPrint .kvp-q.long{break-inside:auto}
#kvPrint .kvp-q :is(p,h3,h4){margin-top:0}
#kvPrint .kvp-q :is(button,.kvp-btn){font:inherit;color:inherit}
#kvPrint .kvp-q .opt,#kvPrint .kvp-q .ent{border:0!important;padding:0 .3em 0 0!important;margin:0!important;min-height:0!important;border-radius:0!important;display:flex;gap:.35em;align-items:baseline;text-align:left;cursor:auto;width:auto;max-width:100%}
#kvPrint .kvp-q .opts{gap:.15em 1.2em!important;margin:.35em 0 0 1.4em!important}
#kvPrint .kvp-q .kvp-blank{display:inline-block;min-width:9em;border-bottom:1px solid #000;height:1.1em;vertical-align:baseline;margin:0 .2em}
#kvPrint .kvp-q .kvp-write{border:1px solid #000;padding:.4em .6em;font-size:.9em;margin:.4em 0}
#kvPrint .kvp-q .bl{display:inline-block;min-width:5em;border-bottom:1px solid #000;height:1em;vertical-align:baseline}
#kvPrint .kvp-q a{text-decoration:none}
#kvPrint .kvp-q .ch{border:0!important;padding:0 .12em!important;margin:0!important;border-radius:0!important;display:inline;font:inherit;min-height:0!important}
#kvPrint .kvp-edit{line-height:2.5}
#kvPrint .kvp-ents{display:flex;flex-wrap:wrap;gap:.2em 1.6em;margin:.3em 0 0 1.4em;padding:0}
#kvPrint .kvp-ents li{margin-left:1.2em}
#kvPrint .kvp-mean{list-style:upper-alpha;columns:2;column-gap:.35in;margin:.3em 0 .8em;padding-left:1.8em}
#kvPrint .kvp-mean li{break-inside:avoid;margin-bottom:.2em}
#kvPrint .kvp-q .kvp-mw .kvp-blank{min-width:3em;margin:0 .4em 0 0}
#kvPrint .kvp-q:has(.kvp-mw){margin-bottom:.35em}
#kvPrint .kvp-words{columns:2;column-gap:.35in;padding-left:2.2em;font-size:.95em}
#kvPrint .kvp-words li{break-inside:avoid;margin-bottom:.35em}
#kvPrint .kvp-g{margin:.2em 0 .4em;font-size:1.02em}
#kvPrint img.kvp-pg{display:block;width:100%;height:auto;margin:0 0 .4em}
#kvPrint .kvp-q details>summary{list-style:none;font-weight:600}
#kvPrint .kvp-q details>summary::-webkit-details-marker{display:none}
#kvPrint .kvp-tail{break-before:page}
#kvPrint .kvp-tail.nb{break-before:auto;margin-top:1.2em}
#kvPrint .kvp-keep{break-inside:avoid}
#kvPrint .kvp-score{display:flex;gap:22px;flex-wrap:wrap;margin:6px 0 4px;font-size:.92em}
#kvPrint .kvp-score span{display:flex;gap:6px}
#kvPrint .kvp-score i{display:inline-block;width:5em;border-bottom:1px solid #000}
#kvPrint .kvp-grid{columns:4;column-gap:.25in;margin:4px 0 8px}
#kvPrint .kvp-grid.b{columns:3}
#kvPrint .kvp-grid.w{columns:2}
#kvPrint .kvp-a{display:flex;align-items:center;gap:.3em;break-inside:avoid;height:2.3em;font-size:.95em}
#kvPrint .kvp-a .kvp-n{min-width:2.4em;text-align:right;font-weight:600;padding-right:.15em}
#kvPrint .kvp-a .kvp-o{display:inline-flex;width:1.7em;height:1.7em;flex:none;border:1px solid #000;border-radius:50%;align-items:center;justify-content:center;font-size:.78em}
#kvPrint .kvp-a .kvp-ln{flex:1;border-bottom:1px solid #000;height:1.3em}
#kvPrint .kvp-a.lab{height:auto;min-height:2.05em;align-items:flex-end;padding-bottom:2px}
#kvPrint .kvp-a.lab .kvp-ln{flex:0 0 7.5em}
#kvPrint .kvp-a .kvp-lb{flex:1;font-size:.82em;line-height:1.25;padding-left:.3em}
#kvPrint .kvp-key{columns:2;column-gap:.35in;margin:4px 0 8px;padding:0;list-style:none}
#kvPrint .kvp-key.w{columns:1}
#kvPrint .kvp-key.k3{columns:3}
#kvPrint .kvp-key:not(.w) li .kvp-k{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#kvPrint .kvp-key li{break-inside:avoid;display:flex;gap:.45em;padding:1px 0;border-bottom:1px dotted #999;font-size:.92em;line-height:1.35}
#kvPrint .kvp-key li .kvp-n{min-width:2.4em;text-align:right;font-weight:700}
#kvPrint .kvp-key li .kvp-k{flex:1}
#kvPrint .kvp-key li .kvp-k small{display:block;font-size:.85em}
#kvPrint .kvp-key li .kvp-src{font-size:.8em;white-space:nowrap}
#kvPrint .kvp-x .kvp-q{break-inside:auto}
#kvPrint .kvp-foot{margin-top:14px;font-size:.8em;border-top:1px solid #999;padding-top:4px}
@media (max-width:640px){#kvPrint .kvp-part{padding:18px 14px}#kvPrint .kvp-doc{margin:8px 6px 30px;font-size:14px}#kvPrint .kvp-grid{columns:2}#kvPrint .kvp-key{columns:1}}
@media print{
  @page{size:letter;margin:.5in .55in}
  html,body{background:#fff!important;height:auto!important;overflow:visible!important}
  body>*:not(#kvPrint){display:none!important}
  #kvPrint{position:static;background:none;overflow:visible;inset:auto}
  #kvPrint .kvp-bar{display:none}
  #kvPrint .kvp-doc{margin:0;max-width:none;font-size:10.5pt}
  #kvPrint .kvp-part{box-shadow:none;padding:0;margin:0}
  #kvPrint .kvp-part.on~.kvp-part.on{break-before:page}
  #kvPrint .kvp-grid{columns:4}
  #kvPrint .kvp-grid.b{columns:3}
  #kvPrint .kvp-key{columns:2}
  #kvPrint .kvp-key.w{columns:1}
  #kvPrint .kvp-key.k3{columns:3}
}`;

  let A = null, D = null, root = null, lastFocus = null;
  const PARTS = [['test', 'Test'], ['sheet', 'Answer sheet'], ['key', 'Answer key']];

  function head(title, sub, who, rules) {
    return `<header class="kvp-h"><div class="kvp-t"><b>${title}</b><span>${sub}</span></div>` +
      (who ? `<div class="kvp-who">${(who === true ? ['Name', 'School'] : who).map(w => `<span>${esc(w)} <i></i></span>`).join('')}</div>` : '') +
      (rules ? `<p class="kvp-rules">${rules}</p>` : '') + '</header>';
  }

  // turn a page's on-screen question into paper: blanks for inputs, plain text for buttons, no ids, details opened
  function paper(node) {
    node.querySelectorAll('textarea').forEach(t => { const d = document.createElement('div'); d.className = 'kvp-write'; d.textContent = 'Write your answer on lined paper.'; t.replaceWith(d); });
    node.querySelectorAll('input').forEach(i => { if (i.type === 'checkbox' || i.type === 'radio') { i.remove(); return; } const s = document.createElement('span'); s.className = 'kvp-blank'; i.replaceWith(s); });
    node.querySelectorAll('select').forEach(s => s.remove());
    node.querySelectorAll('button').forEach(b => { const s = document.createElement('span'); s.className = (b.className ? b.className + ' ' : '') + 'kvp-btn'; s.innerHTML = b.innerHTML; b.replaceWith(s); });
    node.querySelectorAll('svg.ic, .say, .dtog, [data-noprint]').forEach(e => e.remove());
    if (A.drop) node.querySelectorAll(A.drop).forEach(e => e.remove());
    node.querySelectorAll('details').forEach(d => { d.open = true; });
    node.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    node.querySelectorAll('label[for]').forEach(e => e.removeAttribute('for'));
    node.querySelectorAll('[aria-pressed]').forEach(e => e.removeAttribute('aria-pressed'));
    node.querySelectorAll('.sel').forEach(e => e.classList.remove('sel'));
    node.querySelectorAll('img').forEach(i => { i.loading = 'eager'; i.decoding = 'sync'; });
  }

  function sheetRow(it) {
    const n = `<span class="kvp-n">${esc(it.num)}.</span>`, s = it.sheet || {t: 'blank'};
    if (s.t === 'mc') return `<div class="kvp-a">${n}${[...s.l].map(c => `<span class="kvp-o">${esc(c)}</span>`).join('')}</div>`;
    if (s.t === 'tf') return `<div class="kvp-a">${n}<span class="kvp-o">T</span><span class="kvp-o">F</span></div>`;
    return `<div class="kvp-a${it.label ? ' lab' : ''}">${n}<span class="kvp-ln"></span>${it.label ? `<span class="kvp-lb">${it.label}</span>` : ''}</div>`;
  }
  const gridKind = items => items.every(i => i.sheet && i.sheet.t !== 'blank') ? '' : items.some(i => i.sheet && i.sheet.w) ? ' w' : ' b';

  function build() {
    const d = D, mixed = d.mixed;
    const sub = esc(d.label.replace(/\b(Test [A-C](?: \([^)]*\))?) test$/, '$1'));   // "Grades 4–6, Test B test" reads "Grades 4–6, Test B"
    const title = esc(A.contest);
    let test = head(title, sub, d.who || true, A.rules);
    for (const sec of d.sections.filter(s => !s.noTest)) {
      test += `<section class="kvp-sec">${sec.title ? `<h3>${sec.title}</h3>` : ''}${sec.note ? `<p class="kvp-note">${sec.note}</p>` : ''}<div class="kvp-qs${sec.cols === 2 ? ' c2' : ''}">` +
        sec.items.map(it => `<div class="kvp-q${it.long ? ' long' : ''}" data-q="${esc(it.num)}">${it.html}</div>`).join('') + '</div></section>';
    }
    if (d.tail) test += `<section class="kvp-sec kvp-tail${d.tailBreak === false ? ' nb' : ''}">${d.tail}</section>`;
    test += `<p class="kvp-foot">Printed from UIL Practice, uil.knovay.com. ${d.foot || (mixed ? 'A mixed test: each question comes from a past UIL test, listed on the answer key.' : 'Questions from UIL’s past test, as printed by UIL.')}</p>`;

    const withSheet = d.sections.filter(s => !s.noSheet);
    let sheet = head(`${title}: answer sheet`, sub, d.who || true, d.noTest ? A.rules : null);   // no question pages: the rules go on the sheet
    sheet += `<div class="kvp-score">${(A.score || ['Right', 'Wrong', 'Score']).map(t => `<span>${esc(t)} <i></i></span>`).join('')}</div>`;
    if (d.sheetNote) sheet += `<p class="kvp-rules" style="font-size:.88em;margin:4px 0">${d.sheetNote}</p>`;
    for (const sec of withSheet) {
      const items = sec.sheetItems || sec.items;
      sheet += `<section class="kvp-sec">${withSheet.length > 1 || sec.sheetTitle ? `<h3>${sec.sheetTitle || sec.title}</h3>` : ''}<div class="kvp-grid${gridKind(items)}">${items.map(sheetRow).join('')}</div></section>`;
    }

    let key = head(`${title}: answer key`, sub, false, A.keyRules || null);
    for (const sec of d.sections.filter(s => !s.noKey)) {
      const items = sec.keyItems || sec.items, wide = items.some(i => i.wide);
      const short = !wide && items.every(i => String(i.key).replace(/<[^>]+>/g, '').length <= 16 && !/<small>/.test(i.key)) && !(mixed && items.some(i => i.src));
      key += `<section class="kvp-sec">${d.sections.length > 1 || sec.keyTitle ? `<h3>${sec.keyTitle || sec.title}</h3>` : ''}<ol class="kvp-key${wide ? ' w' : short ? ' k3' : ''}">${items.map(it => `<li><span class="kvp-n">${esc(it.num)}.</span><span class="kvp-k">${it.key}</span>${mixed && it.src ? `<span class="kvp-src">${esc(it.src)}</span>` : ''}</li>`).join('')}</ol></section>`;
    }
    if (d.keyTail) key += `<section class="kvp-sec kvp-kt">${d.keyTail}</section>`;

    const parts = [...(d.noTest ? [] : [['test', test]]), ...(d.noSheet ? [] : [['sheet', sheet]]), ...(d.extras || []).map(x => [x.id, head(`${title}: ${esc(x.title)}`, sub, false, x.note || null) + `<div class="kvp-x">${x.html}</div>`]), ...(d.noKey ? [] : [['key', key]])];   // noKey: Ready Writing has no answer key
    const doc = root.querySelector('.kvp-doc');
    doc.innerHTML = parts.map(([id, h]) => `<article class="kvp-part kvp-p-${id}" data-part="${id}">${h}</article>`).join('');
    doc.querySelectorAll('.kvp-p-test .kvp-q, .kvp-p-test .kvp-tail, .kvp-x, .kvp-kt').forEach(paper);
    // a setup, figure, passage or part heading shared by questions in a row prints once, before the first of them
    if (A.dedupe) {
      let prev = {};
      doc.querySelectorAll('.kvp-p-test .kvp-q').forEach(q => {
        const now = {};
        q.querySelectorAll(A.dedupe).forEach(e => { if (e.parentElement !== q) return;
          const c = e.cloneNode(true); c.querySelectorAll('[alt],[aria-label]').forEach(x => { x.removeAttribute('alt'); x.removeAttribute('aria-label'); });   // "Figure for problem 11" and "… 12" are one figure
          const k = e.className + '|' + c.outerHTML; if (prev[k]) e.remove(); now[k] = 1; });
        prev = now;
      });
    }
    // parts offered: the page's defaults, then whatever the visitor last chose this session
    const box = root.querySelector('.kvp-parts');
    const all = [...(d.noTest ? [] : [[PARTS[0][0], d.testName || PARTS[0][1]]]), ...(d.noSheet ? [] : [PARTS[1]]), ...(d.extras || []).map(x => [x.id, x.name]), ...(d.noKey ? [] : [PARTS[2]])];
    const want = Object.assign({test: true, sheet: d.sheet !== false, key: true}, ...(d.extras || []).map(x => ({[x.id]: x.on !== false})), A.chosen || {});
    box.innerHTML = all.map(([id, name]) => `<label><input type="checkbox" data-part="${id}"${want[id] ? ' checked' : ''}> ${esc(name)}</label>`).join('');
    box.onchange = sync; sync();
    root.querySelector('[data-a="mix"]').hidden = !mixed;
    root.querySelector('.kvp-bar h2').innerHTML = `${esc(A.printTitle || 'Print this test')}<small>${title} · ${sub}${d.count ? ` · ${d.count}` : ''}</small>`;
  }
  function sync() {
    const on = {};
    root.querySelectorAll('.kvp-parts input').forEach(i => { on[i.dataset.part] = i.checked; });
    A.chosen = on;
    root.querySelectorAll('.kvp-part').forEach(p => p.classList.toggle('on', !!on[p.dataset.part]));
    const any = Object.values(on).some(Boolean);
    root.querySelector('[data-a="print"]').disabled = !any;
    root.querySelector('.kvp-msg').textContent = any ? 'Each part starts on a new page. In the print dialog, choose your printer or “Save as PDF”.' : 'Choose at least one part to print.';
  }

  async function doPrint() {
    const btn = root.querySelector('[data-a="print"]'), msg = root.querySelector('.kvp-msg');
    const imgs = [...root.querySelectorAll('.kvp-part.on img')];
    if (imgs.some(i => !i.complete)) {
      btn.disabled = true; msg.textContent = 'Loading the figures…';
      await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r, {once: true}); i.addEventListener('error', r, {once: true}); setTimeout(r, 15000); })));
      btn.disabled = false; sync();
    }
    window.print();
  }

  function close() {
    if (!root) return;
    root.remove(); root = null; document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', onKey, true);
    if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll: true});
  }
  function onKey(e) { if (e.key === 'Escape' && root) { e.preventDefault(); close(); } }

  function open(adapter) {
    A = adapter || window.UIL_PRINT; if (!A) return;
    D = A.pick(); if (!D) return;
    A.chosen = null;   // a new test starts with the page's default parts; New mixed test keeps the boxes as they are
    if (!document.getElementById('kvPrintCss')) { const st = document.createElement('style'); st.id = 'kvPrintCss'; st.textContent = CSS; document.head.appendChild(st); }
    let ex = document.getElementById('kvPrintCss2'); if (!ex) { ex = document.createElement('style'); ex.id = 'kvPrintCss2'; document.head.appendChild(ex); }
    ex.textContent = A.css || '';
    lastFocus = document.activeElement;
    if (root) root.remove();
    root = document.createElement('div'); root.id = 'kvPrint'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Print this test');
    root.innerHTML = `<div class="kvp-bar"><h2>Print this test</h2><div class="kvp-parts" role="group" aria-label="Parts to print"></div>
      <div class="kvp-acts"><button type="button" class="pri" data-a="print">Print</button><button type="button" data-a="mix">New mixed test</button><button type="button" data-a="close">Close</button></div><p class="kvp-msg" aria-live="polite"></p></div><div class="kvp-doc"></div>`;
    document.body.appendChild(root); document.documentElement.style.overflow = 'hidden';
    root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'print') doPrint(); else if (b.dataset.a === 'close') close(); else if (b.dataset.a === 'mix') { D = A.pick(); build(); root.scrollTop = 0; } });
    document.addEventListener('keydown', onKey, true);
    build();
    root.querySelector('[data-a="print"]').focus({preventScroll: true});
  }

  window.UILPrint = {open, close, isOpen: () => !!root};
})();
