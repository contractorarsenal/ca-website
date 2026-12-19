/* HTML for The AI Agent Playbook. Rendered by the Worker only: the portal CSS and JS are
   inlined so they are only ever delivered with an authenticated response. */
import { COURSE, MODULES, readingOrder } from './curriculum.js';
import { DOWNLOADS } from './downloads.js';
import { TOOL_GROUPS, AFFILIATE_DISCLOSURE } from './tools.js';
import { PORTAL_CSS, LOGIN_CSS } from './styles.js';
import { PORTAL_JS } from './client.js';

/* Identical to the GTM blocks on every other page of the site. */
const GTM_HEAD = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5PKHXQ2R');</script>
<!-- End Google Tag Manager -->`;
const GTM_BODY = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5PKHXQ2R"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const ARROW = '<svg class="arrow" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
const pad = (n) => String(n).padStart(2, '0');

function head(title, css) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${GTM_HEAD}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/favicon.png">
<link rel="preload" href="/assets/fonts/inter-var-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/barlow-condensed-700-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<meta name="theme-color" content="#0B0B0B">
<style>${css}</style>
</head>`;
}

/* ───────────── Password page (/learn/ai) ───────────── */
export function loginPage({ error = '', next = '', notConfigured = false } = {}) {
  const msg = notConfigured
    ? '<p class="pa-error" role="alert">Student access is being set up. Please try again soon.</p>'
    : error ? `<p class="pa-error" role="alert" id="pa-error">${esc(error)}</p>` : '';
  return `${head('Student Access | The AI Agent Playbook by DOTCOMJAY', LOGIN_CSS)}
<body class="pa">
${GTM_BODY}
<main class="pa-wrap">
  <div class="pa-card">
    <img class="pa-logo" src="/assets/mark-light.png" width="306" height="125" alt="Contractor Arsenal">
    <p class="pa-eyebrow">Student access</p>
    <h1 class="pa-title">The AI Agent Playbook</h1>
    <p class="pa-by">by DOTCOMJAY</p>
    <p class="pa-text">Enter the access password you received after your purchase.</p>
    ${msg}
    <form class="pa-form" method="post" action="/learn/ai" autocomplete="on">
      <input type="hidden" name="next" value="${esc(next)}">
      <input type="text" name="username" value="playbook" autocomplete="username" hidden aria-hidden="true" tabindex="-1">
      <label for="pa-password">Access password</label>
      <div class="pa-field">
        <input id="pa-password" name="password" type="password" autocomplete="current-password" required maxlength="200" autofocus${error ? ' aria-invalid="true" aria-describedby="pa-error"' : ''}>
        <button type="button" class="pa-show" aria-controls="pa-password" aria-pressed="false">Show</button>
      </div>
      <button type="submit" class="btn btn-primary pa-btn"${notConfigured ? ' disabled' : ''}>Open the Playbook ${ARROW}</button>
    </form>
    <p class="pa-help">Can't find your password? Check the Whop page for your purchase.</p>
  </div>
  <p class="pa-foot"><a href="/learn/course">Back to the course</a> <span aria-hidden="true">&middot;</span> <a href="/privacy">Privacy</a></p>
</main>
<script>(function(){var b=document.querySelector('.pa-show'),i=document.getElementById('pa-password');if(!b||!i)return;b.addEventListener('click',function(){var s=i.type==='password';i.type=s?'text':'password';b.textContent=s?'Hide':'Show';b.setAttribute('aria-pressed',String(s));i.focus();});})();</script>
</body>
</html>`;
}

export function messagePage(title, text, status) {
  return `${head(`${title} | The AI Agent Playbook`, LOGIN_CSS)}
<body class="pa">
${GTM_BODY}
<main class="pa-wrap"><div class="pa-card">
  <img class="pa-logo" src="/assets/mark-light.png" width="306" height="125" alt="Contractor Arsenal">
  <p class="pa-eyebrow">${esc(status)}</p>
  <h1 class="pa-title">${esc(title)}</h1>
  <p class="pa-text">${esc(text)}</p>
  <a class="btn btn-primary pa-btn" href="/learn/ai">Back to student access ${ARROW}</a>
</div></main>
</body>
</html>`;
}

