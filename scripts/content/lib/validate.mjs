// Content validation. Every record is treated as untrusted input.
// Errors block a build; warnings are printed and must be reviewed by a person.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, TYPES, PROTECTED, SLUG_RE, STATUSES, isGenerated, readJSON } from './util.mjs';
import { renderMarkdown, safeHref, plainText } from './markdown.mjs';

export const CATEGORIES = {
  'websites': 'Websites', 'search-visibility': 'Search Visibility', 'google-business': 'Google Business',
  'leads': 'Leads', 'google-ads': 'Google Ads', 'trade-guides': 'Trade Guides',
};
export const SERVICE_PAGES = { '/services': 'Contractor Websites', '/seo': 'Search Visibility', '/ai-search': 'AI Search', '/google-business': 'Google Business', '/lead-capture': 'Lead Capture', '/pricing': 'Pricing' };
const APPROVED_PRICES = ['$297', '$497', '$997', '$0'];

const REQUIRED = {
  article: ['slug', 'title', 'description', 'category', 'author', 'published', 'updated', 'intro', 'body', 'status'],
  'case-study': ['slug', 'name', 'trade', 'tradeKey', 'basedIn', 'serves', 'liveUrl', 'summary', 'shots', 'features', 'services', 'status'],
  location: ['slug', 'city', 'state', 'title', 'description', 'headline', 'intro', 'market', 'trades', 'searchExamples', 'faq', 'status'],
  industry: ['slug', 'trade', 'title', 'description', 'headline', 'intro', 'needs', 'faq', 'status'],
  service: ['slug', 'title', 'description', 'headline', 'intro', 'sections', 'status'],
};

// Phrases that need a human to confirm before they go live.
const CLAIM_PATTERNS = [
  [/\b\d+(\.\d+)?\s?%/, 'percentage figure'],
  [/\b\d+x\b|\b\d+ times (more|higher|faster)/i, 'multiplier claim'],
  [/\$\s?\d[\d,]*(\.\d+)?(k|m)?/i, 'dollar figure'],
  [/\bguarantee(d|s)?\b/i, 'guarantee language'],
  [/#\s?1\b|\bnumber one\b|\brank(s|ed)? (first|#?1|at the top)|\btop of google\b|\bfirst page\b/i, 'ranking promise'],
  [/\b(chatgpt|ai tools?|ai assistants?|gemini|perplexity) will (recommend|cite|mention)/i, 'AI recommendation promise'],
  [/\b\d[\d,]* (leads|calls|jobs|customers|clients|reviews|visitors)\b/i, 'numeric results claim'],
  [/\b(testimonial|5-star|five-star|rated \d)/i, 'testimonial or rating'],
  [/\b(studies show|research shows|statistics show|on average,? \w+ (spend|see|get))/i, 'unsourced statistic'],
];

export function scanClaims(text, approved = []) {
  const found = [];
  const ok = (snippet) => approved.some((a) => snippet.toLowerCase().includes(String(a.text || '').toLowerCase()) || String(a.text || '').toLowerCase().includes(snippet.toLowerCase()));
  for (const sentence of String(text).split(/(?<=[.!?])\s+|\n+/).filter((x) => x.trim())) {
    for (const [re, label] of CLAIM_PATTERNS) {
      const m = sentence.match(re);
      if (!m) continue;
      if (label === 'dollar figure' && APPROVED_PRICES.some((p) => m[0].replace(/\s/g, '').startsWith(p))) continue;
      if (/\bno(t| one)? (can )?(promise|guarantee)|can't guarantee|cannot guarantee|won't (promise|guarantee)|not a (ranking )?guarantee|no guarantee|does not exist|\b(no|none)\b[^.]{0,60}guarantee/i.test(sentence) && /guarantee|promise|ranking/.test(label)) continue;
      // "Google Guaranteed" is the name of Google's Local Services Ads badge, not a promise.
      if (label === 'guarantee language' && /google guarantee(d)?|guarantee(d)? badge/i.test(sentence)) continue;
      if (!ok(sentence.trim())) found.push(`${label}: "${sentence.trim().slice(0, 140)}"`);
    }
  }
  return found;
}

function textOf(rec) {
  const parts = [];
  const walk = (v) => { if (typeof v === 'string') parts.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!k.startsWith('_') && k !== 'claims' && k !== 'liveUrl' && k !== 'shots') walk(x); }); };
  walk(rec);
  return plainText(parts.join('\n'));
}

