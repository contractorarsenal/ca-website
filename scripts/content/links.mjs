#!/usr/bin/env node
// Suggest internal links and related articles for a record. Read-only: apply changes with update.mjs.
//   node scripts/content/links.mjs --type article --slug my-article
import { args, fail, allRecords } from './lib/util.mjs';
import { plainText } from './lib/markdown.mjs';
import { loadRecord } from './lib/records.mjs';
import { makeContext } from './lib/build-core.mjs';
import { SERVICE_PAGES } from './lib/validate.mjs';

const a = args();
if (!a.type || !a.slug) fail('--type and --slug are required');
const rec = { ...loadRecord(a.type, a.slug), _type: a.type };
const records = allRecords();
const text = plainText(rec.body || JSON.stringify(rec)).toLowerCase();
const linked = new Set([...(rec.body || '').matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1].replace(/^https:\/\/contractorarsenal\.com/, '')));
const out = [];
const PHRASES = { '/services': ['contractor website', 'custom website'], '/seo': ['search visibility', 'service pages', 'seo'], '/ai-search': ['ai search', 'chatgpt', 'ai answers'], '/google-business': ['google business profile', 'google business'], '/lead-capture': ['click-to-call', 'estimate form', 'lead capture'], '/pricing': ['pricing', 'cost'] };
for (const [href, phrases] of Object.entries(PHRASES)) { const p = phrases.find((x) => text.includes(x)); if (p && !linked.has(href)) out.push(`Link "${p}" to ${href} (${SERVICE_PAGES[href]})`); }
for (const r of records.filter((x) => x._type === 'article' && x.slug !== rec.slug && x.status === 'published')) {
  const href = `/resources/${r.slug}`;
  const words = (r.keywords || r.title).toLowerCase().split(/\s+/).filter((w) => w.length > 5);
  const hits = words.filter((w) => text.includes(w)).length;
  if (hits >= 3 && !linked.has(href)) out.push(`Consider linking to "${r.title}" (${href}), ${hits} shared terms`);
}
console.log(out.length ? `Internal link suggestions:\n${out.map((x) => `  - ${x}`).join('\n')}` : 'No new internal link suggestions.');
if (a.type === 'article') {
  const ctx = makeContext(records, {});
  console.log(`\nRelated articles the page will show:\n${ctx.relatedArticles(rec, 3).map((r) => `  - ${r.slug}`).join('\n')}`);
}
