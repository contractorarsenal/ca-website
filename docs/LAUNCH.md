# Production launch runbook

Branch `redesign/interactive-experience` into `main`. Nothing here has been tested by Claude; every check is the owner's.

## 1. Current production (before launch)

| Item | Value |
|---|---|
| `main` HEAD | `bcc64a665dd4fb05e682443fc88645ad2b0a4d5b` (2026-11-12, "feat: Contractor Arsenal 2.0 …") |
| Cloudflare Worker | `ca-website` |
| Version deployed from that commit | `189f675e-319b-4291-9302-67c0b9fd1502` (build `b00ffa1e-48eb-4242-821f-3efc41f4f2e2`, success) |
| Asset config in production today | `assets.directory "."` (repo root, filtered by `.assetsignore`) |
| Asset config after launch | `assets.directory "./dist"`, built by `node scripts/build-public.mjs` (Wrangler `build.command`) |

**Recorded at launch approval (2026-12-14):** `main` = `bcc64a665dd4fb05e682443fc88645ad2b0a4d5b`, Cloudflare Workers Builds check success at 2026-11-14T05:03Z, version `189f675e-319b-4291-9302-67c0b9fd1502`, build `b00ffa1e-48eb-4242-821f-3efc41f4f2e2`. No newer `main` commit exists, so this is the rollback target.

**GitHub Pages:** the repo also has a legacy GitHub Pages build from `main` at https://contractorarsenal.github.io/ca-website/ (no custom domain, so contractorarsenal.com is not affected). `_config.yml` excludes internal files from that copy. Consider turning GitHub Pages off (repo Settings › Pages) since production is Cloudflare.

The version ID comes from the GitHub check run on `main`'s HEAD. If anything was rolled back or deployed by hand in the Cloudflare dashboard since then, the dashboard's Deployments list is the source of truth: note the active version there before merging.

## 2. Deploy (after explicit owner approval only)

1. In Cloudflare, go to Workers & Pages › ca-website › Deployments and write down the active version ID (expected `189f675e…`).
2. Merge the PR into `main` with a merge commit (not squash), so a single revert undoes it.
3. Watch the production build: GitHub › the merge commit › Checks › "Workers Builds: ca-website". The build log should contain `build-public: copied … files to dist/`.
4. Run docs/RELEASE-CHECKLIST.md against https://contractorarsenal.com, starting with the 404 checks for internal files and a real demo submission.

## 3. Rollback

Use either one. Both restore the previous site exactly: URLs, redirects and the newsletter Worker are unchanged by this release.

- **Fastest (no code):** Cloudflare › Workers & Pages › ca-website › Deployments › the version from step 2.1 (`189f675e…`) › "Rollback to this version". This takes effect in seconds. The next push to `main` deploys again, so follow it with the code rollback.
- **Code:** `git revert -m 1 <merge-commit-sha>` on `main`, then push. Cloudflare rebuilds the previous site. The revert also restores `assets.directory "."`, so the old build needs no `dist/`.

## 4. GTM configuration (container GTM-5PKHXQ2R)

The site already pushes these events to `dataLayer`. Nothing reaches GA4 until the tags below exist. Use the container's existing GA4 Google tag (configuration tag) and Measurement ID; do not add a second one.

### 4.1 Data Layer Variables (Variables › New › Data Layer Variable, version 2)

Create one per key. Name each "DLV - <key>":

`plan`, `plan_location`, `calculator_page`, `interaction`, `interaction_value`, `portfolio_page`, `case_study`, `review_variant`, `article_category`, `form_location`, `click_page`

### 4.2 Trigger

Triggers › New › Custom Event:
- Name: `CE - CA new events`
- Event name: `^(demo_form_start|plan_select|calculator_engage|portfolio_interaction|case_study_view|review_popup_view|review_popup_dismiss|review_form_start|review_submit_success|review_submit_error|phone_click|email_click)$`
- Tick "Use regex matching". Fires on: All Custom Events.

Existing events (`cta_click`, `demo_request_success`, `application_success`, `newsletter_*`) are deliberately not in this regex. `arsenal_application_success` is new: add it to the regex, or give it its own GA4 Event tag. Keep whatever tags already handle them, so nothing is double-counted. If any of them has no tag yet, add its name to the regex.

### 4.3 Tag

Tags › New › Google Analytics: GA4 Event:
- Name: `GA4 - CA new events`
- Measurement ID: the existing GA4 ID (or the existing Google tag)
- Event name: `{{Event}}` (built-in variable; enable it under Variables › Configure if needed)
- Event parameters (name → value): `plan` → `{{DLV - plan}}`, `plan_location` → `{{DLV - plan_location}}`, `calculator_page` → `{{DLV - calculator_page}}`, `interaction` → `{{DLV - interaction}}`, `interaction_value` → `{{DLV - interaction_value}}`, `portfolio_page` → `{{DLV - portfolio_page}}`, `case_study` → `{{DLV - case_study}}`, `review_variant` → `{{DLV - review_variant}}`, `article_category` → `{{DLV - article_category}}`, `form_location` → `{{DLV - form_location}}`, `click_page` → `{{DLV - click_page}}`
- Trigger: `CE - CA new events`

