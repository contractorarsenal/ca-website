// Reusable markup for generated pages. Class names map to site.css.
import { esc } from '../../scripts/content/lib/util.mjs';
import { CATEGORIES } from '../../scripts/content/lib/validate.mjs';

export const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

export function crumbs(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([label, href], i) =>
    `<li>${href && i < items.length - 1 ? `<a href="${esc(href)}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}</li>`).join('')}</ol></nav>`;
}
export function crumbSchema(items, abs) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(href) })) };
}

export function sectionHead({ eyebrow, title, sub, center = false, dark = false, id }) {
  return `<div class="sec-head${center ? ' sec-head--center' : ''}">
      ${eyebrow ? `<p class="eyebrow${dark ? '' : ''}">${esc(eyebrow)}</p>` : ''}
      <h2 class="sec-title"${id ? ` id="${id}"` : ''}>${title}</h2>
      ${sub ? `<p class="sec-sub">${esc(sub)}</p>` : ''}
    </div>`;
}

// Desktop + phone frames around real screenshots from assets/work.
export function devices(shot, domain, { alt, priority = false, toggle = false, id } = {}) {
  const d = `/assets/work/${shot}`;
  const load = priority ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<div class="dev${toggle ? ' dev--toggle' : ''}"${id ? ` id="${id}"` : ''} data-dev data-view="both">
  ${toggle ? `<div class="dev-switch" role="group" aria-label="Preview size"><button type="button" aria-pressed="true" data-dev-btn="both">Both</button><button type="button" aria-pressed="false" data-dev-btn="desktop">Desktop</button><button type="button" aria-pressed="false" data-dev-btn="mobile">Mobile</button></div>` : ''}
  <div class="dev-stage">
    <figure class="dev-desk"><div class="dev-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(domain)}</span></div>
      <picture><source type="image/webp" srcset="${d}-desktop-640.webp 640w, ${d}-desktop-1120.webp 1120w" sizes="(max-width:900px) 92vw, 760px"><img src="${d}-desktop-1120.webp" alt="${esc(alt)} on desktop" width="1120" height="700" ${load} decoding="async"></picture></figure>
    <figure class="dev-phone"><picture><source type="image/webp" srcset="${d}-mobile-240.webp 240w, ${d}-mobile.webp 400w" sizes="(max-width:900px) 34vw, 200px"><img src="${d}-mobile.webp" alt="${esc(alt)} on a phone" width="400" height="865" loading="lazy" decoding="async"></picture></figure>
  </div>
  <p class="real-tag"><span class="real-dot" aria-hidden="true"></span>Real client website. Screenshot of the live site.</p>
</div>`;
}

export function faq(items, { heading = 'Questions contractors ask.', eyebrow = 'FAQ', idp = 'faq' } = {}) {
  if (!items || !items.length) return '';
  return `<section class="sec" aria-labelledby="${idp}-title">
  <div class="wrap faq-wrap">
    <div class="section-head"><p class="eyebrow">${esc(eyebrow)}</p><h2 class="sec-title" id="${idp}-title">${esc(heading)}</h2></div>
    <div class="faq-list">
${items.map((f, i) => `      <div class="faq-item">
        <button class="faq-q" type="button" aria-expanded="false" aria-controls="${idp}-a${i}">${esc(f.q)}</button>
        <div class="faq-a" id="${idp}-a${i}"><div class="faq-a-inner">${esc(f.a)}</div></div>
      </div>`).join('\n')}
    </div>
  </div>
</section>`;
}
export function faqSchema(items) {
  return items && items.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null;
}

export function close({ heading = 'See what your website<br>could <em>look like.</em>', text = 'We build a free demo around your real company, services, and market. No payment and no obligation.', button = 'Get My Free Demo', location = 'page_close', secondary = ['See Our Work', '/work'] } = {}) {
  return `<section class="close" data-light aria-label="Get started">
  <div class="wrap">
    <p class="close-kicker"><span>Free demo</span><span>No setup fee</span><span>Launch within 48 hours of approval</span></p>
    <h2>${heading}</h2>
    <p>${esc(text)}</p>
    <div class="hero-actions">
      <a href="/demo" class="btn btn-accent" data-cta="demo" data-cta-location="${esc(location)}" data-magnetic>${esc(button)} <span class="arr" aria-hidden="true">→</span></a>
      ${secondary ? `<a href="${esc(secondary[1])}" class="btn btn-ghost-dark" data-cta="secondary" data-cta-location="${esc(location)}">${esc(secondary[0])}</a>` : ''}
    </div>
  </div>
</section>`;
}

export function inlineCta({ title = 'Want this built for you?', text = 'We build a free demo around your real company before you commit.', location = 'inline' } = {}) {
  return `<aside class="cta-band" aria-label="Free demo">
  <div><p class="cta-band-title">${esc(title)}</p><p>${esc(text)}</p></div>
  <a href="/demo" class="btn btn-primary" data-cta="demo" data-cta-location="${esc(location)}">Get My Free Demo <span class="arr" aria-hidden="true">→</span></a>
</aside>`;
}

export function articleCard(a, { read } = {}) {
  return `<a class="lib-card" href="/resources/${a.slug}" data-cta="article" data-cta-location="related" data-cta-label="${esc(a.slug)}">
    <span class="lib-card-cat">${esc(CATEGORIES[a.category] || '')}</span>
    <span class="lib-card-title">${esc(a.title)}</span>
    <span class="lib-card-desc">${esc(a.description)}</span>
    <span class="lib-card-foot"><span>${read} min read</span><span class="lib-card-go">Read ${arrow}</span></span>
  </a>`;
}

export function projectCard(c, { location = 'related' } = {}) {
  return `<a class="proj-card" href="/case-studies/${c.slug}" data-cta="case_study" data-cta-location="${esc(location)}" data-cta-label="${esc(c.name)}">
    <span class="proj-card-shot"><img src="/assets/work/${c.shots}-desktop-640.webp" alt="${esc(c.name)} website built by Contractor Arsenal" width="640" height="400" loading="lazy" decoding="async"></span>
    <span class="proj-card-body"><span class="proj-card-name">${esc(c.name)}</span><span class="proj-card-meta">${esc(c.trade)} · ${esc(c.basedIn)}</span></span>
    <span class="proj-card-go">${arrow}</span>
  </a>`;
}

export const INCLUDED = [
  ['Custom website', 'Designed around your company, your services and your market. No shared template.'],
  ['Built for search', 'A page for each core service and area, clean structure, and clear business details.'],
  ['Lead capture', 'Click-to-call on every page and a short estimate form that goes straight to you.'],
  ['Hosting and security', 'Fast hosting, SSL, and uptime handled for you.'],
  ['Updates', 'Need something changed? Send it over and we handle it.'],
  ['Real support', 'Talk to an actual person when you need help.'],
];
export function included({ eyebrow = "What's included", title = 'Everything a contractor<br>website needs.', note } = {}) {
  return `<section class="sec sec--tint">
  <div class="wrap">
    ${sectionHead({ eyebrow, title, sub: note })}
    <ol class="inc-grid">
${INCLUDED.map(([t, d], i) => `      <li class="inc-item" data-rv style="--rv-d:${(i % 3) * 0.06}s"><span class="inc-num">${String(i + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n')}
    </ol>
    <p class="inc-foot"><span>Websites start at <strong>$297/mo</strong>. No setup fee.</span><a href="/pricing" data-cta="pricing" data-cta-location="included">See pricing →</a></p>
  </div>
</section>`;
}
