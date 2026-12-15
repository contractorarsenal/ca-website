#!/usr/bin/env node
// Build every content page, sync shared nav/footer/head marker regions, update hubs,
// sitemap.xml and the llms.txt content block. Writes only inside the allowlist in
// lib/build-core.mjs (GENERATED_OUT, MANAGED_PAGES); refuses everything else.
//   node scripts/content/build.mjs                 production build (published records only)
//   node scripts/content/build.mjs --mode preview  also renders records in "review" (noindex)
//   node scripts/content/build.mjs --check         validate only, write nothing
//   node scripts/content/build.mjs --dry-run       plan everything, print what would change, write nothing
//   node scripts/content/build.mjs --prune         also remove generated pages whose record is unpublished (owner only)
//   node scripts/content/build.mjs --adopt         let the content system take over an existing page (owner only)
import { args } from './lib/util.mjs';
import { build, printReport } from './lib/build-core.mjs';

const a = args();
const mode = a.mode || 'production';
if (!['production', 'preview'].includes(mode)) { console.error('ERROR: --mode must be production or preview'); process.exit(1); }
if ((a.prune || a.adopt) && process.env.CA_CONTENT_AGENT) { console.error('ERROR: --prune and --adopt are owner-only and refused when CA_CONTENT_AGENT is set.'); process.exit(1); }
const report = await build({ mode, only: a.slug || null, adopt: !!a.adopt, check: !!a.check, dryRun: !!a['dry-run'], prune: !!a.prune });
printReport(report);
process.exit(report.errors.length ? 1 : 0);
