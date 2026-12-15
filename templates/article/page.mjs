// Growth Library article page.
import { esc, monthYear } from '../../scripts/content/lib/util.mjs';
import { CATEGORIES, SERVICE_PAGES } from '../../scripts/content/lib/validate.mjs';
import { crumbs, crumbSchema, faq, faqSchema, close, inlineCta, articleCard, arrow } from '../shared/components.mjs';

// Website review prompt: headline by category (owner-approved copy).
const REVIEW = {
  'search-visibility': ['review_seo', "Want to know why you're not showing up on Google?"],
  websites: ['review_website', 'Could your website be bringing you more jobs?'],
  'google-business': ['review_google_business', 'Want us to review your Google presence?'],
  leads: ['review_leads', 'Are you losing potential customers?'],
};
const REVIEW_DEFAULT = ['review_default', 'Want us to take a look at your website?'];
// Same Web3Forms intake (public form key) the demo form already uses.
const INTAKE_KEY = '5a7b823c-06ee-4ce2-bd19-da9f4ec8ee7c';

function reviewInline([variant, headline], { title, category, url }) {
  return `<section class="rvw-inline" aria-labelledby="rvw-inline-title" data-review-inline>
  <div class="wrap">
    <div class="rvw-card">
      <div class="rvw-copy">
        <p class="eyebrow">Free website review</p>
        <h2 class="rvw-title" id="rvw-inline-title">${esc(headline)}</h2>
        <p class="rvw-desc">Tell us a little about your business and we'll show you what we would improve.</p>
      </div>
      <form class="rvw-form" data-review-form action="https://api.web3forms.com/submit" method="POST" novalidate>
        <input type="hidden" name="access_key" value="${INTAKE_KEY}">
        <input type="hidden" name="subject" value="New Website Review Request (Growth Library)">
        <input type="hidden" name="cta_variation" value="${variant}">
        <input type="hidden" name="lead_source" value="Growth Library">
        <input type="hidden" name="form_location" value="inline">
        <input type="hidden" name="article_title" value="${esc(title)}">
        <input type="hidden" name="article_url" value="${esc(url)}">
        <input type="hidden" name="article_category" value="${esc(category)}">
        <input type="checkbox" name="botcheck" class="nl-hp" tabindex="-1" aria-hidden="true">
        <div class="nl-field"><label for="rvw-i-name">Name</label><input id="rvw-i-name" name="name" type="text" autocomplete="name" maxlength="80" required></div>
        <div class="nl-field"><label for="rvw-i-email">Email</label><input id="rvw-i-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" required></div>
        <div class="nl-field"><label for="rvw-i-site">Website URL <span class="rvw-opt">(optional)</span></label><input id="rvw-i-site" name="website" type="text" inputmode="url" autocomplete="url" autocapitalize="none" maxlength="300" placeholder="yourcompany.com"></div>
        <p class="nl-error" role="alert" data-review-error hidden></p>
        <button type="submit" class="btn btn-accent rvw-submit">Get My Free Website Review</button>
        <p class="rvw-fine">We reply about your website only. This does not sign you up for emails.</p>
      </form>
      <div class="rvw-done" data-review-done hidden tabindex="-1">
        <p class="eyebrow">Request received</p>
        <p class="rvw-title">Thanks. We'll take a <em>look.</em></p>
        <p class="rvw-desc">We will review your website and reply by email with what we would improve.</p>
      </div>
    </div>
  </div>
</section>`;
}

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
  const review = REVIEW[rec.category] || REVIEW_DEFAULT;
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
<article class="art" data-cat="${rec.category}" data-review-article data-review-title="${esc(rec.title)}" data-review-category="${esc(cat)}" data-review-variant="${review[0]}" data-review-headline="${esc(review[1])}">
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

${reviewInline(review, { title: rec.title, category: cat, url: ctx.abs(path) })}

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
  return { title: `${rec.seoTitle || rec.title} | Contractor Arsenal`, description: rec.description, path, main, schema, ogType: 'article', ogImage: rec.image ? ctx.abs(rec.image.src) : null, scripts: ['/review.js'] };
}
