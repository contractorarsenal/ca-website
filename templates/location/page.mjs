// Service-area (city) landing page. Every section is driven by city-specific data.
import { esc } from '../../scripts/content/lib/util.mjs';
import { crumbs, crumbSchema, faq, faqSchema, close, included, articleCard, devices, arrow } from '../shared/components.mjs';

export default function location(rec, ctx) {
  const path = `/service-areas/${rec.slug}`;
  const place = `${rec.city}, ${rec.state}`;
  const trail = [['Home', '/'], ['Service Areas', '/service-areas/'], [place, path]];
  const work = (rec.work || []).map((w) => ({ ...w, c: ctx.find('case-study', w.slug) })).filter((w) => w.c && w.c.status === 'published');
  const articles = (rec.relatedArticles && rec.relatedArticles.length ? rec.relatedArticles.map((s) => ctx.find('article', s)) : ['local-contractor-ranking', 'why-contractor-not-showing-on-google-maps', 'website-vs-google-business'].map((s) => ctx.find('article', s))).filter((a) => a && a.status === 'published').slice(0, 3);
  const words = rec.headline.split(' ');
  const h1 = `${esc(words.slice(0, -1).join(' '))} <em>${esc(words.slice(-1)[0])}</em>`;
  const lead = work[0];

  const main = `
<header class="ph ph--loc">
  <div class="wrap ph-split">
    <div>
      ${crumbs(trail.slice(1))}
      <p class="eyebrow">Service area · ${esc(place)}</p>
      <h1 class="ph-title">${h1}</h1>
      <p class="ph-sub">${esc(rec.intro)}</p>
      <div class="hero-actions ph-actions">
        <a href="/demo" class="btn btn-primary" data-cta="demo" data-cta-location="location_hero" data-magnetic>Get My Free Demo <span class="arr" aria-hidden="true">→</span></a>
        <a href="/work" class="btn btn-outline" data-cta="see_work" data-cta-location="location_hero">See Our Work</a>
      </div>
    </div>
    <div class="loc-card" aria-label="${esc(rec.city)} at a glance">
      <p class="loc-card-label">${esc(rec.city)} trades we build for</p>
      <ul class="chips">${rec.trades.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${rec.summary ? `<p class="loc-card-note">${esc(rec.summary)}</p>` : ''}
    </div>
  </div>
</header>

<section class="sec" aria-labelledby="market-title">
  <div class="wrap loc-market">
    <div><p class="eyebrow">The ${esc(rec.city)} market</p><h2 class="sec-title" id="market-title">${esc(rec.marketHeading)}</h2></div>
    <p class="loc-market-text">${esc(rec.market)}</p>
  </div>
</section>

<section class="sec sec--dark" data-light aria-labelledby="search-title">
  <div class="wrap loc-search">
    <div>
      <p class="eyebrow">Search visibility</p>
      <h2 class="sec-title" id="search-title">${esc(rec.searchHeading)}</h2>
      <p class="sec-sub">${esc(rec.searchBody)}</p>
    </div>
    <div class="sdemo" data-sdemo aria-label="Illustration of example ${esc(rec.city)} searches">
      <p class="illus-tag">Illustration · example searches, not rankings</p>
      <div class="sdemo-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span data-sdemo-q>${esc(rec.searchExamples[0])}</span></div>
      <ul class="sdemo-list">${rec.searchExamples.map((q) => `<li data-sdemo-item>${esc(q)}</li>`).join('')}</ul>
      <p class="sdemo-note">${esc(rec.searchNote)}</p>
    </div>
  </div>
  ${rec.aeo ? `<div class="wrap trio">${[['Search', 'seo', '/seo'], ['AI answers', 'aeo', '/ai-search'], ['AI search', 'geo', '/ai-search']].map(([l, k, href]) => rec.aeo[k] ? `<a class="trio-item" href="${href}"><span class="trio-tag">${l}</span><p>${esc(rec.aeo[k])}</p><span class="trio-go">${arrow}</span></a>` : '').join('')}</div>` : ''}
</section>

${included({ note: `Built around your company and the ${rec.city} customers you want to reach.` })}

${work.length ? `<section class="sec" aria-labelledby="work-title">
  <div class="wrap">
    <div class="sec-head sec-head--split"><div><p class="eyebrow">Real work</p><h2 class="sec-title" id="work-title">${esc(rec.workHeading)}</h2></div><p class="sec-sub">${esc(rec.workIntro)}</p></div>
    <div class="loc-work">
      <div class="loc-work-lead">${devices(lead.c.shots, lead.c.domain, { alt: `${lead.c.name} website` })}</div>
      <ol class="loc-work-list">
${work.map((w) => `        <li><a href="/case-studies/${w.c.slug}" data-cta="case_study" data-cta-location="location_work" data-cta-label="${esc(w.c.name)}"><span class="loc-work-name">${esc(w.c.name)}</span><span class="loc-work-meta">${esc(w.c.trade)} · ${esc(w.c.basedIn)}</span><span class="loc-work-note">${esc(w.note)}</span><span class="loc-work-go">Case study ${arrow}</span></a></li>`).join('\n')}
      </ol>
    </div>
  </div>
</section>` : ''}

<section class="sec sec--tint price-strip" aria-label="Pricing">
  <div class="wrap price-strip-in">
    <p class="price-strip-big">From <strong>$297</strong>/mo</p>
    <p>One custom website, built for search, with hosting and support. No setup fee.</p>
    <div class="price-strip-actions"><a href="/pricing" class="btn btn-outline" data-cta="pricing" data-cta-location="location_pricing">Compare plans</a><a href="/demo" class="btn btn-primary" data-cta="demo" data-cta-location="location_pricing">Get My Free Demo</a></div>
  </div>
</section>

${faq(rec.faq, { heading: rec.faqHeading || `${rec.city} contractor website FAQs.`, idp: 'loc-faq' })}

${articles.length ? `<section class="sec sec--tint" aria-labelledby="loc-reading">
  <div class="wrap">
    <div class="sec-head sec-head--split"><div><p class="eyebrow">Growth Library</p><h2 class="sec-title" id="loc-reading">Getting found locally.</h2></div><a class="text-link" href="/resources">All guides →</a></div>
    <div class="lib-grid">${articles.map((a) => articleCard(a, { read: ctx.read(a) })).join('')}</div>
  </div>
</section>` : ''}

${close({ heading: 'See what we would<br>build for <em>your company.</em>', text: 'Free demo, no payment required, no obligation.', location: 'location_final' })}`;

  const schema = [
    { '@context': 'https://schema.org', '@type': 'Service', name: `Contractor Website Design, ${rec.city} ${rec.state}`, serviceType: 'Contractor website design',
      provider: { '@type': 'Organization', name: 'Contractor Arsenal', url: 'https://contractorarsenal.com' }, areaServed: { '@type': 'City', name: place }, description: rec.description, url: ctx.abs(path) },
    crumbSchema(trail, ctx.abs), faqSchema(rec.faq),
  ].filter(Boolean);
  return { title: `${rec.title} | Contractor Arsenal`, description: rec.description, path, main, schema };
}