function shingles(s) {
  const w = s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean), set = new Set();
  for (let i = 0; i + 2 < w.length; i++) set.add(w.slice(i, i + 3).join(' '));
  return set;
}
export function similarity(a, b) {
  const A = shingles(a), B = shingles(b);
  if (!A.size || !B.size) return 0;
  let n = 0; for (const x of A) if (B.has(x)) n++;
  return n / (A.size + B.size - n);
}

export function loadMedia() {
  const p = path.join(ROOT, 'content/media/manifest.json');
  return fs.existsSync(p) ? readJSON(p) : {};
}

export function validateRecord(rec, all, { adopt = false } = {}) {
  const errors = [], warnings = [];
  const type = rec._type, cfg = TYPES[type];
  if (!cfg) return { errors: [`unknown content type: ${type}`], warnings };
  for (const k of REQUIRED[type]) if (rec[k] === undefined || rec[k] === '' || (Array.isArray(rec[k]) && !rec[k].length)) errors.push(`missing required field: ${k}`);
  if (rec.slug && !SLUG_RE.test(rec.slug)) errors.push(`invalid slug "${rec.slug}" (lowercase letters, numbers and single hyphens only)`);
  if (rec._file && rec.slug && path.basename(rec._file, '.json') !== rec.slug) errors.push(`file name must match slug: ${rec._file}`);
  if (rec.status && !STATUSES.includes(rec.status)) errors.push(`status must be one of ${STATUSES.join(', ')}`);
  const dupes = all.filter((r) => r._type === type && r.slug === rec.slug);
  if (dupes.length > 1) errors.push(`duplicate slug "${rec.slug}" in ${type}`);

  const out = rec.slug ? cfg.out(rec.slug) : null;
  if (out && PROTECTED.has(out)) errors.push(`refusing to write protected hand-built page: ${out}`);
  if (out && fs.existsSync(path.join(ROOT, out)) && !isGenerated(path.join(ROOT, out)) && !adopt) errors.push(`${out} exists and was not made by the content system; it will not be overwritten`);

  const title = rec.seoTitle || rec.title || '';
  if (title && (title.length < 15 || title.length > 70)) warnings.push(`title is ${title.length} characters; aim for 15-70: "${title}"`);
  const desc = rec.description || '';
  if (desc && (desc.length < 70 || desc.length > 170)) warnings.push(`description is ${desc.length} characters; aim for 70-170`);
  for (const d of ['published', 'updated']) if (rec[d] && !/^\d{4}-\d{2}-\d{2}$/.test(rec[d])) errors.push(`${d} must be YYYY-MM-DD`);
  if (rec.published && rec.updated && rec.updated < rec.published) errors.push('updated date is before published date');
  if (rec.publishAt && !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?)?$/.test(rec.publishAt)) errors.push('publishAt must be an ISO date or date-time');

  // Raw HTML / script anywhere in the record.
  const json = JSON.stringify(rec, (k, v) => (k.startsWith('_') ? undefined : v));
  if (/<\s*(script|iframe|object|embed|style|form|input|link|meta)\b|on[a-z]+\s*=|javascript:/i.test(json)) errors.push('record contains HTML tags, event handlers or javascript: URLs, which are not allowed');

  // Links.
  const urls = [];
  JSON.stringify(rec, (k, v) => { if (typeof v === 'string') for (const m of v.matchAll(/\]\(([^)\s]+)/g)) urls.push(m[1]); return v; });
  for (const k of ['liveUrl']) if (rec[k]) urls.push(rec[k]);
  for (const u of urls) if (!safeHref(u)) errors.push(`invalid or unsafe URL: ${u}`);
  if (rec.liveUrl && !/^https:\/\//.test(rec.liveUrl)) errors.push('liveUrl must be an https URL');

  // Markdown body.
  const media = loadMedia();
  if (rec.body !== undefined) {
    const { issues, toc } = renderMarkdown(rec.body, { media });
    issues.forEach((x) => errors.push(`body: ${x}`));
    if (type === 'article' && toc.length < 2) warnings.push('article has fewer than two ## sections');
  }
  // Images.
  const imgs = [];
  if (rec.image) imgs.push(rec.image);
  (rec.gallery || []).forEach((g) => imgs.push(g));
  for (const im of imgs) {
    if (!im.src || !/^\/assets\/[a-z0-9/._-]+\.(webp|jpg|jpeg|png|avif)$/i.test(im.src)) errors.push(`image src must be a local /assets/ path: ${im.src}`);
    else if (!fs.existsSync(path.join(ROOT, im.src))) errors.push(`image file is missing: ${im.src}`);
    if (!im.alt || im.alt.trim().length < 5) errors.push(`image is missing descriptive alt text: ${im.src}`);
  }
  if (type === 'case-study' && rec.shots) for (const k of ['desktop', 'mobile']) {
    const f = `assets/work/${rec.shots}-${k === 'desktop' ? 'desktop-1120' : 'mobile'}.webp`;
    if (!fs.existsSync(path.join(ROOT, f))) errors.push(`screenshot missing: ${f}`);
  }

  // Taxonomy and references.
  if (type === 'article' && rec.category && !CATEGORIES[rec.category]) errors.push(`unknown category "${rec.category}" (use: ${Object.keys(CATEGORIES).join(', ')})`);
  if (rec.author && !fs.existsSync(path.join(ROOT, `content/authors/${rec.author}.json`))) errors.push(`unknown author "${rec.author}" (add content/authors/${rec.author}.json first)`);
  const known = (t) => new Set(all.filter((r) => r._type === t).map((r) => r.slug));
  for (const s of rec.related || []) if (!known('article').has(s)) errors.push(`related article not found: ${s}`);
  for (const s of rec.work || []) if (!known('case-study').has(s.slug || s)) errors.push(`case study not found: ${s.slug || s}`);
  for (const s of rec.relatedProjects || []) if (!known('case-study').has(s)) errors.push(`related project not found: ${s}`);
  for (const p of rec.relatedServices || []) if (!SERVICE_PAGES[p]) errors.push(`unknown service page: ${p}`);

  // Client results must be verified and sourced.
  for (const r of rec.results || []) if (!r.verified || !r.source) errors.push(`result "${r.label}" must have verified: true and a source before it can be shown`);
  for (const t of rec.testimonials || []) if (!t.verified || !t.source) errors.push('testimonials must have verified: true and a source');

  // Unsupported claims.
  scanClaims(textOf(rec), rec.claims || []).forEach((c) => warnings.push(`needs claim review: ${c}`));
  if (/[—]/.test(json)) errors.push('em dashes are not allowed in copy (house style)');

  // Near-duplicate city / industry pages.
  if (type === 'location' || type === 'industry') {
    const norm = (r) => textOf({ intro: r.intro, market: r.market, notes: r.localNotes, needs: r.needs }).replace(new RegExp(`\\b(${[r.city, r.trade, r.state].filter(Boolean).join('|')})\\b`, 'gi'), 'X');
    for (const o of all.filter((r) => r._type === type && r.slug !== rec.slug)) {
      const s = similarity(norm(rec), norm(o));
      if (s > 0.35) errors.push(`content is ${(s * 100).toFixed(0)}% similar to ${o.slug}; write genuinely different local information`);
      else if (s > 0.2) warnings.push(`content is ${(s * 100).toFixed(0)}% similar to ${o.slug}`);
    }
  }
  return { errors, warnings };
}
