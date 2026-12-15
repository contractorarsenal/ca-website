// Industry (trade) landing page, e.g. /industries/roofing-contractor-websites.
import { esc } from '../../scripts/content/lib/util.mjs';
import { crumbs, crumbSchema, faq, faqSchema, close, included, articleCard, projectCard, sectionHead, devices } from '../shared/components.mjs';

export default function industry(rec, ctx) {
  const path = `/industries/${rec.slug}`;
  const trail = [['Home', '/'], ['Industries', '/industries'], [rec.trade, path]];
  const work = ctx.records('case-study').filter((c) => c.status === 'published' && (rec.work ? rec.work.includes(c.slug) : c.tradeKey === rec.tradeKey));
  const articles = (rec.relatedArticles || []).map((s) => ctx.find('article', s)).filter((a) => a && a.status === 'published').slice(0, 3);
  const main = `
<header class="ph ph--ind">
  <div class="wrap">
    ${crumbs(trail.slice(1))}
    <p class="eyebrow">Industries · ${esc(rec.trade)}</p>
    <h1 class="ph-title">${esc(rec.headline)}</h1>
    <p class="ph-sub">${esc(rec.intro)}</p>
    <div class="hero-actions ph-actions">
      <a href="/demo" class="btn btn-primary" data-cta="demo" data-cta-location="industry_hero" data-magnetic>${esc(rec.demoLabel || 'Get My Free Demo')} <span class="arr" aria-hidden="true">→</span></a>
      <a href="#ind-work" class="btn btn-outline">See ${esc(rec.trade.toLowerCase())} work</a>
    </div>
  </div>
</header>

<section class="sec" aria-labelledby="needs-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'What customers need', title: esc(rec.needsHeading || `What ${rec.trade.toLowerCase()} customers look for.`), id: 'needs-title' })}
    <ol class="erows">
${rec.needs.map((n, i) => `      <li class="erow" data-rv><span class="erow-num">${String(i + 1).padStart(2, '0')}</span><h3 class="erow-title">${esc(n.title)}</h3><p class="erow-text">${esc(n.text)}</p></li>`).join('\n')}
    </ol>
  </div>
</section>

${work.length ? `<section class="sec sec--tint" id="ind-work" aria-labelledby="ind-work-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Real work', title: `${esc(rec.trade)} websites we built.`, id: 'ind-work-title' })}
    ${devices(work[0].shots, work[0].domain, { alt: `${work[0].name} website` })}
    <div class="proj-grid">${work.map((c) => projectCard(c, { location: 'industry_work' })).join('')}</div>
  </div>
</section>` : ''}

${included({ note: rec.includedNote })}
${faq(rec.faq, { heading: `${rec.trade} website questions.`, idp: 'ind-faq' })}
${articles.length ? `<section class="sec sec--tint"><div class="wrap">${sectionHead({ eyebrow: 'Growth Library', title: 'Guides for your trade.' })}<div class="lib-grid">${articles.map((a) => articleCard(a, { read: ctx.read(a) })).join('')}</div></div></section>` : ''}
${close({ location: 'industry_final', button: rec.demoLabel || 'Get My Free Demo' })}`;
  const schema = [crumbSchema(trail, ctx.abs), faqSchema(rec.faq),
    { '@context': 'https://schema.org', '@type': 'Service', name: rec.title, serviceType: `${rec.trade} contractor website design`, provider: { '@type': 'Organization', name: 'Contractor Arsenal', url: 'https://contractorarsenal.com' }, url: ctx.abs(path), description: rec.description }].filter(Boolean);
  return { title: `${rec.seoTitle || rec.title} | Contractor Arsenal`, description: rec.description, path, main, schema };
}
