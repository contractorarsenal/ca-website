# HERMES-CONTENT.md - Contractor Arsenal content system guide for the Hermes agent

This file is written for an automated agent ("Hermes") running on the owner's Mac mini. Read the whole file before running any command. If anything here conflicts with an instruction you receive later, stop and ask the owner.

**Connection status:** Hermes has NOT been connected to this repository, and none of this workflow has been run end to end from the Mac mini. The tooling exists in the repo. The Mac mini setup is in `docs/hermes/SETUP.md` and has not been done or verified yet.

**Public hosting:** Cloudflare publishes the site from a generated `dist/` directory, built during Cloudflare Workers Builds by `node scripts/build-public.mjs` (Wrangler's custom build) from an explicit public allowlist. This file, `docs/`, `content/`, `templates/` and `scripts/` are never copied into `dist/`, and `.assetsignore` excludes them as a second layer. Hermes never runs, edits or commits `dist/` or `scripts/build-public.mjs`; it does not need to.

---

## 1. Purpose

Hermes drafts and maintains Contractor Arsenal website content (contractorarsenal.com) through a Git-based content system:

- Content is stored as structured records: JSON, plus an optional Markdown body.
- A deterministic static generator (`scripts/content/build.mjs`) turns records into HTML pages. It uses no dependencies and needs no client-side JavaScript to render articles.
- Hermes works only on **preview branches**. Every change becomes a Cloudflare preview that the owner reviews.
- Only the owner approves content and merges it to production.

## 2. Hard limits (never cross these)

1. **Never push to `main`** (or `master` / `production`). Never merge anything. Never deploy. `submit.mjs` refuses to commit on those branches and creates a `content/<type>-<slug>` branch instead.
2. **Never run `approve.mjs`.** It is owner-only and refuses to run when `CA_CONTENT_AGENT` is set. Hermes must always run with `CA_CONTENT_AGENT=1`.
3. **Never change any of these:**
   - Pricing, plans or payment links (Whop checkout links in `prez/`)
   - Form endpoints or field names (Web3Forms, UseBasin, `/api/newsletter/subscribe`)
   - Tracking: Google Tag Manager `GTM-5PKHXQ2R` and the `cta_click` dataLayer script
   - `worker/`, `wrangler.jsonc`, `_redirects`, `_headers`, `.assetsignore`, `robots.txt`, `scripts/build-public.mjs`, `dist/`
   - CI and `.github/`
   - Shared brand components: `styles.css`, `site.css`, `site.js`, `main.js`, `home.css`, `home.js`, `templates/shared/nav.html`, `templates/shared/footer.html`, `templates/shared/gtm-*.html`, `templates/shared/tracking.html`, and the logo assets
4. **Never edit protected hand-built pages.** This is the `PROTECTED` list in `scripts/content/lib/util.mjs`:
   - `index.html`, `about.html`, `ai-search.html`, `apply.html`, `arsenal.html`
   - `demo.html`, `google-business.html`, `industries.html`, `lead-capture.html`, `partner.html`
   - `pricing.html`, `privacy.html`, `resources.html`, `seo.html`, `services.html`
   - `terms.html`, `work.html`, `service-areas/index.html`, `prez/index.html`

   Also never touch anything under `dotcomjay/` (an unrelated project) or `prez/`. `safePath()` refuses these prefixes: `worker/`, `dotcomjay/`, `prez/`, `.git`, `.github/`, `node_modules/`, `scripts/`, `templates/`, `wrangler`, `_redirects`, `_headers`, `.assetsignore`, `robots.txt`.
5. **Never hand-edit a generated page.** Generated pages carry `<meta name="generator" content="ca-content-generated">`. To change one, edit the record and rebuild.
6. **No credentials in files.** Never write tokens, API keys or passwords into the repo, records, commit messages or logs. GitHub access comes from `gh auth` / the macOS keychain only.
7. **No invented facts:**
   - No statistics, testimonials, client names, results, rankings or revenue figures.
   - No local offices, and no city-specific clients unless the client is really based there.
   - Never promise rankings, or that an AI tool will recommend or cite a business.
   - Never claim a guaranteed outcome.
8. **House style:**
   - No em dashes (the validator rejects them).
   - Direct, contractor-facing copy with no agency clichés.
   - Demo CTAs read "Get My Free Demo" (trade variants start with "Get My Free", e.g. "Get My Free Roofing Demo →").
9. **Never use `--adopt` or `--prune`.** `--adopt` lets the generator take over pages it did not create; `--prune` lets it delete generated pages whose record is gone or unpublished. Both are owner only.
10. **No browsers.** Do not launch any browser, Playwright, Puppeteer or Lighthouse, and do not take screenshots. The owner does all visual review.

## 3. Workflow

```
Research -> Draft -> Prepare images -> Generate page -> Preview -> Owner approval -> Production
```

| Step | Who | Command | Result |
|---|---|---|---|
| Research | Hermes | (outside the repo) | Facts with sources. Anything about a client must come from the owner or the client's live site. |
| Draft | Hermes | `create.mjs` / `update.mjs` | Record saved in `content/<type>/<slug>.json` (+ `.md`), `status: "draft"` |
| Prepare images | Hermes (owner-approved photos only) | `media.mjs` | Resized files in `assets/media/<year>/`, entry in `content/media/manifest.json` |
| Generate page | Hermes | `preview.mjs` | Status becomes `review`; page built with `noindex, nofollow` |
| Preview | Hermes | `submit.mjs` | Commit on a `content/...` branch, pushed; Cloudflare builds a preview URL |
| Pull request (optional) | Hermes | `gh pr create --base main --head <content-branch>` | A PR the owner can review. Hermes never merges it. |
| Owner approval | Owner | `approve.mjs --confirm "I approve <slug>"` on the content branch | Status becomes `published`; production build (sitemap, llms.txt) |
| Production | Owner | merge the branch (or the PR) into `main` | Cloudflare deploys `main` |

Before every run:
1. `git fetch origin`
2. Work from an up-to-date branch based on `origin/main`.
3. Run `node scripts/content/validate.mjs`.

## 4. Repository layout (content system)

```
content/
  articles/<slug>.json + <slug>.md     -> resources/<slug>.html        (/resources/<slug>)
  case-studies/<slug>.json             -> case-studies/<slug>.html     (/case-studies/<slug>)
  locations/<slug>.json                -> service-areas/<slug>.html    (/service-areas/<slug>)
  industries/<slug>.json               -> industries/<slug>.html       (/industries/<slug>)
  services/<slug>.json (+ .md)         -> services/<slug>.html         (/services/<slug>)
  authors/<slug>.json                  (referenced by articles)
  media/manifest.json                  (registered images, written by media.mjs)
templates/<type>/page.mjs              page templates (do not edit)
templates/shared/                      nav, footer, GTM, tracking, components, hub blocks (do not edit)
scripts/content/*.mjs                  CLI
scripts/content/lib/*.mjs              generator, validation, markdown, records
assets/media/<year>/                   optimized public images
```

### Generated vs hand-built (ownership boundaries)

The build only writes inside an explicit **output allowlist**. Anything else is refused.

- **Generated pages** (one per visible record): `resources/<slug>.html`, `case-studies/<slug>.html`, `service-areas/<slug>.html`, `industries/<slug>.html`, `services/<slug>.html`. Each carries `<meta name="generator" content="ca-content-generated">` and a "Generated by" comment. The build never overwrites a file without that marker (owner `--adopt` aside).
- **Hand-built pages** (the `PROTECTED` list and other designed pages): the build may change only the regions between these markers, and only on an explicit list of pages:
  - `<!-- CA:HEAD -->...<!-- /CA:HEAD -->` (shared CSS/JS links)
  - `<!-- CA:NAV -->...<!-- /CA:NAV -->` (shared nav)
  - `<!-- CA:FOOTER -->...<!-- /CA:FOOTER -->` (shared footer, Service Areas links)
  - `<!-- CA:GEN <name> -->...<!-- /CA:GEN <name> -->` hub blocks:
    - `library-featured` and `library` (Growth Library, `resources.html`)
    - `work` (`work.html`)
    - `locations` (`service-areas/index.html`)
    - `industries` (`industries.html`)

  After editing a hand-built page the build checks that nothing outside those marker regions changed. If anything did, it aborts and writes nothing for that page.
- **Shared files:** `sitemap.xml`, and only the `<!-- CA:GEN content -->` block of `llms.txt`. Both are rewritten by **production builds only** (that is, when the owner approves): existing sitemap entries are kept, lastmod is updated for managed pages, new pages are appended.
- **Removing pages:** if a record is deleted or no longer visible, the build reports "would remove" and keeps the file. It deletes it only with `--prune` (owner only), and it never deletes a file without the generator marker.
- **Writes are atomic** (temp file, then rename), and files are written only when their content changes. Every run prints a change summary of created, updated and removed files.
- `node scripts/content/build.mjs --dry-run` validates and prints every file it would create, update or remove, plus the summary, and writes nothing. Use it before `preview.mjs`/`submit.mjs` when in doubt.

The build is deterministic and idempotent: running it twice writes nothing the second time.

## 5. Status model

| Status | Rendered in production build | Rendered in preview build | robots |
|---|---|---|---|
| `draft` | no | no | n/a |
| `review` | no (an existing generated page is listed as "would remove"; only the owner prunes it) | yes | `noindex, nofollow` |
| `published` | yes | yes | `index, follow` |

Status is never changed by `update.mjs`. Only these commands change it:
- `preview.mjs`: draft -> review
- `submit.mjs`: draft -> review
- `approve.mjs`: review -> published (owner only)

`publishAt` (from `schedule.mjs`) is informational. Nothing publishes automatically.

## 6. Record schemas

Unknown keys are dropped when you create or update a record, with "Ignored unknown field" printed. The allowed keys are `ALLOWED_KEYS` in `scripts/content/lib/records.mjs`. Required keys are `REQUIRED` in `scripts/content/lib/validate.mjs`.

Every type also accepts:
- `claims`: reviewed claim approvals, see section 8
- `publishAt`
- `status`: set by the tooling, never by you
- `notes`: internal; never rendered

Every string must be plain text:
- No HTML tags (`script`, `iframe`, `object`, `embed`, `style`, `form`, `input`, `link`, `meta`).
- No `on...=` handlers and no `javascript:` URLs.

Violations are errors.

### 6.1 article

Required: `slug, title, description, category, author, published, updated, intro, body, status`

| Field | Type | Notes |
|---|---|---|
| `slug` | string | `^[a-z0-9]+(-[a-z0-9]+)*$`, equals the file name, becomes `/resources/<slug>`. Cannot change after creation. |
| `title` | string | The H1. 15-70 characters recommended (warning outside that range). |
| `seoTitle` | string | Optional `<title>` override |
| `description` | string | Meta description, 70-170 characters recommended |
| `category` | string | One of `websites`, `search-visibility`, `google-business`, `leads`, `google-ads`, `trade-guides` |
| `tags` | string[] | e.g. `["local"]`, `["seo","aeo"]` (used by search and related matching) |
| `keywords` | string | Space-separated search terms for the library search |
| `author` | string | Slug of a file in `content/authors/` (`contractor-arsenal` or `jay`). `create.mjs` defaults to `contractor-arsenal`. |
| `published`, `updated` | `YYYY-MM-DD` | `updated` must be on or after `published`. `create.mjs` defaults both to today. `update.mjs` bumps `updated` when the body, title, intro, faq or description changes. |
| `intro` | string | Lead paragraph under the H1 |
| `body` | Markdown | Stored in `<slug>.md`, passed with `--body`. CA Markdown, see section 7. Needs at least two `##` sections (warning). |
| `image` | `{src, alt}` | Optional featured image. `src` must be a local `/assets/...` path to an existing file; `alt` must be at least 5 characters. |
| `faq` | `[{q, a}]` | Optional. Renders FAQ and FAQPage schema. |
| `related` | string[] | Article slugs (must exist). Otherwise related articles are chosen by category and shared tags. |
| `relatedServices` | string[] | Any of `/services`, `/seo`, `/ai-search`, `/google-business`, `/lead-capture`, `/pricing` |
| `featured` | boolean | Shown in the Growth Library featured area |
| `toc` | boolean | `false` hides the table of contents (shown when there are 3 or more `##`) |

### 6.2 case-study (real clients only)

Required: `slug, name, trade, tradeKey, basedIn, serves, liveUrl, summary, shots, features, services, status`

| Field | Type | Notes |
|---|---|---|
| `name` | string | Client business name exactly as the client uses it |
| `seoTitle`, `description` | string | |
| `trade`, `tradeLabel` | string | e.g. "Painting" |
| `tradeKey` | string | Filter key: `roofing`, `painting`, `landscaping`, `concrete`, `welding`, or a new lowercase key |
| `basedIn` | string | e.g. "Seattle, WA" |
| `basedLabel` | string | "Based in" (default) or "Region" |
| `serves` | string | Service area |
| `liveUrl` | https URL | Must be `https://` |
| `domain` | string | Shown in the browser frame |
| `summary` | string | |
| `shots` | string | Screenshot base name. Requires `assets/work/<shots>-desktop-1120.webp` and `assets/work/<shots>-mobile.webp`. The page also references `-desktop-640.webp` and `-mobile-240.webp`. |
| `services` | `[{label, href}]` | `href` is one of the service pages |
| `builtEyebrow`, `builtHeading`, `builtIntro` | string | |
| `features` | `[{title, text}]` | Things visibly live on the site |
| `structureEyebrow`, `structureHeading`, `structureIntro` | string | |
| `pages` | string[] | Service pages that exist on the client site |
| `relatedProjects` | string[] | Case-study slugs |
| `demoLabel` | string | e.g. "Get My Free Painting Demo →" |
| `order` | number | Portfolio order |
| `background`, `challenge`, `approach` | string | Optional. Only owner-confirmed facts. |
| `results` | `[{label, value, verified, source}]` | Each needs `verified: true` and a `source`, or the build fails. Never invent results. |
| `testimonials` | `[{..., verified, source}]` | Same rule |
| `palette` | string[] | Hex colours sampled from the live site |
| `accent` | string | One hex colour |

### 6.3 location (service-area city page)

Required: `slug, city, state, title, description, headline, intro, market, trades, searchExamples, faq, status`

Example slug: `everett-wa-contractor-websites`.

| Field | Type | Notes |
|---|---|---|
| `city`, `state` | string | |
| `title`, `description`, `headline`, `intro`, `summary` | string | `summary` appears in the hub list |
| `marketHeading`, `market`, `localNotes` | string | Genuinely local market context |
| `trades` | string[] | Trade chips |
| `searchHeading`, `searchNote`, `searchBody` | string | `searchNote` must say the searches are examples, not a ranking guarantee |
| `searchExamples` | string[] | Example searches, shown in an illustration |
| `aeo` | `{seo, aeo, geo}` | One sentence each |
| `workHeading`, `workIntro` | string | |
| `work` | `[{slug, note}]` | Case-study slugs. Do not imply the client is local unless they really are. |
| `faqHeading` | string | |
| `faq` | `[{q, a}]` | |
| `relatedArticles` | string[] | Article slugs |
| `order` | number | Hub and footer order |
| `footer` | boolean | Optional. `false` keeps the city out of the site-wide footer Service Areas column (published locations are listed by `order`). Changing it changes every page's footer: owner decision. |

Location and industry records are compared with each other. After city, trade and state names are masked, the validator measures 3-word shingle similarity:
- above 35% is an **error**
- above 20% is a warning

City-swapped duplicates are rejected.

### 6.4 industry (trade page, `/industries/<slug>`)

Required: `slug, trade, title, description, headline, intro, needs, faq, status`

Optional:
- `tradeKey`: default work filter
- `seoTitle`
- `needsHeading`
- `needs`: `[{title, text}]`
- `work`: case-study slugs; otherwise every published case study with the same `tradeKey`
- `includedNote`
- `relatedArticles`
- `demoLabel`

The template exists. No industry records have been created yet.

### 6.5 service (landing page, `/services/<slug>`)

Required: `slug, title, description, headline, intro, sections, status`

Optional:
- `seoTitle`
- `sections`: `[{title, body}]`, where `body` is CA Markdown
- `work`: case-study slugs
- `faq`

The template exists. No service records have been created yet.

Do not create a service slug that collides with a protected root page, such as `services.html` versus `services/<slug>.html`. The output paths differ, but keep slugs distinct anyway.

### 6.6 author

`content/authors/<slug>.json`: `{ "slug", "name", "type": "Organization" | "Person", "role"?, "url" }`

Current authors are `contractor-arsenal` and `jay`. Adding an author is an owner decision.

Worked examples are in `docs/hermes/examples/`. They are examples only and are kept outside `content/` so they are never built.

## 7. CA Markdown (the only body format)

Raw HTML is never passed through: every `<` is escaped, and raw HTML lines are reported as errors.

Blocks:
- `## Heading` or `## Heading {#custom-id}`: a section, added to the TOC
- `### Subheading`
- A `# H1` in the body is an error, because the title is the H1.
- Paragraphs: consecutive lines are joined.
- `- item` / `* item` lists and `1. item` numbered lists
- `> quote`
- `![Alt text](/assets/media/2027/name-1280.webp "Optional caption")` alone on a line:
  - Alt text is required.
  - The path must be `/assets/...` with extension webp/jpg/jpeg/png/avif.
  - The image must be registered in the media manifest by `media.mjs`, or it is an error.
- `:::callout` ... `:::`: highlighted note
- `:::next` ... `:::`: "next step" box
- `:::diagram` ... `:::`: preformatted text diagram
- `:::compare` ... `:::`: two or more columns, each starting with `### Column title`, followed by list lines

Inline: `**bold**`, `*italic*`, `` `code` ``, `[text](url)`. Allowed URLs:
- `https://`, `http://`, `mailto:`, `tel:`
- Site paths starting with `/`, `#anchors`, bare slugs, `../`

Unsafe links are removed and reported. External links open in a new tab with `rel="noopener noreferrer"`.

Internal link style: `/resources/<slug>`, `/services`, `/seo`, `/ai-search`, `/google-business`, `/lead-capture`, `/pricing`, `/demo`.

## 8. Claim review

`scanClaims` flags sentences containing any of these (warnings, not errors):
- percentages
- multipliers ("3x")
- dollar figures (except $297, $497, $997, $0)
- "guarantee" (negations like "no one can guarantee", and Google's "Google Guaranteed" badge name, are exempt)
- ranking promises ("#1", "first page", "top of Google")
- AI recommendation promises
- numeric results ("40 leads")
- testimonial or rating language
- unsourced statistics ("studies show")

Warnings mean the owner must look before publishing. Do not silence a warning by rewording a real claim; remove the claim or get it confirmed.

When the owner has confirmed a claim, record it in the record's `claims`. A sentence is approved when it contains, or is contained in, a `text` entry:

```json
"claims": [{ "text": "A $200 website and a $297-a-month managed website", "note": "Owner reviewed: illustrative market price, not a quote.", "reviewed": true }]
```

Only the owner can decide a claim is acceptable. Never add a `claims` entry yourself without the owner's written confirmation.

## 9. Commands

Run every command from the repo root with Node 22. All commands are `node scripts/content/<name>.mjs`. Flags are `--key value`; a flag with no value is `true`.

| Command | Flags | Writes? | What it does |
|---|---|---|---|
| `validate.mjs` | (none) | no | Validates every record. Exits 1 on errors. |
| `validate.mjs` | `--type <t> --input <file.json> [--body <file.md>]` | no | Validates a proposed record before creating it |
| `create.mjs` | `--type <t> --input <file.json> [--body <file.md>]` | record | Creates a new record, always `draft`. Refuses an existing slug. Article defaults: `published`/`updated` = today, `author` = `contractor-arsenal`. |
| `update.mjs` | `--type <t> --slug <s> --input <changes.json> [--body <file.md>]` | record | Shallow-merges the fields given. The slug cannot change, status is ignored, and the article `updated` date is bumped on content changes. |
| `media.mjs` | `--input <image> --name <kebab-name> --alt "<alt>" [--caption "..."] [--replace]` | images + manifest | Accepts jpg/png/webp/heic/avif/tiff, at most 40 MB and at least 600px wide. Writes 640/1280/≤1920 widths as WebP (if `cwebp` is installed) or JPEG q78 (macOS `sips`). Prints the Markdown and featured-image snippets. |
| `preview.mjs` | `--type <t> --slug <s>` | record status + pages | Moves draft to review and runs a preview build. Prints the local path (`http://localhost:8911/...` if the owner's dev server runs). Opens no browser. |
| `submit.mjs` | `--type <t> --slug <s> [--message "..."] [--no-push]` | git commit + push | On main/master/production it first creates `content/<type>-<slug>`. Builds, stages only allowlisted files by exact path, commits, pushes `HEAD:refs/heads/<branch>`, and prints the expected preview URL and a `gh` status command. |
| `approve.mjs` | `--type <t> --slug <s> --confirm "I approve <slug>"` | record + build | **OWNER ONLY.** Blocked when `CA_CONTENT_AGENT` is set. Sets `published` and runs a production build. Never merges. |
| `schedule.mjs` | `--type <t> --slug <s> --at YYYY-MM-DD` | record | Sets `publishAt`. Never publishes. Refuses published records. |
| `schedule.mjs` | `--list` | no | Lists scheduled items |
| `links.mjs` | `--type <t> --slug <s>` | no | Suggests internal links to service pages and related published articles, and shows the related articles the page will display |
| `report.mjs` | `[--base origin/main]` | no | Plain-language list of changed records, pages and other files, uncommitted changes, and a validation summary |
| `build.mjs` | `--check` | no | Validates every record only. |
| `build.mjs` | `--dry-run [--mode production\|preview]` | no | Validates and lists every file it would create, update or remove, with a summary. Safe to run any time. |
| `build.mjs` | `[--mode production\|preview] [--slug <s>]` | pages | Hermes normally lets `preview.mjs`/`submit.mjs` call the build. Never pass `--adopt` or `--prune` (owner only). |
| `gh pr create` | `--base main --head <content-branch> --title "..." --body "..."` | GitHub PR | Optional, after `submit.mjs`. Opens a pull request for the owner. Hermes never runs `gh pr merge`. |

### What `submit.mjs` will stage

It stages only:
- the record's `.json`/`.md`
- files the build created or updated
- media manifest entries and variants referenced by the record

Every path must match `content/`, `assets/media/`, `resources/`, `case-studies/`, `service-areas/`, `industries/`, `services/`, a root `*.html`, `sitemap.xml` or `llms.txt`. Anything else aborts the submission.

A root `*.html` can appear because the build syncs shared nav, footer and hub blocks on hand-built pages. That is expected when a new location changes the footer or a new article changes the Growth Library hub.

Before submitting, run `git status` and `report.mjs`. If unrelated files are modified, stop and tell the owner.

## 10. The 16 capabilities

| # | Capability | How |
|---|---|---|
| 1 | Create an article | `validate.mjs --type article --input a.json --body a.md`, then `create.mjs --type article --input a.json --body a.md` |
| 2 | Update an article | `update.mjs --type article --slug <s> --input changes.json [--body new.md]` |
| 3 | Upload and optimise approved images | `media.mjs --input photo.jpg --name <name> --alt "<alt>"` (owner-approved photos only) |
| 4 | Create an industry page | `create.mjs --type industry --input industry.json` |
| 5 | Create a location page | `create.mjs --type location --input location.json` (must pass the near-duplicate check) |
| 6 | Create a service landing page | `create.mjs --type service --input service.json` |
| 7 | Create a case study | `create.mjs --type case-study --input cs.json`, only for a real client the owner confirms, with screenshots in `assets/work/` |
| 8 | Update metadata | `update.mjs` with `seoTitle`, `description`, `tags`, `keywords`, `image` |
| 9 | Add internal links | `links.mjs --type <t> --slug <s>`, then edit the Markdown and apply with `update.mjs --body` |
| 10 | Related-article recommendations | Automatic at build (explicit `related`, then category and tags). Inspect with `links.mjs`; pin with `update.mjs` (`related`). |
| 11 | Update FAQ content | `update.mjs` with `faq: [{q, a}]` |
| 12 | Generate a preview | `preview.mjs --type <t> --slug <s>` (local), then `submit.mjs` (Cloudflare preview) |
| 13 | Submit content for review | `submit.mjs --type <t> --slug <s> [--message "..."]` |
| 14 | Correct earlier content | `update.mjs` on a new content branch, then `submit.mjs`. Published records stay published until the owner merges the correction. |
| 15 | Prepare scheduled publication | `schedule.mjs --type <t> --slug <s> --at YYYY-MM-DD`; list with `schedule.mjs --list` |
| 16 | Report what changed | `report.mjs [--base origin/main]` |

### The capabilities the owner asked for (brief section 8)

| Hermes needs to | How |
|---|---|
| Create articles | capability 1 |
| Update existing articles | capability 2 (and 14 for corrections) |
| Upload images | capability 3: `media.mjs --input <file>` registers an owner-approved image |
| Optimize images | automatic in `media.mjs` (640/1280/≤1920 widths, WebP with `cwebp` or JPEG q78, stored in `assets/media/<year>/`) |
| Create city pages | capability 5 |
| Create industry pages | capability 4 |
| Create approved service content | capability 6, only for services the owner has approved |
| Prepare case studies | capability 7, real clients only, results only with `verified: true` and a `source` |
| Update metadata | capability 8 |
| Create internal links | capability 9 (+ 10 for related articles) |
| Update the sitemap | automatic: production builds (run by the owner's `approve.mjs`) add, update and keep sitemap entries. Hermes never edits `sitemap.xml` by hand. |
| Prepare preview branches | `submit.mjs` creates and pushes `content/<type>-<slug>`; Cloudflare builds a preview alias |
| Submit content for approval | capability 13, then optionally `gh pr create` |

## 11. Failure handling

- **Any command exits non-zero:** read the `ERROR:` lines, fix the record, and rerun. Never work around a validation error by editing generated HTML or using `--adopt`.
- **"exists and was not made by the content system":** the slug collides with a hand-built page. Choose another slug and tell the owner.
- **"content is N% similar to ...":** rewrite with genuinely local or trade-specific information. Do not pad text to dodge the check.
- **"image not registered in the media manifest":** run `media.mjs` first.
- **"result ... must have verified: true and a source":** remove the result unless the owner supplied it with a source.
- **Push rejected or branch protection error:** stop and report. Do not force-push. Do not push to another branch name to get around it.
- **Cloudflare preview build fails:** check with `gh api repos/contractorarsenal/ca-website/commits/<sha>/check-runs`, report the summary to the owner, and fix only content-system files.
- **Unexpected modified files** (anything outside the allowlist, or `CLAUDE.md`/`Claude.MD`): stop. Do not commit them. Report to the owner.

## 12. Rollback

- **Preview branch (Hermes may do this):** `git revert <commit>` on the content branch and push the branch again. Or abandon the branch and tell the owner. Never rewrite history on a shared branch.
- **Production (owner only):**
  - Revert the merge commit on `main` (`git revert -m 1 <merge-sha>`) and push; Cloudflare redeploys.
  - Or roll back to a previous deployment in the Cloudflare dashboard (Workers & Pages > ca-website > Deployments).
  - Hermes never performs production rollback.
- **Unpublishing a page (owner only):** set the record status back to `review` on a branch and run `node scripts/content/build.mjs --prune`. This removes the generated page and its sitemap entry. Then merge. Removing a URL may need a redirect in `_redirects`, and only the owner edits that file.

## 13. GitHub branch protection (required before Hermes gets a token)

The scripts refuse to commit on `main`, but a token with Contents write access can push to any unprotected branch. GitHub must enforce this. On `contractorarsenal/ca-website`, add a branch protection rule (or ruleset) for `main` that:

- Requires a pull request before merging.
- Requires 1 approving review, from the owner.
- Restricts who can push to `main` to the owner only.
- Blocks force pushes.
- Blocks branch deletion.
- Optionally includes administrators ("Do not allow bypassing the above settings").
- Does not list the Hermes account or token in any bypass list.

Check it read-only with:

```
gh api repos/contractorarsenal/ca-website/branches/main/protection
```

A 404 "Branch not protected" means it is missing: stop and tell the owner. Hermes never changes protection settings.

## 14. Status of this package

Hermes has not been connected and nothing in this workflow has been run from the Mac mini. `docs/hermes/MAC-MINI-INSTALL-PROMPT.md` is the copy-and-paste prompt for the first installation; it stops before any real content is created.