/* ───────────── Portal shell ───────────── */
function sidebar(currentId) {
  const mods = MODULES.map((m) => {
    const items = m.lessons.map((l) => {
      const id = `${m.id}:${l.slug}`;
      return `<li><a href="/learn/ai/playbook/${m.slug}/${l.slug}" data-nav-id="${id}"${id === currentId ? ' aria-current="page"' : ''}><span class="pb-tick" aria-hidden="true"></span>${esc(l.title)}</a></li>`;
    }).join('');
    const labId = `${m.id}:lab`;
    const open = currentId && currentId.startsWith(m.id + ':');
    return `<details class="pb-side-mod"${open ? ' open' : ''}>
      <summary><span class="pb-side-n">${pad(m.n)}</span><span class="pb-side-t">${esc(m.title)}</span><span class="pb-side-c" data-mod-count="${m.id}"></span></summary>
      <ul>${items}<li><a href="/learn/ai/playbook/${m.slug}/lab" data-nav-id="${labId}" class="pb-side-lab"${labId === currentId ? ' aria-current="page"' : ''}><span class="pb-tick" aria-hidden="true"></span>Hands-on lab</a></li></ul>
    </details>`;
  }).join('');
  return `<nav class="pb-side" id="pb-side" aria-label="Course">
    <a class="pb-side-home" href="/learn/ai/playbook"${currentId === 'overview' ? ' aria-current="page"' : ''}>Course overview</a>
    <div class="pb-side-prog"><div class="pb-bar"><span data-total-bar></span></div><p data-total-text>Your progress is saved on this device.</p></div>
    ${mods}
    <a class="pb-side-home" href="/learn/ai/playbook/resources"${currentId === 'resources' ? ' aria-current="page"' : ''}>Templates and tools</a>
  </nav>`;
}

function portal({ title, currentId, pageId = '', content }) {
  const order = readingOrder().map((o) => ({ id: o.id, href: o.href, title: o.title, m: o.module.id }));
  return `${head(`${title} | The AI Agent Playbook by DOTCOMJAY`, PORTAL_CSS)}
<body class="pb"${pageId ? ` data-page-id="${esc(pageId)}"` : ''}>
${GTM_BODY}
<a class="skip-link" href="#pb-main">Skip to content</a>
<header class="pb-top">
  <button type="button" class="pb-menu" aria-controls="pb-side" aria-expanded="false"><span class="pb-menu-i" aria-hidden="true"></span><span class="pb-menu-t">Menu</span></button>
  <a class="pb-brand" href="/learn/ai/playbook"><img src="/assets/mark-light.png" width="306" height="125" alt="Contractor Arsenal"><span><b>AI Agent Playbook</b><small>by DOTCOMJAY</small></span></a>
  <form method="post" action="/learn/ai/logout" class="pb-logout"><button type="submit">Log out</button></form>
</header>
<div class="pb-shell">
  ${sidebar(currentId)}
  <div class="pb-scrim" data-close-menu hidden></div>
  <main class="pb-main" id="pb-main">${content}</main>
</div>
<script>window.PB_ORDER=${JSON.stringify(order).replace(/</g, '\\u003c')};</script>
<script>${PORTAL_JS}</script>
</body>
</html>`;
}

