#!/usr/bin/env node
// Render a record for review (drafts and review items are built with noindex) and print where to look.
//   node scripts/content/preview.mjs --type article --slug my-article
// It never opens a browser. Start the local server yourself if you want to look locally.
import { args, fail, TYPES } from './lib/util.mjs';
import { loadRecord, saveRecord } from './lib/records.mjs';
import { build, printReport } from './lib/build-core.mjs';

const a = args();
if (!a.type || !a.slug) fail('--type and --slug are required');
const rec = loadRecord(a.type, a.slug);
if (rec.status === 'draft') { rec.status = 'review'; saveRecord(a.type, rec); console.log('Status: draft -> review'); }
const report = await build({ mode: 'preview' });
printReport(report, { quiet: true });
if (report.errors.length) process.exit(1);
const p = TYPES[a.type].url(a.slug);
console.log(`\nLocal path: ${p}  (with the dev server running: http://localhost:8911${p})`);
console.log(`Next: node scripts/content/submit.mjs --type ${a.type} --slug ${a.slug}`);
