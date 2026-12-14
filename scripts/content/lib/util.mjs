// Shared helpers for the Contractor Arsenal content system. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const SITE = 'https://contractorarsenal.com';
export const GEN_MARK = 'ca-content-generated';

// Content types: where records live and where their pages are written.
export const TYPES = {
  article:      { dir: 'content/articles',     out: (s) => `resources/${s}.html`,     url: (s) => `/resources/${s}` },
  'case-study': { dir: 'content/case-studies', out: (s) => `case-studies/${s}.html`,  url: (s) => `/case-studies/${s}` },
  location:     { dir: 'content/locations',    out: (s) => `service-areas/${s}.html`, url: (s) => `/service-areas/${s}` },
  industry:     { dir: 'content/industries',   out: (s) => `industries/${s}.html`,    url: (s) => `/industries/${s}` },
  service:      { dir: 'content/services',     out: (s) => `services/${s}.html`,      url: (s) => `/services/${s}` },
};

// Hand-built pages the content system must never write, and paths it may not touch at all.
export const PROTECTED = new Set([
  'index.html', 'about.html', 'ai-search.html', 'apply.html', 'arsenal.html', 'demo.html', 'google-business.html',
  'industries.html', 'lead-capture.html', 'partner.html', 'pricing.html', 'privacy.html', 'resources.html', 'seo.html',
  'services.html', 'terms.html', 'work.html', 'service-areas/index.html', 'prez/index.html',
]);
export const FORBIDDEN_PREFIXES = ['worker/', 'dotcomjay/', 'prez/', '.git', '.github/', 'node_modules/', 'scripts/', 'templates/', 'wrangler', '_redirects', '_headers', '.assetsignore', 'robots.txt'];

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const STATUSES = ['draft', 'review', 'published'];

export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
export function attr(s) { return esc(s); }

export function readJSON(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
export function writeJSON(p, v) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n'); }

// Resolve a repo-relative path and refuse anything that escapes the repo or hits a forbidden area.
export function safePath(rel) {
  if (typeof rel !== 'string' || !rel || rel.includes('\0')) throw new Error(`invalid path: ${rel}`);
  const norm = path.posix.normalize(rel.replace(/\\/g, '/')).replace(/^\/+/, '');
  if (norm.startsWith('..') || path.isAbsolute(norm)) throw new Error(`path escapes the repository: ${rel}`);
  if (FORBIDDEN_PREFIXES.some((p) => norm === p.replace(/\/$/, '') || norm.startsWith(p))) throw new Error(`path is protected: ${rel}`);
  return path.join(ROOT, norm);
}

export function isGenerated(file) {
  if (!fs.existsSync(file)) return false;
  return fs.readFileSync(file, 'utf8').slice(0, 4000).includes(`name="generator" content="${GEN_MARK}"`);
}

export function listRecords(type) {
  const dir = path.join(ROOT, TYPES[type].dir);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const rec = readJSON(path.join(dir, f));
    const md = path.join(dir, f.replace(/\.json$/, '.md'));
    if (fs.existsSync(md)) rec.body = fs.readFileSync(md, 'utf8');
    rec._file = path.join(TYPES[type].dir, f);
    rec._type = type;
    return rec;
  });
}
export function allRecords() { return Object.keys(TYPES).flatMap(listRecords); }

export function readingMinutes(text) { return Math.max(1, Math.round(String(text || '').split(/\s+/).filter(Boolean).length / 220)); }
export function slugify(s) { return String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80); }
export function monthYear(iso) { const d = new Date(iso + 'T12:00:00Z'); return d.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }); }
export function isPublic(rec) { return rec.status === 'published'; }
export function args(argv = process.argv.slice(2)) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2); const n = argv[i + 1]; if (n === undefined || n.startsWith('--')) o[k] = true; else { o[k] = n; i++; } }
    else o._.push(a);
  }
  return o;
}
export function fail(msg, code = 1) { console.error(`ERROR: ${msg}`); process.exit(code); }
