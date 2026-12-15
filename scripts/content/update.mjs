#!/usr/bin/env node
// Update an existing record. Fields in the input replace the stored ones; the slug cannot change.
//   node scripts/content/update.mjs --type article --slug my-article --input changes.json [--body new.md]
// Edits happen on a content branch; nothing reaches production until the owner approves and merges it.
import fs from 'node:fs';
import { args, fail } from './lib/util.mjs';
import { loadRecord, loadInput, sanitizeInput, saveRecord, check, today } from './lib/records.mjs';

const a = args();
if (!a.type || !a.slug) fail('--type and --slug are required');
const cur = loadRecord(a.type, a.slug);
const input = loadInput(a.input);
if (a.body) input.body = fs.readFileSync(a.body, 'utf8');
const { clean, dropped } = sanitizeInput(a.type, input);
if (clean.slug && clean.slug !== a.slug) fail('the slug cannot be changed (it is the public URL); create a new record and ask for a redirect');
delete clean.status; // status changes go through submit.mjs / approve.mjs
const next = { ...cur, ...clean };
const changed = Object.keys(clean).filter((k) => JSON.stringify(cur[k]) !== JSON.stringify(clean[k]));
if (!changed.length) { console.log('No changes.'); process.exit(0); }
if (a.type === 'article' && changed.some((k) => ['body', 'title', 'intro', 'faq', 'description'].includes(k)) && !clean.updated) next.updated = today();
const { errors, warnings } = check(a.type, next);
dropped.forEach((k) => console.log(`Ignored unknown or protected field: ${k}`));
warnings.forEach((w) => console.log(`Warning: ${w}`));
if (errors.length) { errors.forEach((e) => console.log(`ERROR: ${e}`)); fail('record not updated'); }
saveRecord(a.type, next);
console.log(`Updated ${a.type} "${a.slug}": ${changed.join(', ')}`);