/* ───────────── Dashboard ───────────── */
export function dashboardPage() {
  const order = readingOrder();
  const cards = MODULES.map((m) => `
    <li class="pb-mod">
      <div class="pb-mod-top"><span class="pb-mod-n">Module ${pad(m.n)}</span><span class="pb-mod-c" data-mod-count="${m.id}"></span></div>
      <h3>${esc(m.title)}</h3>
      <p>${esc(m.summary)}</p>
      <div class="pb-bar"><span data-mod-bar="${m.id}"></span></div>
      <p class="pb-mod-meta">${m.lessons.length} lessons + hands-on lab</p>
      <a class="pb-mod-link" href="/learn/ai/playbook/${m.slug}/${m.lessons[0].slug}" data-mod-link="${m.id}">Start module ${ARROW}</a>
    </li>`).join('');
  const content = `
  <section class="pb-hero">
    <p class="pb-eyebrow">${esc(COURSE.title)} <span>by ${esc(COURSE.by)}</span></p>
    <h1 class="pb-h1">${esc(COURSE.headline)} <em>${esc(COURSE.headlineAccent)}</em></h1>
    <p class="pb-lede">${esc(COURSE.description)}</p>
    <div class="pb-hero-act">
      <a class="btn btn-primary pb-btn" id="pb-continue" href="${order[0].href}">Continue learning ${ARROW}</a>
      <a class="pb-ghost" href="#curriculum">See the curriculum</a>
    </div>
    <p class="pb-continue-note" id="pb-continue-note">Start with Module 1: ${esc(order[0].title)}</p>
    <div class="pb-overall"><div class="pb-bar pb-bar--lg"><span data-total-bar></span></div><p data-total-text>0 of ${order.length} steps complete</p></div>
  </section>

  <section class="pb-sec">
    <h2 class="pb-h2">How the course works</h2>
    <ol class="pb-how">
      <li><b>Learn the idea.</b><span>Short lessons in plain language. No coding background needed.</span></li>
      <li><b>Build it in the lab.</b><span>Every module ends with a hands-on lab: a workflow diagram, step-by-step instructions, example inputs and outputs, and prompts you can copy.</span></li>
      <li><b>Verify the result.</b><span>Each lab has an assignment and a checklist so you know your build actually works.</span></li>
    </ol>
  </section>

  <section class="pb-sec" id="curriculum">
    <h2 class="pb-h2">Zero to Hero curriculum</h2>
    <ol class="pb-mods">${cards}</ol>
  </section>

  <section class="pb-sec pb-res-teaser">
    <div>
      <h2 class="pb-h2">Templates and tools</h2>
      <p>${DOWNLOADS.length} downloadable templates, from agent instructions to a client pricing worksheet, plus the tools used in the lessons.</p>
    </div>
    <a class="btn btn-primary pb-btn" href="/learn/ai/playbook/resources">Open templates ${ARROW}</a>
  </section>
  <p class="pb-fine">Workflow diagrams in the labs are simulations that use example data. They are not connected to live AI or apps. Downloadable n8n workflow templates and video walkthroughs will be added as the course grows.</p>`;
  return portal({ title: 'Course overview', currentId: 'overview', content });
}

/* ───────────── Lesson and lab pages ───────────── */
function pager(id) {
  const order = readingOrder();
  const i = order.findIndex((o) => o.id === id);
  const prev = order[i - 1], next = order[i + 1];
  return `<nav class="pb-pager" aria-label="Lesson navigation">
    ${prev ? `<a class="pb-prev" href="${prev.href}"><small>Previous</small>${esc(prev.title)}</a>` : '<a class="pb-prev" href="/learn/ai/playbook"><small>Back to</small>Course overview</a>'}
    ${next ? `<a class="pb-next" href="${next.href}"><small>Next</small>${esc(next.title)}</a>` : '<a class="pb-next" href="/learn/ai/playbook/resources"><small>Next</small>Templates and tools</a>'}
  </nav>`;
}

function completeButton(id) {
  return `<div class="pb-done-row"><button type="button" class="pb-done" data-complete="${id}" aria-pressed="false"><span class="pb-done-box" aria-hidden="true"></span><span class="pb-done-t">Mark as complete</span></button></div>`;
}

export function lessonPage(m, l) {
  const id = `${m.id}:${l.slug}`;
  const idx = m.lessons.indexOf(l) + 1;
  const content = `
  <article class="pb-article">
    <p class="pb-crumb"><a href="/learn/ai/playbook#curriculum">Module ${pad(m.n)}</a> <span aria-hidden="true">/</span> ${esc(m.title)}</p>
    <h1 class="pb-h1 pb-h1--page">${esc(l.title)}</h1>
    <p class="pb-meta">Lesson ${idx} of ${m.lessons.length} <span aria-hidden="true">&middot;</span> About ${l.minutes} min</p>
    <div class="pb-prose">${l.body}</div>
    ${completeButton(id)}
    ${pager(id)}
  </article>`;
  return portal({ title: l.title, currentId: id, pageId: id, content });
}

