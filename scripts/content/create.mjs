#!/usr/bin/env node
// Create a new content record (always starts as a draft).
//   node scripts/content/create.mjs --type article --input article.json [--body article.md]
import fs from 'node:fs';
import { args, fail } from './lib/util.mjs';
import { recordPaths, loadInput, sanitizeInput, saveRecord, check, today } from './lib/records.mjs';

const a = args();
if (!a.type) fail('--type is required (article, case-study, location, industry, service)');
const input = loadInput(a.input);
if (a.body) input.body = fs.readFileSync(a.body, 'utf8');
const { clean, dropped } = sanitizeInput(a.type, input);
if (!clean.slug) fail('input needs a slug');
const { json } = recordPaths(a.type, clean.slug);
if (fs.existsSync(json)) fail(`a ${a.type} with slug "${clean.slug}" already exists; use update.mjs`);
const rec = { ...clean, status: 'draft' };
if (a.type === 'article') { rec.published ||= today(); rec.updated ||= rec.published; rec.author ||= 'contractor-arsenal'; }
const { errors, warnings } = check(a.type, rec);
dropped.forEach((k) => console.log(`Ignored unknown field: ${k}`));
warnings.forEach((w) => console.log(`Warning: ${w}`));
if (errors.length) { errors.forEach((e) => console.log(`ERROR: ${e}`)); fail('record not created'); }
saveRecord(a.type, rec);
console.log(`Created ${a.type} "${rec.slug}" as a draft: ${recordPaths(a.type, rec.slug).rel}`);
console.log(`Next: node scripts/content/preview.mjs --type ${a.type} --slug ${rec.slug}`);
