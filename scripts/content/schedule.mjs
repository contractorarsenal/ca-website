#!/usr/bin/env node
// Record when a submitted item should go live. Scheduling never publishes anything by itself:
// the owner still approves and merges, on or after the date.
//   node scripts/content/schedule.mjs --type article --slug my-article --at 2027-01-15
//   node scripts/content/schedule.mjs --list
import { args, fail, allRecords } from './lib/util.mjs';
import { loadRecord, saveRecord } from './lib/records.mjs';

const a = args();
if (a.list) {
  const items = allRecords().filter((r) => r.publishAt).sort((x, y) => x.publishAt.localeCompare(y.publishAt));
  if (!items.length) console.log('Nothing scheduled.');
  items.forEach((r) => console.log(`${r.publishAt}  ${r._type.padEnd(10)} ${r.slug}  [${r.status}]`));
  process.exit(0);
}
if (!a.type || !a.slug || !a.at) fail('--type, --slug and --at YYYY-MM-DD are required');
if (!/^\d{4}-\d{2}-\d{2}/.test(a.at)) fail('--at must be YYYY-MM-DD or an ISO date-time');
const rec = loadRecord(a.type, a.slug);
if (rec.status === 'published') fail('already published');
rec.publishAt = a.at;
saveRecord(a.type, rec);
console.log(`${a.slug} is requested for ${a.at}. It still needs the owner's approval.`);
