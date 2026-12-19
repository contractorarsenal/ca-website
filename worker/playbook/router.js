/* Routes for The AI Agent Playbook. worker/index.js sends /learn/ai and /learn/ai/* here.

   GET  /learn/ai                              password page (signed-in students go to the portal)
   POST /learn/ai                              check password, start a session
   POST /learn/ai/logout                       end the session
   GET  /learn/ai/playbook                     course overview       (session required)
   GET  /learn/ai/playbook/<module>/<lesson>   lesson                (session required)
   GET  /learn/ai/playbook/<module>/lab        hands-on lab          (session required)
   GET  /learn/ai/playbook/resources           templates and tools   (session required)
   GET  /learn/ai/playbook/downloads/<file>    template download     (session required)
   Without a session every /learn/ai/playbook* path redirects to /learn/ai. */

import { hasValidSession, passwordMatches, createSessionCookie, clearSessionCookie, allowAttempt, isConfigured } from './auth.js';
import { MODULES } from './curriculum.js';
import { findDownload } from './downloads.js';
import { loginPage, messagePage, dashboardPage, lessonPage, labPage, resourcesPage, notFoundPage } from './render.js';

const BASE = '/learn/ai';
const PORTAL = '/learn/ai/playbook';

const SECURITY = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "frame-ancestors 'none'; form-action 'self'; base-uri 'self'",
};

function html(body, status = 200, extra = {}) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY, Vary: 'Cookie', ...extra } });
}

function redirect(location, status = 302, extra = {}) {
  return new Response(null, { status, headers: { Location: location, ...SECURITY, ...extra } });
}

/* Only allow returning to a portal path after login. */
function safeNext(value) {
  const v = String(value || '');
  return /^\/learn\/ai\/playbook(\/[A-Za-z0-9._-]+)*\/?$/.test(v) ? v : '';
}

function sameOrigin(request, url) {
  const origin = request.headers.get('Origin');
  if (origin) return origin === url.origin;
  const referer = request.headers.get('Referer');
  if (referer) { try { return new URL(referer).origin === url.origin; } catch (_) { return false; } }
  return true; /* some privacy settings strip both; the SameSite cookie still protects the session */
}

async function login(request, env, url) {
  if (!sameOrigin(request, url)) return html(messagePage('Request blocked', 'Please open the password page and try again.', 'Error'), 403);
  if (!isConfigured(env)) return html(loginPage({ notConfigured: true }), 503);
  let password = '', next = '';
  try {
    const form = await request.formData();
    password = String(form.get('password') || '');
    next = safeNext(form.get('next'));
  } catch (_) { /* empty or invalid body */ }
  if (!(await allowAttempt(request, env))) {
    return html(loginPage({ error: 'Too many attempts. Please wait a minute and try again.', next }), 429, { 'Retry-After': '60' });
  }
  if (!(await passwordMatches(env, password))) {
    return html(loginPage({ error: "That password didn't work. Check it and try again.", next }), 401);
  }
  return redirect(next || PORTAL, 303, { 'Set-Cookie': await createSessionCookie(env) });
}

function download(file) {
  const d = findDownload(file);
  if (!d) return null;
  return new Response(d.body, {
    status: 200,
    headers: { 'Content-Type': `${d.type}; charset=utf-8`, 'Content-Disposition': `attachment; filename="${d.file}"`, ...SECURITY, Vary: 'Cookie' },
  });
}

function portalRoute(rest) {
  if (rest === '' || rest === '/') return dashboardPage();
  const parts = rest.replace(/^\/|\/$/g, '').split('/');
  if (parts.length === 1 && parts[0] === 'resources') return resourcesPage();
  if (parts.length === 2 && parts[0] === 'downloads') return { download: parts[1] };
  if (parts.length === 2) {
    const m = MODULES.find((x) => x.slug === parts[0]);
    if (m) {
      if (parts[1] === 'lab') return labPage(m);
      const l = m.lessons.find((x) => x.slug === parts[1]);
      if (l) return lessonPage(m, l);
    }
  }
  return null;
}

export async function handlePlaybook(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method === 'HEAD' ? 'GET' : request.method;

  if (path === BASE + '/') return redirect(BASE + url.search, 301);

  if (path === BASE) {
    if (method === 'POST') return login(request, env, url);
    if (method !== 'GET') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, POST', ...SECURITY } });
    if (await hasValidSession(request, env)) return redirect(PORTAL);
    return html(loginPage({ next: safeNext(url.searchParams.get('next')), notConfigured: !isConfigured(env) }), isConfigured(env) ? 200 : 503);
  }

  if (path === BASE + '/logout') {
    if (method !== 'POST') return redirect(BASE);
    if (!sameOrigin(request, url)) return html(messagePage('Request blocked', 'Please use the Log out button.', 'Error'), 403);
    return redirect(BASE, 303, { 'Set-Cookie': clearSessionCookie() });
  }

  if (path === PORTAL || path.startsWith(PORTAL + '/')) {
    if (!(await hasValidSession(request, env))) {
      const next = safeNext(path);
      return redirect(next && next !== PORTAL ? `${BASE}?next=${encodeURIComponent(next)}` : BASE);
    }
    if (method !== 'GET') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET', ...SECURITY } });
    const out = portalRoute(path.slice(PORTAL.length));
    if (out && out.download) {
      const res = download(out.download);
      return res || html(notFoundPage(), 404);
    }
    return out ? html(out) : html(notFoundPage(), 404);
  }

  /* Any other /learn/ai/* path: don't reveal what exists to signed-out visitors. */
  if (!(await hasValidSession(request, env))) return redirect(BASE);
  return html(notFoundPage(), 404);
}