const KIND = { trigger: 'Trigger', ai: 'AI step', tool: 'Tool', logic: 'Logic', human: 'Human approval', output: 'Output' };

function flow(wf, mid) {
  const nodes = wf.nodes.map((n, i) => `
      <li class="pb-flow-li">
        <button type="button" class="pb-node pb-node--${n.kind}" data-flow-node="${i}" aria-pressed="${i === 0}">
          <span class="pb-node-k">${pad(i + 1)} &middot; ${KIND[n.kind] || n.kind}</span>
          <span class="pb-node-l">${esc(n.label)}</span>
        </button>
        <div class="pb-node-d" data-detail="${i}"><p>${esc(n.detail)}</p><div class="pb-sample"><span>Example data</span><pre>${esc(n.sample)}</pre></div></div>
      </li>`).join('');
  return `<div class="pb-flow" data-flow id="flow-${mid}">
    <div class="pb-flow-head">
      <h3>${esc(wf.title)}</h3>
      <span class="pb-sim-badge">Simulated workflow</span>
    </div>
    <p class="pb-flow-note">Example data only. No AI model or app is connected. Click a step, or run the simulation to watch data move through it.</p>
    <ol class="pb-flow-nodes">${nodes}</ol>
    <div class="pb-flow-panel" aria-live="polite" data-flow-panel></div>
    <div class="pb-flow-ctrl">
      <button type="button" class="btn btn-primary pb-btn pb-btn--sm" data-flow-run>Run simulation</button>
      <button type="button" class="pb-ghost" data-flow-reset>Reset</button>
    </div>
  </div>`;
}

export function labPage(m) {
  const lab = m.lab;
  const id = `${m.id}:lab`;
  const examples = lab.examples.map((e) => `
      <div class="pb-io">
        <div class="pb-io-in"><span>Input</span><p class="pb-io-label">${esc(e.label)}</p><pre>${esc(e.input)}</pre></div>
        <div class="pb-io-out"><span>Output</span><pre>${esc(e.output)}</pre></div>
      </div>`).join('');
  const prompts = lab.prompts.map((p, i) => `
      <div class="pb-prompt">
        <div class="pb-prompt-head"><h4>${esc(p.title)}</h4><button type="button" class="pb-copy" data-copy="prompt-${m.id}-${i}">Copy prompt</button></div>
        <pre id="prompt-${m.id}-${i}">${esc(p.text)}</pre>
      </div>`).join('');
  const checks = lab.checklist.map((c, i) => `
      <li><label><input type="checkbox" data-check="${m.id}:check:${i}"><span>${esc(c)}</span></label></li>`).join('');
  const dls = DOWNLOADS.filter((d) => lab.downloads.includes(d.file)).map((d) => `
      <li><a href="/learn/ai/playbook/downloads/${d.file}" download><b>${esc(d.title)}</b><span>${esc(d.blurb)}</span><em>${esc(d.file)}</em></a></li>`).join('');
  const content = `
  <article class="pb-article pb-article--wide">
    <p class="pb-crumb"><a href="/learn/ai/playbook#curriculum">Module ${pad(m.n)}</a> <span aria-hidden="true">/</span> ${esc(m.title)}</p>
    <h1 class="pb-h1 pb-h1--page">${esc(lab.title)}</h1>
    <p class="pb-lede pb-lede--page">${esc(lab.intro)}</p>
    <nav class="pb-toc" aria-label="On this page"><a href="#workflow">Workflow</a><a href="#steps">Steps</a><a href="#examples">Examples</a><a href="#prompts">Prompts</a><a href="#assignment">Assignment</a><a href="#verify">Verify</a></nav>

    <section class="pb-lab-sec" id="workflow"><h2 class="pb-h2">1. See the workflow</h2>${flow(lab.workflow, m.id)}</section>
    <section class="pb-lab-sec" id="steps"><h2 class="pb-h2">2. Build it step by step</h2><ol class="pb-steps">${lab.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>
    <section class="pb-lab-sec" id="examples"><h2 class="pb-h2">3. Example inputs and outputs</h2><p class="pb-sub">Use these to check your own results. They are written examples, not live AI output.</p>${examples}</section>
    <section class="pb-lab-sec" id="prompts"><h2 class="pb-h2">4. Prompts to copy</h2>${prompts}</section>
    <section class="pb-lab-sec" id="assignment"><h2 class="pb-h2">5. Your assignment</h2><div class="pb-assign"><h3>${esc(lab.assignment.title)}</h3><p>${esc(lab.assignment.body)}</p></div></section>
    <section class="pb-lab-sec" id="verify"><h2 class="pb-h2">6. Verify your result</h2><p class="pb-sub">Check each item when it's true for your build. Your checks are saved on this device.</p><ul class="pb-checks">${checks}</ul></section>
    ${dls ? `<section class="pb-lab-sec"><h2 class="pb-h2">Templates for this lab</h2><ul class="pb-dl">${dls}</ul></section>` : ''}
    ${completeButton(id)}
    ${pager(id)}
  </article>`;
  return portal({ title: lab.title, currentId: id, pageId: id, content });
}

