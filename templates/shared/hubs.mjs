// Generated blocks inside hand-built hub pages (between <!-- CA:GEN name --> markers).
import { esc } from '../../scripts/content/lib/util.mjs';
import { CATEGORIES } from '../../scripts/content/lib/validate.mjs';
import { articleCard, arrow } from './components.mjs';

const CAT_DESC = {
  websites: 'Build a site that explains what you do, earns trust, and makes contacting you easy.',
  'search-visibility': 'How contractors get found in Google search, AI answers, and AI chat tools.',
  'google-business': 'Your Google Business Profile and your website should work together, not compete.',
  leads: "Traffic doesn't matter if visitors can't figure out how to reach you.",
  'google-ads': 'Whether paid search is worth it, and how the programs actually work.',
  'trade-guides': 'Practical, trade-specific checklists for getting your website right.',
};

// Topic filters (SEO / AEO / GEO / Local) for a category whose guides carry
// at least two of those tags. Filtering itself is main.js ([data-tag-filter]).
const TOPICS = [['seo', 'SEO'], ['aeo', 'AEO'], ['geo', 'GEO'], ['local', 'Local']];
function topicChips(list, cat) {
  const present = TOPICS.filter(([k]) => list.some((a) => (a.tags || []).includes(k)));
  if (present.length < 2) return '';
  return `<div class="lib-tags res-tag-filter" role="group" aria-label="Filter ${esc(CATEGORIES[cat])} guides by topic" data-tag-filter><button type="button" class="res-tag-pill active" aria-pressed="true" data-tag-filter-btn data-tag="all">All</button>${present.map(([k, l]) => `<button type="button" class="res-tag-pill" aria-pressed="false" data-tag-filter-btn data-tag="${k}">${l}</button>`).join('')}</div>`;
}

