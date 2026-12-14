#!/usr/bin/env node
// Validate content without writing anything.
//   node scripts/content/validate.mjs                                   all records
//   node scripts/content/validate.mjs --type article --input draft.json  a record before it is created
import { args, fail } from './lib/util.mjs';
import { today } from './lib/records.mjs';
import { build, printReport } from './lib/build-core.mjs';
import { loadInput, sanitizeInput, check } from './lib/records.mjs';
import fs from 'node:fs';

const a = args();
if (a.input) {
  if (!a.type) fail('--type is required with --input');
  const input = loadInput(a.input);
  if (a.body) input.body = fs.readFileSync(a.body, 'utf8');
  const { clean, dropped } = sanitizeInput(a.type, input);
  // Same defaults create.mjs applies, so a record that validates here creates cleanly.
  if (a.type === 'article') { clean.published ||= today(); clean.updated ||= clean.published; clean.author ||= 'contractor-arsenal'; }
  const { errors, warnings } = check(a.type, { status: 'draft', ...clean });
  dropped.forEach((k) => console.log(`Ignored unknown field: ${k}`));
  errors.forEach((e) => console.log(`ERROR: ${e}`));
  warnings.forEach((w) => console.log(`Warning: ${w}`));
  console.log(errors.length ? 'Invalid.' : 'Valid.');
  process.exit(errors.length ? 1 : 0);
}
const report = await build({ dryRun: true });
printReport(report, { quiet: true });
console.log(report.errors.length ? 'Invalid.' : 'All records valid.');
process.exit(report.errors.length ? 1 : 0);
