// The deterministic generator. Same records in, same files out.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SITE, TYPES, PROTECTED, GEN_MARK, esc, readJSON, allRecords, readingMinutes, isGenerated } from './util.mjs';
import { renderMarkdown, plainText } from './markdown.mjs';
import { validateRecord, loadMedia, CATEGORIES } from './validate.mjs';
import { renderPage, applyShared, abs } from './shell.mjs';
import { hubBlocks } from '../../../templates/shared/hubs.mjs';

const TEMPLATES = {};
async function template(type) {
  if (!TEMPLATES[type]) TEMPLATES[type] = (await import(`../../../templates/${type}/page.mjs`)).default;
  return TEMPLATES[type];
}

export function makeContext(records, media) {
  const find = (type, slug) => records.find((r) => r._type === type && r.slug === slug);
  const ctx = {
    abs, media,
    records: (type) => records.filter((r) => r._type === type),
    find,
    md: (body) => renderMarkdown(body, { media }),
    read: (r) => r.readingMinutes || readingMinutes(plainText(r.body || '')),
    author: (id) => { const p = path.join(ROOT, `content/authors/${id}.json`); return fs.existsSync(p) ? readJSON(p) : { name: 'Contractor Arsenal', type: 'Organization' }; },
    relatedArticles(rec, n) {
      const pool = records.filter((r) => r._type === 'article' && r.slug !== rec.slug && r.status === 'published');
      const picked = (rec.related || []).map((s) => pool.find((r) => r.slug === s)).filter(Boolean);
      const score = (r) => (r.category === rec.category ? 10 : 0) + (r.tags || []).filter((t) => (rec.tags || []).includes(t)).length * 3;
      for (const r of [...pool].sort((a, b) => score(b) - score(a) || a.slug.localeCompare(b.slug))) { if (picked.length >= n) break; if (!picked.includes(r)) picked.push(r); }
      return picked.slice(0, n);
    },
    image(img, { sizes = '100vw', priority = false } = {}) {
      const m = media[img.src] || {};
      const set = (m.variants || []).map((v) => `${esc(v.src)} ${v.width}w`).join(', ');
      return `<figure class="art-figure"><img src="${esc(img.src)}"${set ? ` srcset="${set}" sizes="${esc(sizes)}"` : ''} alt="${esc(img.alt)}"${m.width ? ` width="${m.width}" height="${m.height}"` : ''} ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ''}</figure>`;
    },
  };
  return ctx;
}

function walkHtml(dir = ROOT, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) { if (!/^(\..*|node_modules|dist|dotcomjay|prez|worker|content|templates|scripts|docs|assets)$/.test(e.name)) out.push(...walkHtml(dir, r)); }
    else if (e.name.endsWith('.html')) out.push(r);
  }
  return out.sort();
}

// ── Ownership boundaries ────────────────────────────────────────────────────
// The build writes ONLY:
//   1. generated pages:   resources|case-studies|service-areas|industries|services/<slug>.html
//   2. marker regions in the hand-built pages listed in MANAGED_PAGES
//      (CA:HEAD, CA:NAV, CA:FOOTER, and the CA:GEN blocks named for that page)
//   3. sitemap.xml and the CA:GEN content block of llms.txt (production builds)
// Anything else is refused. Every change is planned first; if any rule fails,
// nothing is written at all.
export const GENERATED_OUT = /^(resources|case-studies|service-areas|industries|services)\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/;
export const MANAGED_PAGES = {
  'index.html': [], 'about.html': [], 'ai-search.html': [], 'apply.html': [], 'arsenal.html': [], 'demo.html': [],
  'google-business.html': [], 'lead-capture.html': [], 'partner.html': [], 'pricing.html': [], 'privacy.html': [],
  'seo.html': [], 'services.html': [], 'terms.html': [], 'instagram.html': [], 'learn.html': [],
  'work.html': ['work'], 'resources.html': ['library-featured', 'library'], 'industries.html': ['industries'],
  'service-areas/index.html': ['locations'],
};
const MARKER_RE = /<!-- CA:(NAV|FOOTER|HEAD|GEN [a-z-]+) -->[\s\S]*?<!-- \/CA:\1 -->/g;
const outsideMarkers = (html) => html.replace(MARKER_RE, (m, n) => `<!-- CA:${n} -->`);
const markerNames = (html) => [...html.matchAll(MARKER_RE)].map((m) => m[1]).sort().join('|');

