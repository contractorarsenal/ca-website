#!/usr/bin/env node
// Report what changed on this branch compared with a base branch, in plain language.
//   node scripts/content/report.mjs [--base origin/main]
import { execFileSync } from 'node:child_process';
import { ROOT, args, allRecords } from './lib/util.mjs';
import { build } from './lib/build-core.mjs';

const git = (...x) => { try { return execFileSync('git', x, { cwd: ROOT, encoding: 'utf8' }).trim(); } catch { return ''; } };
const a = args();
const base = a.base || 'origin/main';
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
const files = git('diff', '--name-status', `${base}...HEAD`).split('\n').filter(Boolean);
const pending = git('status', '--porcelain').split('\n').filter(Boolean);
console.log(`Branch: ${branch} (compared with ${base})\n`);
const recs = files.filter((l) => /\tcontent\/(articles|case-studies|locations|industries|services)\/[^/]+\.json$/.test(l));
const labels = { A: 'Added', M: 'Changed', D: 'Removed' };
if (recs.length) {
  console.log('Content records:');
  const all = allRecords();
  for (const l of recs) {
    const [st, f] = l.split('\t');
    const r = all.find((x) => x._file === f);
    console.log(`  ${labels[st[0]] || st}: ${f}${r ? `  "${r.title || r.name || r.city}" [${r.status}]` : ''}`);
  }
}
const pages = files.filter((l) => /\.html$/.test(l));
if (pages.length) console.log(`\nPages (${pages.length}):\n${pages.map((l) => `  ${l.replace('\t', ' ')}`).join('\n')}`);
const other = files.filter((l) => !recs.includes(l) && !pages.includes(l));
if (other.length) console.log(`\nOther files (${other.length}):\n${other.map((l) => `  ${l.replace('\t', ' ')}`).join('\n')}`);
if (pending.length) console.log(`\nUncommitted changes:\n${pending.map((l) => `  ${l}`).join('\n')}`);
const v = await build({ dryRun: true });
console.log(`\nValidation: ${v.errors.length} error(s), ${v.warnings.length} warning(s) needing review`);
v.errors.forEach((e) => console.log(`  ERROR ${e}`));
v.warnings.forEach((w) => console.log(`  review: ${w}`));