Empty parameters are simply not sent, so one tag serves every event.

### 4.4 Optional: Google Ads conversion

If Google Ads conversions are used, add a Google Ads Conversion Tracking tag on a Custom Event trigger `review_submit_success` (a new conversion action "Website review request"). Leave the existing demo conversion as it is.

### 4.5 Verify and publish

Preview mode on the Cloudflare preview URL. Trigger each event once (see "How to trigger" below), confirm the tag fires with parameters, then Submit › Publish with the version name "CA redesign launch events".

## 5. GA4 configuration

1. **Custom dimensions** (Admin › Custom definitions › Create, scope Event). Use the same name and parameter for each: `plan`, `plan_location`, `interaction`, `interaction_value`, `case_study`, `review_variant`, `article_category`, `form_location`. `calculator_page`, `portfolio_page` and `click_page` are optional; GA4 already has page path.
2. **Key events** (Admin › Events, or Key events › New key event, using the exact name): `review_submit_success`, `arsenal_application_success`. Keep `demo_request_success` as a key event, and add it if it isn't one yet. Optional: `phone_click`.
3. Do not mark `review_popup_view`, `review_form_start`, `demo_form_start` or `plan_select` as key events. They are funnel steps.
4. New events appear in reports within 24 to 48 hours. Use DebugView, or Realtime with GTM Preview, to confirm sooner.

### How to trigger each event (for GTM Preview)

| Event | Action |
|---|---|
| demo_form_start | Type in any demo form field |
| plan_select | Click a plan button on /pricing, or change the plan radio on /demo |
| calculator_engage | Move a calculator slider on / or /pricing |
| portfolio_interaction | Desktop/Mobile toggle or trade filter on /work; arc arrows on / |
| case_study_view | Open any /case-studies/… page |
| review_popup_view / _dismiss | Read an article past 60% for 15s, then press Keep Reading |
| review_form_start / review_submit_success | Type in, then submit, the review form (popup or inline) |
| phone_click / email_click | Click a tel: link (if any) or the footer Email link |

No event contains names, emails, phone numbers or typed values.

## 6. Form integrations (verified by source inspection)

| Form | Endpoint | Key | Subject | Success event fires only after |
|---|---|---|---|---|
| Demo (`demo.html` #demoForm) | `https://api.web3forms.com/submit` | `5a7b823c-…ee7c` | New Demo Request (Contractor Arsenal) | `data.success` from Web3Forms |
| Apply (`apply.html`) | same | same | (unchanged) | Web3Forms success |
| Growth Library review (`review.js` + inline form in all 15 articles) | same | same (read from the form's hidden `access_key`) | New Website Review Request (Growth Library) | `d.success` from Web3Forms |
| Arsenal 001 application (`arsenal.html` #arsenal001Form) | `https://api.web3forms.com/submit` | same | New Arsenal 001 Membership Application | `result.success` from Web3Forms (`arsenal_application_success`) |
| Newsletter | `/api/newsletter/subscribe` (Worker → Resend) | `RESEND_API_KEY` secret | n/a | Worker `ok` |

The demo, apply and pricing form markup is byte-identical to the pre-redesign versions. The Arsenal 001 form keeps every field, checkbox, `required` rule and style; it gained only hidden `access_key`, `subject`, `from_name` and `botcheck` inputs, and multiple checkbox selections (`field`, `event_interest`, `reason`) are sent as one comma-separated value. Review requests send `marketing_consent: "No (review inquiry only)"` and never touch the newsletter.

## 7. Email routing to configure

1. **Web3Forms dashboard:** Arsenal 001 applications (previously Basin) and review requests now arrive at the same inbox as demo requests (the email registered to the access key). Add inbox filters or labels for the subjects "New Website Review Request (Growth Library)" and "New Arsenal 001 Membership Application". Any Basin notification rule or integration for Arsenal applications stops receiving data after launch; move it to Web3Forms (subject above). Keep the Basin form until the launch is confirmed, then retire it.
2. **Automations:** if a Zap, Make scenario or email rule parses Web3Forms emails (for example by the subject "New Demo Request"), make sure it does not treat review requests as demo requests. Add a separate path if review leads should go to the CRM; they carry `lead_source = Growth Library`.
3. **Web3Forms domain restrictions:** if the access key restricts submitting domains, `contractorarsenal.com` must be on the list (it already is if demo requests work today). Add `*.workers.dev` only if you want to test on previews.
4. **Web3Forms plan limits:** review requests count toward the same monthly submission quota as demos. Check the plan's limit.
5. **Reply-to:** Web3Forms normally sets reply-to from the submitted `email` field. Confirm on the first real review request that replying goes to the requester.
6. **Newsletter:** no change. The Resend secret and segment settings on the Worker stay as they are.