function stage(plan, rel, content, kind, { adopt = false } = {}) {
  const { report } = plan;
  const file = path.join(ROOT, rel);
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (prev === content) { report.unchanged.push(rel); return; }
  if (rel.includes('..') || path.isAbsolute(rel)) { report.errors.push(`refused unsafe path: ${rel}`); return; }
  if (kind === 'generated') {
    if (!GENERATED_OUT.test(rel) || PROTECTED.has(rel)) { report.errors.push(`refused: ${rel} is not a generated-page location`); return; }
    if (prev !== null && !prev.includes(`content="${GEN_MARK}"`) && !adopt) { report.errors.push(`refused: ${rel} exists and was not made by the content system`); return; }
  } else if (kind === 'page') {
    if (!Object.prototype.hasOwnProperty.call(MANAGED_PAGES, rel) || prev === null) { report.errors.push(`refused: ${rel} is not a managed hand-built page`); return; }
    const legacy = markerNames(prev) !== markerNames(content);
    if (outsideMarkers(prev) !== outsideMarkers(content) && !(legacy && adopt)) {
      report.errors.push(`refused: ${rel} would change outside its CA marker regions${legacy ? ' (first-time adoption needs --adopt)' : ''}`);
      return;
    }
  } else if (kind === 'sitemap') {
    if (rel !== 'sitemap.xml') { report.errors.push(`refused: ${rel}`); return; }
  } else if (kind === 'llms') {
    if (rel !== 'llms.txt' || (prev !== null && prev.includes('<!-- CA:GEN content -->') && outsideMarkers(prev) !== outsideMarkers(content))) { report.errors.push(`refused: ${rel} would change outside its CA:GEN content block`); return; }
  } else { report.errors.push(`refused: unknown write kind for ${rel}`); return; }
  plan.writes.push({ rel, content, created: prev === null });
}

// Atomic write: temp file in the same directory, then rename over the target.
function atomicWrite(rel, content) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.ca-tmp-${process.pid}`;
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

function sitemap(pub, plan) {
  const file = path.join(ROOT, 'sitemap.xml');
  const xml = fs.readFileSync(file, 'utf8');
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
    const get = (t) => (m[1].match(new RegExp(`<${t}>([^<]*)</${t}>`)) || [])[1];
    return { loc: get('loc'), lastmod: get('lastmod'), changefreq: get('changefreq'), priority: get('priority') };
  });
  const managed = new Map(pub.map((r) => [SITE + TYPES[r._type].url(r.slug), r]));
  const managedPrefixes = Object.values(TYPES).map((t) => SITE + t.url('').replace(/\/$/, '/'));
  const kept = entries.filter((e) => !managedPrefixes.some((p) => e.loc.startsWith(p) && e.loc !== p) || managed.has(e.loc));
  for (const e of kept) { const r = managed.get(e.loc); if (r) { e.lastmod = r.updated || r.published || e.lastmod; managed.delete(e.loc); } }
  const added = [...managed.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([loc, r]) => ({ loc, lastmod: r.updated || r.published, changefreq: 'monthly', priority: r._type === 'article' ? '0.6' : '0.7' }));
  const all = [...kept, ...added];
  const out = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((e) => `  <url>\n    <loc>${e.loc}</loc>\n${e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : ''}${e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>\n` : ''}${e.priority ? `    <priority>${e.priority}</priority>\n` : ''}  </url>`).join('\n')}\n</urlset>\n`;
  stage(plan, 'sitemap.xml', out, 'sitemap');
}

function llms(pub, plan) {
  const file = path.join(ROOT, 'llms.txt');
  let txt = fs.readFileSync(file, 'utf8');
  const arts = pub.filter((r) => r._type === 'article').sort((a, b) => a.title.localeCompare(b.title));
  const cases = pub.filter((r) => r._type === 'case-study').sort((a, b) => (a.order || 99) - (b.order || 99));
  const block = `<!-- CA:GEN content -->\n## Case Studies\n\n${cases.map((c) => `- [${c.name}](${SITE}/case-studies/${c.slug}) - ${c.trade}, ${c.basedIn}. Live site: ${c.liveUrl}`).join('\n')}\n\n## Growth Library Guides\n\n${arts.map((a) => `- [${a.title}](${SITE}/resources/${a.slug}) - ${a.description}`).join('\n')}\n<!-- /CA:GEN content -->`;
  const re = /<!-- CA:GEN content -->[\s\S]*?<!-- \/CA:GEN content -->/;
  txt = re.test(txt) ? txt.replace(re, block) : txt.replace(/\n## Pricing/, `\n${block}\n\n## Pricing`);
  stage(plan, 'llms.txt', txt, 'llms');
}

