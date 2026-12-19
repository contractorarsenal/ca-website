/* Browser script for the Playbook portal. Inlined into authenticated pages only.
   Progress is stored in this browser's localStorage (the course uses one shared password,
   so there is no per-student account to store it on the server).
   Kept as a plain string (not a bundled function) so the bundler cannot rename or wrap
   anything inside it. Tests run it in a Node sandbox with a stub window. */

export const PORTAL_JS = String.raw`(function portalClient(win) {
  var doc = win.document;
  var KEY = 'dcj-playbook-v1';
  var ORDER = win.PB_ORDER || [];

  function load() {
    try {
      var s = JSON.parse(win.localStorage.getItem(KEY) || '{}');
      return { done: s.done || {}, checks: s.checks || {}, last: s.last || '' };
    } catch (e) { return { done: {}, checks: {}, last: '' }; }
  }
  function save(s) { try { win.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function stats(s) {
    var mods = {}, done = 0;
    ORDER.forEach(function (o) {
      var m = mods[o.m] || (mods[o.m] = { done: 0, total: 0 });
      m.total++;
      if (s.done[o.id]) { m.done++; done++; }
    });
    return { done: done, total: ORDER.length, pct: ORDER.length ? Math.round((done / ORDER.length) * 100) : 0, mods: mods };
  }

  /* Resume where the student left off: the last page they opened if it isn't finished,
     otherwise the first unfinished step in course order. */
  function nextStep(s) {
    var i, last = null;
    for (i = 0; i < ORDER.length; i++) if (ORDER[i].id === s.last) last = ORDER[i];
    if (last && !s.done[last.id]) return last;
    for (i = 0; i < ORDER.length; i++) if (!s.done[ORDER[i].id]) return ORDER[i];
    return null;
  }

  function firstOfModule(s, mid) {
    var first = null;
    for (var i = 0; i < ORDER.length; i++) {
      if (ORDER[i].m !== mid) continue;
      if (!first) first = ORDER[i];
      if (!s.done[ORDER[i].id]) return ORDER[i];
    }
    return first;
  }

  function all(sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }

  function paint() {
    var s = load(), st = stats(s);
    all('[data-total-bar]').forEach(function (el) { el.style.width = st.pct + '%'; });
    all('[data-total-text]').forEach(function (el) { el.textContent = st.done + ' of ' + st.total + ' steps complete (' + st.pct + '%)'; });
    all('[data-mod-count]').forEach(function (el) {
      var m = st.mods[el.getAttribute('data-mod-count')];
      if (m) el.textContent = m.done + '/' + m.total;
    });
    all('[data-mod-bar]').forEach(function (el) {
      var m = st.mods[el.getAttribute('data-mod-bar')];
      if (m) el.style.width = Math.round((m.done / m.total) * 100) + '%';
    });
    all('[data-mod-link]').forEach(function (el) {
      var mid = el.getAttribute('data-mod-link'), m = st.mods[mid], step = firstOfModule(s, mid);
      if (!m || !step) return;
      el.setAttribute('href', step.href);
      el.firstChild.nodeValue = m.done === 0 ? 'Start module ' : m.done === m.total ? 'Review module ' : 'Continue module ';
    });
    all('[data-nav-id]').forEach(function (el) {
      if (s.done[el.getAttribute('data-nav-id')]) el.classList.add('is-done'); else el.classList.remove('is-done');
    });
    all('[data-complete]').forEach(function (el) {
      var on = !!s.done[el.getAttribute('data-complete')];
      el.setAttribute('aria-pressed', String(on));
      var t = el.querySelector('.pb-done-t');
      if (t) t.textContent = on ? 'Completed' : 'Mark as complete';
    });
    var c = doc.getElementById('pb-continue');
    if (c) {
      var step = nextStep(s), note = doc.getElementById('pb-continue-note');
      if (step) {
        c.setAttribute('href', step.href);
        if (note) note.textContent = (st.done ? 'Up next: ' : 'Start with: ') + step.title;
      } else {
        c.setAttribute('href', '/learn/ai/playbook/resources');
        c.firstChild.nodeValue = 'Open templates ';
        if (note) note.textContent = 'You finished every lesson and lab. Nice work.';
      }
    }
  }

  function setup() {
    doc.documentElement.classList.add('pbjs');
    var s = load();
    var pageId = doc.body.getAttribute('data-page-id');
    if (pageId) { s.last = pageId; save(s); }

    /* completion toggles */
    all('[data-complete]').forEach(function (el) {
      el.addEventListener('click', function () {
        var st = load(), id = el.getAttribute('data-complete');
        if (st.done[id]) delete st.done[id]; else st.done[id] = Date.now();
        save(st); paint();
      });
    });

    /* lab checklists */
    all('[data-check]').forEach(function (el) {
      var id = el.getAttribute('data-check');
      el.checked = !!load().checks[id];
      el.addEventListener('change', function () {
        var st = load();
        if (el.checked) st.checks[id] = 1; else delete st.checks[id];
        save(st);
      });
    });

    /* copy buttons */
    all('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pre = doc.getElementById(btn.getAttribute('data-copy'));
        if (!pre) return;
        var text = pre.textContent;
        var done = function () {
          btn.textContent = 'Copied'; btn.classList.add('is-copied');
          win.setTimeout(function () { btn.textContent = 'Copy prompt'; btn.classList.remove('is-copied'); }, 1800);
        };
        if (win.navigator.clipboard && win.navigator.clipboard.writeText) {
          win.navigator.clipboard.writeText(text).then(done, function () { selectText(pre); });
        } else { selectText(pre); }
      });
    });
    function selectText(el) {
      var r = doc.createRange(); r.selectNodeContents(el);
      var sel = win.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }

    /* workflow diagrams (simulated) */
    all('[data-flow]').forEach(function (flow) {
      var nodes = Array.prototype.slice.call(flow.querySelectorAll('[data-flow-node]'));
      var panel = flow.querySelector('[data-flow-panel]');
      var timer = null;
      function show(i, running) {
        nodes.forEach(function (n, j) {
          n.setAttribute('aria-pressed', String(j === i));
          n.classList.toggle('is-run', !!running && j === i);
          n.classList.toggle('is-past', !!running && j < i);
        });
        var d = flow.querySelector('[data-detail="' + i + '"]');
        var k = nodes[i].querySelector('.pb-node-k').textContent;
        var l = nodes[i].querySelector('.pb-node-l').textContent;
        panel.innerHTML = '<p class="pb-panel-k"></p><h4></h4>' + d.innerHTML;
        panel.querySelector('.pb-panel-k').textContent = (running ? 'Simulation: ' : '') + k;
        panel.querySelector('h4').textContent = l;
      }
      function stop() { if (timer) { win.clearInterval(timer); timer = null; } }
      nodes.forEach(function (n, i) { n.addEventListener('click', function () { stop(); show(i, false); }); });
      var run = flow.querySelector('[data-flow-run]');
      var reset = flow.querySelector('[data-flow-reset]');
      var reduce = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (run) run.addEventListener('click', function () {
        stop(); var i = 0; show(0, true);
        timer = win.setInterval(function () {
          i++;
          if (i >= nodes.length) { stop(); nodes.forEach(function (n) { n.classList.remove('is-run'); }); return; }
          show(i, true);
        }, reduce ? 2600 : 1500);
      });
      if (reset) reset.addEventListener('click', function () { stop(); nodes.forEach(function (n) { n.classList.remove('is-run', 'is-past'); }); show(0, false); });
      if (nodes.length) show(0, false);
    });

    /* mobile menu */
    var menu = doc.querySelector('.pb-menu'), side = doc.getElementById('pb-side'), scrim = doc.querySelector('[data-close-menu]');
    function setMenu(open) {
      if (!menu || !side) return;
      side.classList.toggle('is-open', open);
      if (scrim) { scrim.hidden = !open; scrim.classList.toggle('is-open', open); }
      menu.setAttribute('aria-expanded', String(open));
    }
    if (menu) menu.addEventListener('click', function () { setMenu(menu.getAttribute('aria-expanded') !== 'true'); });
    if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

    paint();
  }

  win.PB = { load: load, save: save, stats: stats, nextStep: nextStep, firstOfModule: firstOfModule, paint: paint, KEY: KEY };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', setup); else setup();
})(window);`;
