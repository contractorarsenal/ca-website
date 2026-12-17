/* Contractor Arsenal Worker.
   The site itself is static files served by Workers Static Assets (wrangler.jsonc
   "assets"). run_worker_first limits this script to /api/* and the protected
   AI Agent Playbook (/learn/ai, /learn/ai/*), so every other page, image and
   stylesheet is still served straight from assets without invoking it. */
import { handleSubscribe } from './newsletter.js';
import { handlePlaybook } from './playbook/router.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/newsletter/subscribe') return handleSubscribe(request, env);
    if (pathname === '/learn/ai' || pathname.startsWith('/learn/ai/')) return handlePlaybook(request, env);
    return env.ASSETS.fetch(request);
  },
};
