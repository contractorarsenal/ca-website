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
    if (e.isDirectory()) { if (!/^(\.|node_modules|dotcomjay|prez|worker|content|templates|scripts|docs|assets)/.test(e.name)) out.push(...walkHtml(dir, r)); }
    else if (e.name.endsWith('.html')) out.push(r);
  }
  return out.sort();
}

function writeIfChanged(rel, content, report) {
  const file = path.join(ROOT, rel);
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (prev === content) { report.unchanged.push(rel); return; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  (prev === null ? report.created : report.updated).push(rel);
}

function sitemap(pub, report) {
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
  writeIfChanged('sitemap.xml', out, report);
}

function llms(pub, report) {
  const file = path.join(ROOT, 'llms.txt');
  let txt = fs.readFileSync(file, 'utf8');
  const arts = pub.filter((r) => r._type === 'article').sort((a, b) => a.title.localeCompare(b.title));
  const cases = pub.filter((r) => r._type === 'case-study').sort((a, b) => (a.order || 99) - (b.order || 99));
  const block = `<!-- CA:GEN content -->\n## Case Studies\n\n${cases.map((c) => `- [${c.name}](${SITE}/case-studies/${c.slug}) - ${c.trade}, ${c.basedIn}. Live site: ${c.liveUrl}`).join('\n')}\n\n## Growth Library Guides\n\n${arts.map((a) => `- [${a.title}](${SITE}/resources/${a.slug}) - ${a.description}`).join('\n')}\n<!-- /CA:GEN content -->`;
  const re = /<!-- CA:GEN content -->[\s\S]*?<!-- \/CA:GEN content -->/;
  txt = re.test(txt) ? txt.replace(re, block) : txt.replace(/\n## Pricing/, `\n${block}\n\n## Pricing`);
  writeIfChanged('llms.txt', txt, report);
}

export async function build({ mode = 'production', only = null, adopt = false, dryRun = false } = {}) {
  const records = allRecords();
  const media = loadMedia();
  const report = { created: [], updated: [], unchanged: [], removed: [], errors: [], warnings: [], skipped: [] };
  const visible = (r) => r.status === 'published' || (mode === 'preview' && r.status === 'review') || (mode === 'draft' && r.status !== undefined);
  for (const r of records) {
    if (only && r.slug !== only) continue;
    const { errors, warnings } = validateRecord(r, records, { adopt });
    errors.forEach((e) => report.errors.push(`${r._file}: ${e}`));
    warnings.forEach((w) => report.warnings.push(`${r._file}: ${w}`));
  }
  if (report.errors.length || dryRun) return report;

  const ctx = makeContext(records.filter(visible), media);
  const pub = records.filter((r) => r.status === 'published');
  const locations = records.filter((r) => r._type === 'location');
  const owned = new Set();
  for (const r of records) {
    const rel = TYPES[r._type].out(r.slug);
    owned.add(rel);
    if (only && r.slug !== only) continue;
    if (!visible(r)) {
      if (fs.existsSync(path.join(ROOT, rel)) && isGenerated(path.join(ROOT, rel)) && !dryRun) { fs.unlinkSync(path.join(ROOT, rel)); report.removed.push(rel); }
      continue;
    }
    if (PROTECTED.has(rel)) { report.errors.push(`${rel} is protected`); continue; }
    const out = (await template(r._type))(r, ctx);
    const robots = r.status === 'published' ? 'index, follow' : 'noindex, nofollow';
    writeIfChanged(rel, renderPage({ rel, ...out, canonical: abs(out.path), robots, locations, source: r._file }), report);
  }
  // Generated files whose record is gone are reported, never silently deleted.
  for (const rel of walkHtml()) if (!owned.has(rel) && isGenerated(path.join(ROOT, rel))) report.warnings.push(`orphaned generated page (no record): ${rel}`);

  // Hand-built pages: shared nav/footer/head and generated hub blocks.
  const blocks = hubBlocks(ctx, pub);
  for (const rel of walkHtml()) {
    const file = path.join(ROOT, rel);
    if (isGenerated(file)) continue;
    let html = fs.readFileSync(file, 'utf8');
    html = applyShared(html, rel, locations);
    for (const [name, content] of Object.entries(blocks)) {
      const re = new RegExp(`(<!-- CA:GEN ${name} -->)[\\s\\S]*?(<!-- /CA:GEN ${name} -->)`);
      if (re.test(html)) html = html.replace(re, (m, a, b) => `${a}\n${content}\n${b}`);
    }
    writeIfChanged(rel, html, report);
  }
  if (mode === 'production') { sitemap(pub, report); llms(pub, report); }
  return report;
}

export function printReport(report, { quiet = false } = {}) {
  const line = (label, arr) => arr.length && console.log(`${label} (${arr.length}):\n${arr.map((x) => `  ${x}`).join('\n')}`);
  line('ERRORS', report.errors);
  line('Warnings (review before publishing)', report.warnings);
  line('Created', report.created);
  line('Updated', report.updated);
  line('Removed (unpublished)', report.removed);
  if (!quiet) console.log(`Unchanged: ${report.unchanged.length} file(s)`);
}