export function hubBlocks(ctx, pub) {
  const arts = pub.filter((r) => r._type === 'article').sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));
  const cases = pub.filter((r) => r._type === 'case-study').sort((a, b) => (a.order || 99) - (b.order || 99));
  const locs = pub.filter((r) => r._type === 'location').sort((a, b) => (a.order || 99) - (b.order || 99));
  const inds = pub.filter((r) => r._type === 'industry').sort((a, b) => a.trade.localeCompare(b.trade));
  const featured = arts.filter((a) => a.featured);
  const lead = featured[0] || arts[0];

  const libraryFeatured = lead ? `<a class="lib-lead" href="/resources/${lead.slug}" data-cta="article" data-cta-location="library_lead" data-cta-label="${lead.slug}">
  <span class="lib-lead-kicker"><span>Start here</span><span>${esc(CATEGORIES[lead.category])}</span><span>${ctx.read(lead)} min read</span></span>
  <span class="lib-lead-title">${esc(lead.title)}</span>
  <span class="lib-lead-desc">${esc(lead.description)}</span>
  <span class="lib-lead-go">Read the guide ${arrow}</span>
</a>
<div class="lib-grid lib-grid--start">${featured.slice(1, 7).map((a) => articleCard(a, { read: ctx.read(a) })).join('')}</div>` : '';

  const library = Object.keys(CATEGORIES).map((cat) => {
    const list = arts.filter((a) => a.category === cat);
    if (!list.length) return '';
    return `<section class="lib-cat" id="${cat}" data-res-cat aria-labelledby="cat-${cat}">
  <div class="lib-cat-head"><h2 class="lib-cat-title" id="cat-${cat}">${esc(CATEGORIES[cat])}</h2><p>${esc(CAT_DESC[cat])}</p><span class="lib-cat-count">${list.length} guide${list.length === 1 ? '' : 's'}</span>${topicChips(list, cat)}</div>
  <ol class="lib-rows">
${list.map((a) => `    <li><a href="/resources/${a.slug}" class="lib-row" data-res-row data-tags="${esc((a.tags || []).join(' '))}" data-keywords="${esc(a.keywords || '')}"><span class="lib-row-title res-article-title">${esc(a.title)}</span><span class="lib-row-desc res-article-desc">${esc(a.description)}</span><span class="lib-row-meta res-read-time">${ctx.read(a)} min read</span><span class="lib-row-go" aria-hidden="true">${arrow}</span></a></li>`).join('\n')}
  </ol>
</section>`;
  }).join('\n');

  const trades = [...new Map(cases.map((c) => [c.tradeKey, c.tradeKey === 'concrete' ? 'Concrete & paving' : c.tradeKey === 'welding' ? 'Welding' : c.trade])).entries()];
  const work = `<div class="wk-filter" role="group" aria-label="Filter projects by trade" data-wk-filter hidden>
  <button type="button" aria-pressed="true" data-wk="all">All <span>${cases.length}</span></button>
${trades.map(([k, l]) => `  <button type="button" aria-pressed="false" data-wk="${k}">${esc(l)} <span>${cases.filter((c) => c.tradeKey === k).length}</span></button>`).join('\n')}
</div>
<ol class="wk-list" data-wk-list>
${cases.map((c, i) => `  <li class="wk${i % 2 ? ' wk--flip' : ''}" data-wk-item="${c.tradeKey}" style="--client:${esc(c.accent || '#E2453D')}">
    <div class="wk-media dev dev--toggle" data-dev data-view="desktop">
      <div class="dev-switch" role="group" aria-label="${esc(c.name)} preview size"><button type="button" aria-pressed="true" data-dev-btn="desktop">Desktop</button><button type="button" aria-pressed="false" data-dev-btn="mobile">Mobile</button></div>
      <a class="dev-stage" href="/case-studies/${c.slug}" tabindex="-1" aria-hidden="true">
        <span class="dev-desk"><span class="dev-bar"><i></i><i></i><i></i><span>${esc(c.domain)}</span></span><picture><source type="image/webp" srcset="/assets/work/${c.shots}-desktop-640.webp 640w, /assets/work/${c.shots}-desktop-1120.webp 1120w" sizes="(max-width:900px) 92vw, 720px"><img src="/assets/work/${c.shots}-desktop-1120.webp" alt="" width="1120" height="700" ${i < 1 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture></span>
        <span class="dev-phone"><picture><source type="image/webp" srcset="/assets/work/${c.shots}-mobile-240.webp 240w, /assets/work/${c.shots}-mobile.webp 400w" sizes="200px"><img src="/assets/work/${c.shots}-mobile.webp" alt="" width="400" height="865" loading="lazy" decoding="async"></picture></span>
      </a>
    </div>
    <div class="wk-copy">
      <p class="wk-idx">${String(i + 1).padStart(2, '0')} · ${esc(c.trade)}</p>
      <h2 class="wk-name"><a href="/case-studies/${c.slug}" data-cta="case_study" data-cta-location="work_list" data-cta-label="${esc(c.name)}">${esc(c.name)}</a></h2>
      <p class="wk-meta">${esc(c.basedLabel === 'Region' ? c.basedIn : `Based in ${c.basedIn}`)} · Serves ${esc(c.serves)}</p>
      <p class="wk-desc">${esc(c.summary)}</p>
      <ul class="wk-feats">${c.features.slice(0, 3).map((f) => `<li>${esc(f.title)}</li>`).join('')}</ul>
      <div class="wk-links"><a class="btn btn-primary" href="/case-studies/${c.slug}" data-cta="case_study" data-cta-location="work_list" data-cta-label="${esc(c.name)}">View case study <span class="arr" aria-hidden="true">→</span></a><a class="btn btn-outline" href="${esc(c.liveUrl)}" target="_blank" rel="noopener noreferrer" data-cta="live_site" data-cta-location="work_list" data-cta-label="${esc(c.name)}">Live site ↗</a></div>
    </div>
  </li>`).join('\n')}
</ol>`;

  const locations = `<ol class="hub-rows">
${locs.map((l, i) => `  <li><a class="hub-row" href="/service-areas/${l.slug}" data-cta="location" data-cta-location="service_areas_hub" data-cta-label="${esc(l.city)}"><span class="hub-row-num">${String(i + 1).padStart(2, '0')}</span><span class="hub-row-name">${esc(l.city)}, ${esc(l.state)}</span><span class="hub-row-desc">${esc(l.summary || l.intro)}</span><span class="hub-row-go" aria-hidden="true">${arrow}</span></a></li>`).join('\n')}
</ol>`;

  const industries = inds.length ? `<ol class="hub-rows">
${inds.map((d, i) => `  <li><a class="hub-row" href="/industries/${d.slug}"><span class="hub-row-num">${String(i + 1).padStart(2, '0')}</span><span class="hub-row-name">${esc(d.trade)}</span><span class="hub-row-desc">${esc(d.description)}</span><span class="hub-row-go" aria-hidden="true">${arrow}</span></a></li>`).join('\n')}
</ol>` : '<p class="hub-empty">Dedicated trade guides are on the way. Every trade below is one we build for today.</p>';

  return { 'library-featured': libraryFeatured, library, work, locations, industries };
}
