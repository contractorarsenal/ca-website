// Service landing page, e.g. /services/website-redesign-for-contractors.
// Sections are Markdown so Hermes can write them; the five core service pages stay hand-built.
import { esc } from '../../scripts/content/lib/util.mjs';
import { crumbs, crumbSchema, faq, faqSchema, close, inlineCta, projectCard, sectionHead } from '../shared/components.mjs';

export default function service(rec, ctx) {
  const path = `/services/${rec.slug}`;
  const trail = [['Home', '/'], ['Services', '/services'], [rec.title, path]];
  const work = (rec.work || []).map((s) => ctx.find('case-study', s)).filter((c) => c && c.status === 'published');
  const main = `
<header class="ph">
  <div class="wrap">
    ${crumbs(trail.slice(1))}
    <p class="eyebrow">Services</p>
    <h1 class="ph-title">${esc(rec.headline)}</h1>
    <p class="ph-sub">${esc(rec.intro)}</p>
    <div class="hero-actions ph-actions"><a href="/demo" class="btn btn-primary" data-cta="demo" data-cta-location="service_hero" data-magnetic>Get My Free Demo <span class="arr" aria-hidden="true">→</span></a><a href="/pricing" class="btn btn-outline">See Pricing</a></div>
  </div>
</header>
${rec.sections.map((s, i) => `<section class="sec${i % 2 ? ' sec--tint' : ''}"><div class="wrap svc-sec">
  ${sectionHead({ eyebrow: s.eyebrow, title: esc(s.heading) })}
  <div class="prose">${ctx.md(s.body).html}</div>
</div></section>${i === 0 ? `<div class="wrap">${inlineCta({ location: 'service_inline' })}</div>` : ''}`).join('\n')}
${work.length ? `<section class="sec"><div class="wrap">${sectionHead({ eyebrow: 'Real work', title: 'Built for contractors like you.' })}<div class="proj-grid">${work.map((c) => projectCard(c)).join('')}</div></div></section>` : ''}
${faq(rec.faq, { idp: 'svc-faq' })}
${close({ location: 'service_final', secondary: ['See Pricing', '/pricing'] })}`;
  const schema = [crumbSchema(trail, ctx.abs), faqSchema(rec.faq),
    { '@context': 'https://schema.org', '@type': 'Service', name: rec.title, provider: { '@type': 'Organization', name: 'Contractor Arsenal', url: 'https://contractorarsenal.com' }, url: ctx.abs(path), description: rec.description }].filter(Boolean);
  return { title: `${rec.seoTitle || rec.title} | Contractor Arsenal`, description: rec.description, path, main, schema };
}
