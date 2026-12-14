#!/usr/bin/env node
// Submit content for the owner's review: commit it on its own content/* branch and push that branch.
// Cloudflare builds a preview for the branch. Nothing is merged and production is never touched.
//   node scripts/content/submit.mjs --type article --slug my-article [--message "Add guide on ..."] [--no-push]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ROOT, TYPES, args, fail, readJSON } from './lib/util.mjs';
import { loadRecord, saveRecord, recordPaths } from './lib/records.mjs';
import { build, printReport } from './lib/build-core.mjs';

const git = (...x) => execFileSync('git', x, { cwd: ROOT, encoding: 'utf8' }).trim();
const a = args();
if (!a.type || !a.slug) fail('--type and --slug are required');
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
if (/^(main|master|production)$/.test(branch)) {
  const target = `content/${a.type}-${a.slug}`;
  git('switch', '-c', target);
  console.log(`Created branch ${target} (submissions never go to ${branch})`);
}
const current = git('rev-parse', '--abbrev-ref', 'HEAD');
if (/^(main|master|production)$/.test(current)) fail('refusing to commit on a production branch');

const rec = loadRecord(a.type, a.slug);
if (rec.status === 'draft') { rec.status = 'review'; saveRecord(a.type, rec); }
const report = await build({ mode: rec.status === 'published' ? 'production' : 'preview' });
printReport(report, { quiet: true });
if (report.errors.length) fail('fix the errors above before submitting');

// Stage only content-system files by exact path.
const { json, md } = recordPaths(a.type, a.slug);
const files = new Set([json, md].filter((f) => fs.existsSync(f)).map((f) => f.slice(ROOT.length + 1)));
[...report.created, ...report.updated].forEach((f) => files.add(f));
const manifest = readJSON(`${ROOT}/content/media/manifest.json`);
const body = JSON.stringify(rec);
for (const [src, m] of Object.entries(manifest)) if (body.includes(src)) { files.add('content/media/manifest.json'); m.variants.forEach((v) => files.add(v.src.slice(1))); }
const allowed = /^(content\/|assets\/media\/|resources\/|case-studies\/|service-areas\/|industries\/|services\/|[a-z-]+\.html$|sitemap\.xml$|llms\.txt$)/;
for (const f of files) if (!allowed.test(f)) fail(`unexpected file in submission: ${f}`);
for (const f of files) git('add', '--', f);
const staged = git('diff', '--cached', '--name-only');
if (!staged) { console.log('Nothing to commit.'); process.exit(0); }
git('commit', '-m', a.message || `content(${a.type}): ${rec.title || rec.name || a.slug} [${rec.status}]`);
console.log(`Committed on ${current}:\n${staged.split('\n').map((s) => `  ${s}`).join('\n')}`);
if (a['no-push']) process.exit(0);
git('push', '-u', 'origin', `HEAD:refs/heads/${current}`);
const alias = current.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
console.log(`\nPushed ${current}. Cloudflare will build a preview at:\n  https://${alias}-ca-website.web-7f6.workers.dev${TYPES[a.type].url(a.slug)}`);
console.log('Check build status: gh api repos/contractorarsenal/ca-website/commits/$(git rev-parse HEAD)/check-runs --jq ".check_runs[] | .status + \\" \\" + (.conclusion // \\"\\")"');
console.log('The owner reviews the preview. Production changes only after the owner approves and merges.');