/* ───────────── Resources ───────────── */
export function resourcesPage() {
  const byModule = MODULES.map((m) => {
    const items = DOWNLOADS.filter((d) => d.module === m.id).map((d) => `
      <li><a href="/learn/ai/playbook/downloads/${d.file}" download><b>${esc(d.title)}</b><span>${esc(d.blurb)}</span><em>${esc(d.file)}</em></a></li>`).join('');
    return items ? `<h3 class="pb-h3">Module ${pad(m.n)}: ${esc(m.title)}</h3><ul class="pb-dl">${items}</ul>` : '';
  }).join('');
  const tools = TOOL_GROUPS.map((g) => `
    <h3 class="pb-h3">${esc(g.title)}</h3>
    <ul class="pb-tools">${g.tools.map((t) => {
      const href = t.affiliateUrl || t.site;
      const link = t.placeholder || !href
        ? '<span class="pb-tool-soon">Provider to be added</span>'
        : `<a href="${esc(href)}" target="_blank" rel="${t.affiliateUrl ? 'sponsored noopener' : 'noopener'}">Visit ${esc(t.name)}</a>${t.affiliateUrl ? ' <span class="pb-aff">Affiliate link</span>' : ''}`;
      return `<li><b>${esc(t.name)}</b><span>${esc(t.use)}</span><p>${link}</p></li>`;
    }).join('')}</ul>`).join('');
  const content = `
  <article class="pb-article pb-article--wide">
    <h1 class="pb-h1 pb-h1--page">Templates and tools</h1>
    <p class="pb-lede pb-lede--page">Download the templates used in the labs, and see the tools the lessons are built around.</p>
    <section class="pb-lab-sec"><h2 class="pb-h2">Downloadable templates</h2>${byModule}
      <p class="pb-fine">Coming soon: ready-to-import n8n workflow templates and video walkthroughs.</p></section>
    <section class="pb-lab-sec" id="tools"><h2 class="pb-h2">Recommended tools</h2>
      <p class="pb-disclose"><b>Disclosure:</b> ${esc(AFFILIATE_DISCLOSURE)}</p>
      ${tools}</section>
  </article>`;
  return portal({ title: 'Templates and tools', currentId: 'resources', content });
}

export function notFoundPage() {
  const content = `<article class="pb-article"><h1 class="pb-h1 pb-h1--page">Page not found</h1><p class="pb-lede pb-lede--page">That page isn't part of the Playbook.</p><p><a class="btn btn-primary pb-btn" href="/learn/ai/playbook">Go to the course overview ${ARROW}</a></p></article>`;
  return portal({ title: 'Page not found', currentId: '', content });
}