export async function build({ mode = 'production', only = null, adopt = false, check = false, dryRun = false, prune = false } = {}) {
  const records = allRecords();
  const media = loadMedia();
  const report = { created: [], updated: [], unchanged: [], removed: [], errors: [], warnings: [], skipped: [], dryRun };
  const visible = (r) => r.status === 'published' || (mode === 'preview' && r.status === 'review');
  const seen = new Map();
  for (const r of records) {
    const out = TYPES[r._type].out(r.slug);
    if (seen.has(out)) report.errors.push(`${r._file}: duplicate slug, ${out} is already produced by ${seen.get(out)}`);
    seen.set(out, r._file);
    if (only && r.slug !== only) continue;
    const { errors, warnings } = validateRecord(r, records, { adopt });
    errors.forEach((e) => report.errors.push(`${r._file}: ${e}`));
    warnings.forEach((w) => report.warnings.push(`${r._file}: ${w}`));
  }
  if (report.errors.length || check) return report;

  const plan = { report, writes: [], removes: [] };
  const ctx = makeContext(records.filter(visible), media);
  const pub = records.filter((r) => r.status === 'published');
  const locations = records.filter((r) => r._type === 'location');
  const owned = new Set();
  for (const r of records) {
    const rel = TYPES[r._type].out(r.slug);
    owned.add(rel);
    if (only && r.slug !== only) continue;
    if (!visible(r)) {
      const file = path.join(ROOT, rel);
      if (fs.existsSync(file) && isGenerated(file)) {
        if (prune && GENERATED_OUT.test(rel) && !PROTECTED.has(rel)) plan.removes.push(rel);
        else report.warnings.push(`would remove ${rel} (record is ${r.status}); run with --prune to remove it`);
      }
      continue;
    }
    const out = (await template(r._type))(r, ctx);
    const robots = r.status === 'published' ? 'index, follow' : 'noindex, nofollow';
    stage(plan, rel, renderPage({ rel, ...out, canonical: abs(out.path), robots, locations, source: r._file }), 'generated', { adopt });
  }
  // Generated files whose record is gone are reported, never deleted.
  for (const rel of walkHtml()) if (!owned.has(rel) && isGenerated(path.join(ROOT, rel))) report.warnings.push(`orphaned generated page (no record): ${rel}`);

  // Hand-built pages: only the shared marker regions and their own hub blocks.
  const blocks = hubBlocks(ctx, pub);
  for (const rel of walkHtml()) {
    const file = path.join(ROOT, rel);
    if (isGenerated(file)) continue;
    if (!Object.prototype.hasOwnProperty.call(MANAGED_PAGES, rel)) { report.skipped.push(rel); continue; }
    let html = fs.readFileSync(file, 'utf8');
    try { html = applyShared(html, rel, locations); } catch (e) { report.errors.push(`${rel}: ${e.message}`); continue; }
    for (const name of MANAGED_PAGES[rel]) {
      const re = new RegExp(`(<!-- CA:GEN ${name} -->)[\\s\\S]*?(<!-- /CA:GEN ${name} -->)`);
      if (re.test(html)) html = html.replace(re, (m, a, b) => `${a}\n${blocks[name]}\n${b}`);
      else report.warnings.push(`${rel}: no CA:GEN ${name} block`);
    }
    stage(plan, rel, html, 'page', { adopt });
  }
  if (mode === 'production') { sitemap(pub, plan); llms(pub, plan); }

  // Nothing is written unless every planned change passed its rule.
  if (report.errors.length) return report;
  for (const w of plan.writes) { if (!dryRun) atomicWrite(w.rel, w.content); (w.created ? report.created : report.updated).push(w.rel); }
  for (const rel of plan.removes) { if (!dryRun) fs.unlinkSync(path.join(ROOT, rel)); report.removed.push(rel); }
  return report;
}

export function printReport(report, { quiet = false } = {}) {
  const pre = report.dryRun ? 'Would be ' : '';
  const line = (label, arr) => arr.length && console.log(`${label} (${arr.length}):\n${arr.map((x) => `  ${x}`).join('\n')}`);
  line('ERRORS', report.errors);
  line('Warnings (review before publishing)', report.warnings);
  line(`${pre}Created`, report.created);
  line(`${pre}Updated`, report.updated);
  line(`${pre}Removed`, report.removed);
  if (!quiet) {
    if (report.skipped.length) console.log(`Not managed, left untouched: ${report.skipped.join(', ')}`);
    console.log(`Summary${report.dryRun ? ' (dry run, nothing written)' : ''}: ${report.created.length} created, ${report.updated.length} updated, ${report.removed.length} removed, ${report.unchanged.length} unchanged, ${report.errors.length} error(s).`);
  }
}
