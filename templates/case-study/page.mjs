// Case study: a project presentation built only from verified facts in the record.
import { esc } from '../../scripts/content/lib/util.mjs';
import { crumbs, crumbSchema, devices, close, projectCard, arrow } from '../shared/components.mjs';

export default function caseStudy(rec, ctx) {
  const path = `/case-studies/${rec.slug}`;
  const trail = [['Home', '/'], ['Work', '/work'], [rec.name, path]];
  const flip = (rec.order || 1) % 2 === 0;
  const related = (rec.relatedProjects || []).map((s) => ctx.find('case-study', s)).filter((c) => c && c.status === 'published');
  const story = [['The business', rec.background], ['The challenge', rec.challenge], ['Our approach', rec.approach]].filter(([, t]) => t && t.trim());
  const results = (rec.results || []).filter((r) => r.verified && r.source);
  const pages = rec.pages || [];
  const tree = pages.map((p, i) => `<li data-rv style="--rv-d:${(i * 0.05).toFixed(2)}s"><span class="tree-branch" aria-hidden="true">${i === pages.length - 1 ? '└──' : '├──'}</span>${esc(p)}</li>`).join('');

  const main = `
<header class="cs-hero${flip ? ' cs-hero--flip' : ''}" style="--client:${esc(rec.accent || '#E2453D')}" data-light>
  <div class="wrap cs-hero-in">
    <div class="cs-hero-copy">
      ${crumbs(trail.slice(1))}
      <p class="cs-kicker"><span>Case study</span><span>${esc(rec.tradeLabel || rec.trade)}</span></p>
      <h1 class="cs-title">${esc(rec.name)}</h1>
      <p class="cs-summary">${esc(rec.summary)}</p>
      <div class="hero-actions cs-actions">
        <a href="${esc(rec.liveUrl)}" class="btn btn-accent" target="_blank" rel="noopener noreferrer" data-cta="live_site" data-cta-location="case_study_hero" data-cta-label="${esc(rec.name)}">Visit the live site <span class="arr" aria-hidden="true">↗</span></a>
        <a href="/demo" class="btn btn-ghost-dark" data-cta="demo" data-cta-location="case_study_hero">${esc(rec.demoLabel || 'Get My Free Demo →')}</a>
      </div>
    </div>
    <dl class="cs-facts">
      <div><dt>Trade</dt><dd>${esc(rec.trade)}</dd></div>
      <div><dt>${esc(rec.basedLabel || 'Based in')}</dt><dd>${esc(rec.basedIn)}</dd></div>
      <div><dt>Serves</dt><dd>${esc(rec.serves)}</dd></div>
      <div><dt>Live site</dt><dd><a href="${esc(rec.liveUrl)}" target="_blank" rel="noopener noreferrer">${esc(rec.domain)}</a></dd></div>
    </dl>
  </div>
</header>

<section class="cs-show" aria-label="${esc(rec.name)} website preview">
  <div class="wrap">
    ${devices(rec.shots, rec.domain, { alt: `${rec.name} website`, priority: true, toggle: true })}
    ${rec.palette ? `<div class="cs-palette"><p>Colors sampled from the live site</p><ul>${rec.palette.map((c) => `<li><i style="background:${esc(c)}"></i><span>${esc(c)}</span></li>`).join('')}</ul></div>` : ''}
  </div>
</section>

${story.length ? `<section class="sec"><div class="wrap cs-story">${story.map(([h, t]) => `<div data-rv><h2 class="cs-story-h">${h}</h2><p>${esc(t)}</p></div>`).join('')}</div></section>` : ''}

<section class="sec" aria-labelledby="built-title">
  <div class="wrap">
    <div class="sec-head sec-head--split">
      <div><p class="eyebrow">${esc(rec.builtEyebrow || 'What we built')}</p><h2 class="sec-title" id="built-title">${esc(rec.builtHeading)}</h2></div>
      <p class="sec-sub">${esc(rec.builtIntro || 'Everything on this list is live on the site today.')}</p>
    </div>
    <ol class="erows${flip ? ' erows--flip' : ''}">
${rec.features.map((f, i) => `      <li class="erow" data-rv><span class="erow-num">${String(i + 1).padStart(2, '0')}</span><h3 class="erow-title">${esc(f.title)}</h3><p class="erow-text">${esc(f.text)}</p></li>`).join('\n')}
    </ol>
  </div>
</section>

${pages.length ? `<section class="sec sec--dark cs-map" data-light aria-labelledby="map-title">
  <div class="wrap cs-map-in">
    <div>
      <p class="eyebrow">${esc(rec.structureEyebrow || 'Site structure')}</p>
      <h2 class="sec-title" id="map-title">${esc(rec.structureHeading)}</h2>
      <p class="sec-sub">${esc(rec.structureIntro)}</p>
      <a href="/seo" class="text-link" data-cta="search_visibility" data-cta-location="case_study_structure">How search visibility works →</a>
    </div>
    <div class="tree" aria-label="Site map">
      <p class="tree-root">${esc(rec.domain)}</p>
      <ul>${tree}</ul>
    </div>
  </div>
</section>` : ''}

<section class="sec sec--tint" aria-labelledby="svc-title">
  <div class="wrap cs-svc">
    <div><p class="eyebrow">Services provided</p><h2 class="sec-title" id="svc-title">What we handled.</h2></div>
    <ul class="cs-svc-list">${rec.services.map((s) => `<li><a href="${esc(s.href)}" data-cta="service" data-cta-location="case_study_services">${esc(s.label)} ${arrow}</a></li>`).join('')}</ul>
  </div>
  ${results.length ? `<div class="wrap cs-results"><h2 class="sec-title">Verified results.</h2><dl>${results.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd><p class="cs-src">Source: ${esc(r.source)}</p></div>`).join('')}</dl></div>` : ''}
</section>

${related.length ? `<section class="sec" aria-labelledby="more-work">
  <div class="wrap">
    <div class="sec-head sec-head--split"><div><p class="eyebrow">More work</p><h2 class="sec-title" id="more-work">Related projects.</h2></div><a class="text-link" href="/work" data-cta="all_work" data-cta-location="case_study_related">See all our work →</a></div>
    <div class="proj-grid">${related.map((c) => projectCard(c, { location: 'case_study_related' })).join('')}</div>
  </div>
</section>` : ''}

${close({ heading: 'Want a site like this<br>for <em>your company?</em>', text: 'We build a demo around your real company, services, and market before you commit.', button: (rec.demoLabel || 'Get My Free Demo').replace(/\s*→$/, ''), location: 'case_study_final', secondary: ['See All Work', '/work'] })}`;

  const schema = [
    crumbSchema(trail, ctx.abs),
    { '@context': 'https://schema.org', '@type': 'CreativeWork', name: `${rec.name} website`, about: { '@type': 'LocalBusiness', name: rec.name, url: rec.liveUrl, areaServed: rec.serves },
      creator: { '@type': 'Organization', name: 'Contractor Arsenal', url: 'https://contractorarsenal.com' }, url: ctx.abs(path), image: ctx.abs(`/assets/work/${rec.shots}-desktop-1120.webp`) },
  ];
  return { title: `${rec.seoTitle || `${rec.name} Website Case Study`} | Contractor Arsenal`, description: rec.description, path, main, schema, ogImage: ctx.abs(`/assets/work/${rec.shots}-desktop-1120.webp`) };
}
