// Growth Library article page.
import { esc, monthYear } from '../../scripts/content/lib/util.mjs';
import { CATEGORIES, SERVICE_PAGES } from '../../scripts/content/lib/validate.mjs';
import { crumbs, crumbSchema, faq, faqSchema, close, inlineCta, articleCard, arrow } from '../shared/components.mjs';

const CAT_SERVICE = { websites: '/services', 'search-visibility': '/seo', 'google-business': '/google-business', leads: '/lead-capture', 'google-ads': '/lead-capture', 'trade-guides': '/services' };

export default function article(rec, ctx) {
  const { html, toc } = ctx.md(rec.body);
  const cat = CATEGORIES[rec.category];
  const author = ctx.author(rec.author);
  const read = ctx.read(rec);
  const related = ctx.relatedArticles(rec, 3);
  const services = (rec.relatedServices && rec.relatedServices.length ? rec.relatedServices : [CAT_SERVICE[rec.category]]).filter(Boolean);
  const showToc = rec.toc !== false && toc.length >= 3;
  const path = `/resources/${rec.slug}`;
  const trail = [['Home', '/'], ['Growth Library', '/resources'], [cat, `/resources#${rec.category}`], [rec.title, path]];

  // A contextual demo prompt partway through longer guides.
  let body = html;
  if (toc.length >= 5) {
    const mid = toc[Math.floor(toc.length / 2)];
    body = body.replace(`<h2 id="${mid.id}">`, `${inlineCta({ title: 'Want a site that does this for you?', text: 'We build a free demo around your real company, services, and market.', location: 'article_inline' })}\n<h2 id="${mid.id}">`);
  }
  const img = rec.image ? ctx.image(rec.image, { sizes: '(max-width:900px) 92vw, 1080px', priority: true }) : '';
  const tocList = toc.map((t, i) => `<li><a href="#${t.id}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(t.text)}</a></li>`).join('');

  const main = `
<article class="art" data-cat="${rec.category}">
  <header class="ph ph--art">
    <div class="wrap">
      ${crumbs(trail.slice(1))}
      <p class="ph-meta"><a class="ph-cat" href="/resources#${rec.category}">${esc(cat)}</a><span>${read} min read</span><span>Updated <time datetime="${rec.updated}">${monthYear(rec.updated)}</time></span></p>
      <h1 class="ph-title ph-title--art">${esc(rec.title)}</h1>
      <p class="ph-sub">${esc(rec.intro)}</p>
      <p class="art-byline">By ${esc(author.name)} · Published <time datetime="${rec.published}">${monthYear(rec.published)}</time></p>
    </div>
    ${img ? `<div class="wrap art-hero-img">${img}</div>` : ''}
  </header>

  <div class="wrap art-layout${showToc ? '' : ' art-layout--solo'}">
    ${showToc ? `<aside class="art-toc" aria-label="In this guide">
      <p class="art-toc-label">In this guide</p>
      <ol>${tocList}</ol>
      <a class="art-toc-cta" href="/demo" data-cta="demo" data-cta-location="article_toc">Get My Free Demo ${arrow}</a>
    </aside>` : ''}
    <div class="art-main">
      ${showToc ? `<details class="art-toc-m"><summary>On this page</summary><ol>${tocList}</ol></details>` : ''}
      <div class="prose">
${body}
      </div>
      <aside class="art-svc" aria-label="Related services">
        <p class="art-svc-label">Related services</p>
        <div class="art-svc-links">${services.map((s) => `<a href="${s}" data-cta="service" data-cta-location="article_services">${esc(SERVICE_PAGES[s])} ${arrow}</a>`).join('')}</div>
      </aside>
    </div>
  </div>
</article>

${faq(rec.faq, { heading: 'Common questions.', idp: 'art-faq' })}

${related.length ? `<section class="sec sec--tint" aria-labelledby="keep-reading">
  <div class="wrap">
    <div class="sec-head sec-head--split"><div><p class="eyebrow">Keep reading</p><h2 class="sec-title" id="keep-reading">Related guides.</h2></div><a class="text-link" href="/resources">Browse the Growth Library →</a></div>
    <div class="lib-grid">${related.map((a) => articleCard(a, { read: ctx.read(a) })).join('')}</div>
  </div>
</section>` : ''}

${close({ location: 'article_final', secondary: ['Back to the Library', '/resources'] })}`;

  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: rec.title, description: rec.description, datePublished: rec.published, dateModified: rec.updated,
      author: { '@type': author.type || 'Organization', name: author.name, url: author.url },
      publisher: { '@type': 'Organization', name: 'Contractor Arsenal', logo: { '@type': 'ImageObject', url: 'https://storage.googleapis.com/msgsndr/kfZT6c91jZcZU6PUztl8/media/69387c0a578cc7a588bf9199.png' } },
      mainEntityOfPage: ctx.abs(path), articleSection: cat, ...(rec.tags && rec.tags.length ? { keywords: rec.tags.join(', ') } : {}),
      ...(rec.image ? { image: ctx.abs(rec.image.src) } : {}) },
    crumbSchema(trail, ctx.abs),
    faqSchema(rec.faq),
  ].filter(Boolean);
  return { title: `${rec.seoTitle || rec.title} | Contractor Arsenal`, description: rec.description, path, main, schema, ogType: 'article', ogImage: rec.image ? ctx.abs(rec.image.src) : null };
}
