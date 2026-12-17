#!/usr/bin/env node
// Build the public asset directory (dist/) that Cloudflare serves.
// Run automatically by Wrangler (wrangler.jsonc "build.command") during
// Workers Builds for production and preview branches. Zero dependencies.
//
// Explicit allowlist: only the files below are copied. Everything else in the
// repository (CLAUDE.md, HERMES-CONTENT.md, docs/, content/, templates/,
// scripts/, worker/, wrangler config, dotfiles, env files) is never published.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist');

// Repository root: public pages, styles, scripts and site files.
const ROOT_FILES = [
  /^[a-z0-9-]+\.html$/,
  /^[a-z0-9-]+\.css$/,
  /^[a-z0-9-]+\.js$/,
  /^favicon(-\d+)?\.(ico|png)$/,
  /^(robots\.txt|sitemap\.xml|llms\.txt|_redirects|_headers)$/,
];
// Public directories, copied recursively, filtered by extension.
const PUBLIC_DIRS = ['assets', 'case-studies', 'resources', 'service-areas', 'industries', 'services', 'prez', 'dotcomjay', 'learn'];
const PUBLIC_EXT = /\.(html|css|js|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|txt|pdf|mp4|webm|xml|webmanifest)$/i;
// Never published, even inside a public directory.
const DENY = /(^|\/)\.|\.(md|mjs|py|sh|env|json|jsonc|map|log)$|(^|\/)(node_modules|content|templates|scripts|docs|worker)(\/|$)/i;

function copy(rel) {
  const dest = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(ROOT, rel), dest);
}

function walk(rel, out) {
  for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    const r = `${rel}/${e.name}`;
    if (DENY.test(r) || e.isSymbolicLink()) continue;
    if (e.isDirectory()) walk(r, out);
    else if (e.isFile() && PUBLIC_EXT.test(e.name)) out.push(r);
  }
}

if (path.basename(OUT) !== 'dist' || path.dirname(OUT) !== ROOT) throw new Error('refusing to clean an unexpected output directory');
fs.rmSync(OUT, { recursive: true, force: true });

const files = [];
for (const e of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (e.isFile() && !DENY.test(e.name) && ROOT_FILES.some((re) => re.test(e.name))) files.push(e.name);
}
for (const d of PUBLIC_DIRS) if (fs.existsSync(path.join(ROOT, d))) walk(d, files);

for (const f of files) copy(f);
if (!files.includes('index.html')) throw new Error('index.html missing from the public build');
console.log(`build-public: copied ${files.length} files to dist/`);
