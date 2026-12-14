#!/usr/bin/env node
// OWNER ONLY. Marks a reviewed record as published and rebuilds for production on the current branch.
// It does not merge or deploy: the owner merges the reviewed branch into main to go live.
//   node scripts/content/approve.mjs --type article --slug my-article --confirm "I approve my-article"
import { args, fail } from './lib/util.mjs';
import { loadRecord, saveRecord, today } from './lib/records.mjs';
import { build, printReport } from './lib/build-core.mjs';

const a = args();
if (!a.type || !a.slug) fail('--type and --slug are required');
if (a.confirm !== `I approve ${a.slug}`) fail(`approval requires --confirm "I approve ${a.slug}" (this step is for the site owner, not automation)`);
if (process.env.CA_CONTENT_AGENT) fail('approve.mjs cannot be run by the content agent');
const rec = loadRecord(a.type, a.slug);
if (rec.status === 'draft') fail('preview and submit the record before approving it');
rec.status = 'published';
if (rec.publishAt && rec.publishAt.slice(0, 10) > today()) console.log(`Note: scheduled for ${rec.publishAt}. Merge on or after that date.`);
if (a.type === 'article' && rec.published > today()) rec.published = today();
saveRecord(a.type, rec);
const report = await build({ mode: 'production' });
printReport(report);
if (report.errors.length) process.exit(1);
console.log('\nApproved. Review the diff, commit it on this branch, then merge into main to publish.');
