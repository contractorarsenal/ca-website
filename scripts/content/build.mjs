#!/usr/bin/env node
// Build every content page, sync shared nav/footer, update hubs, sitemap.xml and llms.txt.
//   node scripts/content/build.mjs                 production build (published records only)
//   node scripts/content/build.mjs --mode preview  also renders records in "review" (noindex)
//   node scripts/content/build.mjs --check         validate only, write nothing
import { args } from './lib/util.mjs';
import { build, printReport } from './lib/build-core.mjs';

const a = args();
const mode = a.mode || 'production';
if (!['production', 'preview'].includes(mode)) { console.error('ERROR: --mode must be production or preview'); process.exit(1); }
const report = await build({ mode, only: a.slug || null, adopt: !!a.adopt, dryRun: !!a.check });
printReport(report);
process.exit(report.errors.length ? 1 : 0);
