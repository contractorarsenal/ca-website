# Release checklist: redesign/interactive-experience

The owner runs every check below by hand. Nothing in this file has been tested by Claude: implementation status and testing status are kept separate on purpose. Tick a box only after checking it yourself on the preview URL.

Preview: https://redesign-interactive-experience-ca-website.web-7f6.workers.dev
Local: `node /Volumes/AI-WORKSPACE/agents/ca-preview/preview.mjs /Volumes/AI-WORKSPACE/agents/ca-website-release-candidate 8911` then http://localhost:8911/

## 1. Homepage
- [ ] Hero headline reads "Websites built to win you more jobs." and the arc drags, wheels sideways and keyboard-navigates.
- [ ] Build story: the Refined Painting outline stays visible through every step.
- [ ] Service rows: real screenshots carry "Real client site"; search, AI and map mocks say "Illustration".
- [ ] Calculator: sliders and plan radios update every figure; the note reads "Hypothetical estimates based on your inputs. Actual results may vary. Figures reflect gross revenue before expenses."
- [ ] Mobile sticky CTA appears after the hero and hides at the closing CTA.

## 2. Navigation and footer (every page)
- [ ] Order: Logo / Work / Services (dropdown) / Pricing / Resources / About / Get a Free Demo.
- [ ] Services dropdown opens on hover and keyboard focus; the five items and "View All Services" (goes to /services#all-services) work.
- [ ] Mobile menu opens, the Services accordion expands, every link works, the menu closes.
- [ ] Current page is highlighted in the nav.
- [ ] Footer: newsletter, four link columns, Service Areas list with all six cities, legal links.
- [ ] Skip link appears on Tab and jumps to the content.

## 3. Portfolio
- [ ] /work: 8 projects, Desktop/Mobile toggles, trade filter (All, Roofing, Painting, Landscaping, Concrete, Welding), "View case study" and "Live site" open the right pages.
- [ ] Every live link opens the real client website in a new tab.
- [ ] All 8 case studies: hero, device toggle, palette, features, site structure, services, related projects, demo CTA.

## 4. Services, pricing, demo
- [ ] /services, /seo, /ai-search, /google-business, /lead-capture: each demo works and is labelled as an illustration or demonstration.
- [ ] Lead capture demo never sends anything (watch the Network tab while submitting it).
- [ ] /pricing: prices $297 / $497 / $997, inclusions and terms match production; calculator maths matches production for the same inputs.
- [ ] Plan buttons link to /demo?plan=... and the demo page preselects that plan.
- [ ] /demo: submit a real test lead; confirm it arrives through the existing routing (Web3Forms/UseBasin/Zap) with every field, plan and attribution.
- [ ] Demo submit button reads "Get My Free Demo"; validation messages appear on empty required fields; the confirmation state shows.

## 5. Other forms
- [ ] Footer newsletter on any page: subscribe with a test address; confirm the Worker + Resend flow.
- [ ] /apply and /arsenal forms submit and arrive as before.

## 6. Content pages
- [ ] /resources: search popover finds articles by title, tag and keyword; arrow keys, Enter and Escape work; category links jump correctly.
- [ ] All 15 articles render, TOC links jump to headings, related guides and related services link correctly.
- [ ] /service-areas/ lists six cities; each city page reads as distinct local copy.
- [ ] /industries renders.

## 7. Analytics and SEO
- [ ] GTM Preview: the container fires on several pages; `cta_click` events fire with cta_id and location.
- [ ] Conversion tracking for the demo form fires as before.
- [ ] View source on a few pages: one canonical, correct title/description, Open Graph tags, JSON-LD.
- [ ] /sitemap.xml lists every public page; /robots.txt and /llms.txt load.
- [ ] Old URLs still redirect (`_redirects`): try a `.html` URL and a retired path.
- [ ] Internal files are NOT served: /CLAUDE.md, /HERMES-CONTENT.md, /content/articles/local-contractor-ranking.json, /scripts/content/build.mjs, /templates/shared/nav.html, /docs/SITE-TRACKER.md should all return 404.

## 8. Accessibility (manual)
- [ ] Keyboard only: every interactive element is reachable, focus is always visible, no traps.
- [ ] Reduced motion (OS setting): no reveal or arc motion, everything visible.
- [ ] JavaScript disabled: every page's content is readable.
- [ ] Zoom 200% and 320px width: no horizontal scrolling.

## 9. Hermes workflow
- [ ] Read HERMES-CONTENT.md and docs/hermes/SETUP.md.
- [ ] On a test branch: `create` an example draft, `preview`, `submit`; confirm it lands on a `content/...` preview branch, not main.
- [ ] `approve` refuses to run with `CA_CONTENT_AGENT=1` set.

## 10. Cloudflare deployment and rollback
- [ ] The preview build for the final commit shows success in GitHub checks.
- [ ] Production deploy happens only after the owner merges into main.
- [ ] Rollback plan: in the Cloudflare dashboard (Workers > ca-website > Deployments) roll back to the previous version, or `git revert` the merge commit on main and push.

## Known blockers and owner decisions
See docs/SITE-TRACKER.md "Known gaps" and the final report.
