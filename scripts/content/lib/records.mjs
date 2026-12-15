// Reading and writing content records safely.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, TYPES, SLUG_RE, readJSON, writeJSON, allRecords, fail } from './util.mjs';
import { validateRecord } from './validate.mjs';

const ALLOWED_KEYS = {
  article: ['slug', 'title', 'seoTitle', 'description', 'category', 'tags', 'keywords', 'author', 'published', 'updated', 'intro', 'body', 'image', 'faq', 'related', 'relatedServices', 'featured', 'toc', 'claims', 'publishAt', 'status', 'notes'],
  'case-study': ['slug', 'name', 'seoTitle', 'description', 'trade', 'tradeKey', 'tradeLabel', 'basedIn', 'basedLabel', 'serves', 'liveUrl', 'domain', 'summary', 'shots', 'services', 'builtEyebrow', 'builtHeading', 'builtIntro', 'features', 'structureEyebrow', 'structureHeading', 'structureIntro', 'pages', 'relatedProjects', 'demoLabel', 'order', 'background', 'challenge', 'approach', 'results', 'testimonials', 'palette', 'accent', 'claims', 'publishAt', 'status', 'notes'],
  location: ['slug', 'city', 'state', 'title', 'description', 'headline', 'intro', 'summary', 'marketHeading', 'market', 'localNotes', 'trades', 'searchHeading', 'searchNote', 'searchExamples', 'searchBody', 'aeo', 'workHeading', 'workIntro', 'work', 'faqHeading', 'faq', 'relatedArticles', 'order', 'footer', 'claims', 'publishAt', 'status', 'notes'],
  industry: ['slug', 'trade', 'tradeKey', 'title', 'seoTitle', 'description', 'headline', 'intro', 'needsHeading', 'needs', 'work', 'includedNote', 'faq', 'relatedArticles', 'demoLabel', 'claims', 'publishAt', 'status', 'notes'],
  service: ['slug', 'title', 'seoTitle', 'description', 'headline', 'intro', 'sections', 'work', 'faq', 'claims', 'publishAt', 'status', 'notes'],
};

export function recordPaths(type, slug) {
  if (!TYPES[type]) fail(`unknown --type "${type}" (use: ${Object.keys(TYPES).join(', ')})`);
  if (!SLUG_RE.test(slug || '')) fail(`invalid slug "${slug}"`);
  const dir = path.join(ROOT, TYPES[type].dir);
  return { json: path.join(dir, `${slug}.json`), md: path.join(dir, `${slug}.md`), rel: `${TYPES[type].dir}/${slug}.json` };
}

export function loadInput(file) {
  if (!file) fail('missing --input <file.json>');
  const p = path.resolve(file);
  if (!fs.existsSync(p)) fail(`input not found: ${file}`);
  if (fs.statSync(p).size > 2_000_000) fail('input is larger than 2 MB');
  try { return readJSON(p); } catch (e) { fail(`input is not valid JSON: ${e.message}`); }
}

export function sanitizeInput(type, input) {
  const clean = {}, dropped = [];
  for (const [k, v] of Object.entries(input)) (ALLOWED_KEYS[type].includes(k) ? (clean[k] = v) : dropped.push(k));
  return { clean, dropped };
}

export function saveRecord(type, rec) {
  const { json, md } = recordPaths(type, rec.slug);
  const { body, ...meta } = rec;
  for (const k of Object.keys(meta)) if (k.startsWith('_')) delete meta[k];
  writeJSON(json, meta);
  if (body !== undefined) fs.writeFileSync(md, body.endsWith('\n') ? body : body + '\n');
  return json;
}

export function loadRecord(type, slug) {
  const { json, md } = recordPaths(type, slug);
  if (!fs.existsSync(json)) fail(`no ${type} with slug "${slug}"`);
  const rec = readJSON(json);
  if (fs.existsSync(md)) rec.body = fs.readFileSync(md, 'utf8');
  return rec;
}

export function check(type, rec, { adopt = false } = {}) {
  const all = allRecords().filter((r) => !(r._type === type && r.slug === rec.slug));
  const candidate = { ...rec, _type: type, _file: `${TYPES[type].dir}/${rec.slug}.json` };
  return validateRecord(candidate, [...all, candidate], { adopt });
}

export const today = () => new Date().toISOString().slice(0, 10);
