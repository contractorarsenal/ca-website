// CA Markdown: a deliberately small, safe Markdown dialect for content records.
// Raw HTML is never passed through: every "<" in content is escaped. Links are
// limited to https, mailto, tel, site-relative paths and #anchors.
//
// Blocks:  ## Heading {#optional-id}   ### Subheading   paragraphs   - lists   1. lists   > quotes
//          ![alt text](/assets/media/file.webp "Optional caption")   (alone on a line)
//          :::callout ... :::   :::next ... :::   :::diagram ... :::   :::compare (### Column + list) ... :::
// Inline:  **bold**  *italic*  `code`  [text](url)
import { esc, slugify } from './util.mjs';

export function safeHref(u) {
  const s = String(u || '').trim();
  if (/^(https:\/\/|http:\/\/|mailto:|tel:)/i.test(s)) return /^(javascript|data|vbscript):/i.test(s) ? null : s;
  if (/^(\/|#|[a-z0-9-]+(#[a-z0-9-]+)?$|\.\.\/)/i.test(s) && !/^\/\//.test(s)) return s;
  return null;
}

function inline(src, issues) {
  let s = esc(src);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) => {
    const raw = url.replace(/&amp;/g, '&');
    const href = safeHref(raw);
    if (!href) { issues.push(`unsafe or unsupported link removed: ${raw}`); return text; }
    const ext = /^https?:\/\//i.test(href) && !/^https:\/\/contractorarsenal\.com/i.test(href);
    return `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${text}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s;
}

export function renderMarkdown(md, { media = {}, issues = [] } = {}) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [], toc = [], usedIds = new Set();
  let i = 0;
  const uid = (base) => { let id = base || 'section', n = 2; while (usedIds.has(id)) id = `${base}-${n++}`; usedIds.add(id); return id; };

  function blocks(stop) {
    const html = [];
    while (i < lines.length) {
      const line = lines[i];
      if (stop && stop(line)) break;
      if (!line.trim()) { i++; continue; }
      let m;
      if (/^<\/?[a-z!]/i.test(line.trim())) issues.push(`raw HTML is not allowed and was escaped (line ${i + 1})`);
      if ((m = line.match(/^:::(callout|next|diagram|compare)\s*$/))) {
        const kind = m[1]; i++;
        if (kind === 'diagram') {
          const rows = [];
          while (i < lines.length && lines[i].trim() !== ':::') rows.push(esc(lines[i++]));
          i++; html.push(`<pre class="art-diagram" aria-label="Diagram">${rows.join('\n')}</pre>`); continue;
        }
        if (kind === 'compare') {
          const raw = [];
          while (i < lines.length && lines[i].trim() !== ':::') raw.push(lines[i++]);
          i++;
          const cols = [];
          for (const l of raw) { const h = l.match(/^###\s+(.+)$/); if (h) cols.push({ title: h[1], lines: [] }); else if (cols.length) cols[cols.length - 1].lines.push(l); }
          if (cols.length < 2) issues.push(':::compare needs at least two "### Column" headings');
          html.push(`<div class="art-compare">${cols.map((c) => `<div class="art-compare-col"><h3>${inline(c.title, issues)}</h3>${renderMarkdown(c.lines.join('\n'), { media, issues }).html}</div>`).join('')}</div>`);
          continue;
        }
        const inner = blocks((l) => l.trim() === ':::'); i++;
        html.push(`<div class="art-callout${kind === 'next' ? ' art-next' : ''}">${inner}</div>`);
        continue;
      }
      if ((m = line.match(/^(#{2,3})\s+(.+?)(?:\s+\{#([a-z0-9-]+)\})?\s*$/))) {
        const level = m[1].length, text = m[2];
        const id = uid(m[3] || slugify(text));
        if (level === 2) toc.push({ id, text: text.replace(/[*`]/g, '') });
        html.push(`<h${level} id="${id}">${inline(text, issues)}</h${level}>`); i++; continue;
      }
      if (/^#\s/.test(line)) { issues.push('H1 headings are not allowed in the body; the title is the H1'); i++; continue; }
      if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/))) {
        const [, alt, src, cap] = m; i++;
        if (!alt.trim()) issues.push(`image is missing alt text: ${src}`);
        if (!/^\/assets\/[a-z0-9/._-]+\.(webp|jpg|jpeg|png|avif)$/i.test(src)) { issues.push(`image path not allowed: ${src}`); continue; }
        const meta = media[src] || {};
        if (!meta.width) issues.push(`image not registered in the media manifest (run media.mjs): ${src}`);
        const dims = meta.width ? ` width="${meta.width}" height="${meta.height}"` : '';
        html.push(`<figure class="art-figure"><img src="${esc(src)}" alt="${esc(alt)}"${dims} loading="lazy" decoding="async">${cap ? `<figcaption>${inline(cap, issues)}</figcaption>` : ''}</figure>`);
        continue;
      }
      if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
        const ordered = /^\d+\./.test(line), items = [];
        while (i < lines.length && (ordered ? /^\d+\.\s+/ : /^[-*]\s+/).test(lines[i])) items.push(inline(lines[i++].replace(/^([-*]|\d+\.)\s+/, ''), issues));
        html.push(`<${ordered ? 'ol' : 'ul'}>${items.map((t) => `<li>${t}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
      }
      if (/^>\s?/.test(line)) {
        const q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
        html.push(`<blockquote><p>${inline(q.join(' '), issues)}</p></blockquote>`); continue;
      }
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|[-*]\s|\d+\.\s|>|:::|!\[)/.test(lines[i]) && !(stop && stop(lines[i]))) para.push(lines[i++].trim());
      if (para.length) html.push(`<p>${inline(para.join(' '), issues)}</p>`); else i++;
    }
    return html.join('\n');
  }
  out.push(blocks());
  return { html: out.join('\n'), toc, issues };
}

export function plainText(md) {
  return String(md || '').replace(/:::\w*|[#>*`]|!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\{#[^}]+\}/g, '');
}
