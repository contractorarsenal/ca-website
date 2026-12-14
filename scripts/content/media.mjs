#!/usr/bin/env node
// Add an approved image: resize, optimize, store under assets/media/, and register it.
//   node scripts/content/media.mjs --input photo.jpg --name roof-crew-ballard --alt "Roofing crew replacing shingles on a Ballard home"
// Output: /assets/media/<year>/<name>-<width>.<webp|jpg> and an entry in content/media/manifest.json.
// Uses cwebp (brew install webp) when available, otherwise macOS sips to produce JPEG. No paid services.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { ROOT, SLUG_RE, args, fail, readJSON, writeJSON } from './lib/util.mjs';

const a = args();
if (!a.input || !a.name || !a.alt) fail('usage: media.mjs --input <image> --name <kebab-name> --alt "<descriptive alt text>" [--caption "..."]');
if (!SLUG_RE.test(a.name)) fail('--name must be lowercase-kebab-case');
if (String(a.alt).trim().length < 5) fail('--alt must describe the image');
const input = path.resolve(a.input);
if (!fs.existsSync(input)) fail(`not found: ${a.input}`);
if (!/\.(jpe?g|png|webp|heic|avif|tiff?)$/i.test(input)) fail('unsupported format (use jpg, png, webp, heic, avif or tiff)');
if (fs.statSync(input).size > 40_000_000) fail('image is larger than 40 MB');

const has = (bin) => { try { execFileSync('/usr/bin/which', [bin], { stdio: 'ignore' }); return true; } catch { return false; } };
const sips = (args) => execFileSync('/usr/bin/sips', args, { encoding: 'utf8' });
if (!has('sips')) fail('macOS sips is required');
const info = sips(['-g', 'pixelWidth', '-g', 'pixelHeight', input]);
const W = +info.match(/pixelWidth: (\d+)/)[1], H = +info.match(/pixelHeight: (\d+)/)[1];
if (W < 600) fail(`image is only ${W}px wide; use at least 600px`);

const year = new Date().getFullYear();
const dir = path.join(ROOT, 'assets/media', String(year));
fs.mkdirSync(dir, { recursive: true });
const useWebp = has('cwebp');
const ext = useWebp ? 'webp' : 'jpg';
const widths = [...new Set([640, 1280, Math.min(W, 1920)].filter((w) => w <= W))].sort((x, y) => x - y);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ca-media-'));
const variants = [];
for (const w of widths) {
  const outRel = `/assets/media/${year}/${a.name}-${w}.${ext}`;
  const out = path.join(ROOT, outRel);
  if (fs.existsSync(out) && !a.replace) fail(`${outRel} already exists (pass --replace to overwrite)`);
  const scaled = path.join(tmp, `s-${w}.png`);
  sips(['-s', 'format', 'png', '--resampleWidth', String(w), input, '--out', scaled]);
  if (useWebp) execFileSync('cwebp', ['-quiet', '-q', '78', '-metadata', 'none', scaled, '-o', out]);
  else sips(['-s', 'format', 'jpeg', '-s', 'formatOptions', '78', scaled, '--out', out]);
  const h = Math.round((H * w) / W);
  variants.push({ src: outRel, width: w, height: h, bytes: fs.statSync(out).size });
}
fs.rmSync(tmp, { recursive: true, force: true });
const largest = variants[variants.length - 1];
const manifestPath = path.join(ROOT, 'content/media/manifest.json');
const manifest = fs.existsSync(manifestPath) ? readJSON(manifestPath) : {};
manifest[largest.src] = { width: largest.width, height: largest.height, alt: a.alt, caption: a.caption || '', variants: variants.map(({ src, width }) => ({ src, width })), added: new Date().toISOString().slice(0, 10) };
writeJSON(manifestPath, Object.fromEntries(Object.entries(manifest).sort(([x], [y]) => x.localeCompare(y))));
console.log(`Saved ${variants.length} size(s) as ${ext.toUpperCase()}:`);
variants.forEach((v) => console.log(`  ${v.src}  ${v.width}x${v.height}  ${(v.bytes / 1024).toFixed(0)} KB`));
console.log(`\nUse in Markdown:  ![${a.alt}](${largest.src}${a.caption ? ` "${a.caption}"` : ''})`);
console.log(`Use as featured image:  "image": { "src": "${largest.src}", "alt": "${a.alt}" }`);
