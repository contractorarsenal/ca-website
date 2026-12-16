# Conversion tracking (GTM GTM-5PKHXQ2R)

All events are pushed to `window.dataLayer`. Nothing else is loaded: GTM decides what reaches GA4 or ads platforms. No event carries personal information (no names, emails, phone numbers, website URLs or other field values).

Nothing here has been tested. GTM and GA4 configuration still has to be done in their own dashboards (see the bottom of this file).

## Events in the code

| Event | Fires when | Parameters | Source |
|---|---|---|---|
| `cta_click` | Any element with `data-cta` is clicked (existing) | `cta_id`, `cta_location`, `cta_label`, `cta_destination` | inline tracking script on every page |
| `demo_form_start` | First input in the demo form | none | site.js |
| `demo_request_success` | Web3Forms confirms the demo submission (`data.success`) (existing) | none | demo.html submit handler |
| `plan_select` | A `/demo?plan=` link is clicked, or a plan radio changes on the demo form | `plan` (growth, growth-plus, pro, unsure), `plan_location` | site.js |
| `calculator_engage` | First interaction with a value calculator on the page | `calculator_page` | site.js |
| `portfolio_interaction` | Desktop/Mobile toggle, trade filter, homepage arc arrows or card | `interaction` (device_toggle, trade_filter, arc_nav, arc_card), `interaction_value`, `portfolio_page` | site.js |
| `case_study_view` | A case study page loads | `case_study` (slug) | site.js |
| `review_popup_view` | The Growth Library website-review prompt opens | `review_variant`, `article_category` | review.js |
| `review_popup_dismiss` | The prompt is closed without a request (X, Keep Reading, Escape) | `review_variant`, `article_category` | review.js |
| `review_form_start` | First input in the review form | `form_location` (popup, inline), `review_variant`, `article_category` | review.js |
| `review_submit_success` | Web3Forms confirms a website review request | `form_location`, `review_variant`, `article_category` | review.js |
| `review_submit_error` | A review request failed | `form_location`, `review_variant`, `article_category` | review.js |
| `newsletter_signup_start` / `_success` / `_error` | Footer or hub popup newsletter form (existing; success only after the Worker confirms) | `newsletter_source`, `newsletter_page` | newsletter.js |
| `newsletter_popup_view` / `_dismiss` | Newsletter popup on the Growth Library hub (existing) | `newsletter_page` | newsletter.js |
| `application_success` | Apply form confirmed (existing) | none | apply.html |
| `arsenal_application_success` | Web3Forms confirms an Arsenal 001 application | none | arsenal.html |
| `course_signup_success` | Web3Forms confirms a `/learn` course signup (dotcomjay form). The email address is never pushed. | `form_id` (`dotcomjay_course`) | learn.html |
| `phone_click` | A `tel:` link is clicked | `click_page` | site.js |
| `email_click` | A `mailto:` link is clicked | `click_page` | site.js |

`/learn` (course page) CTA clicks use `cta_click` with `cta_id` = `learn_hero`, `learn_pay`, `learn_program` or `learn_final` and `cta_destination` = `signup_popup` (every button opens the same signup popup). Filter in GTM on `cta_id starts with learn_`. The page has no other CTAs.

Each event fires once per action. `cta_click` and `plan_select` can both fire for one plan button click; they are different events for different reports, not duplicates.

## Growth Library review requests

- Sent to the same Web3Forms intake (access key already public in demo.html) with subject **"New Website Review Request (Growth Library)"**.
- Fields: `name`, `email`, `website` (optional), `request_type`, `lead_source` = Growth Library, `form_location`, `cta_variation`, `article_title`, `article_url`, `article_category`, `marketing_consent` = "No (review inquiry only)", plus first-touch attribution when present: `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, `fbclid`, `msclkid`, `referrer`, `landing_page`.
- Attribution is captured by site.js into `sessionStorage` (`ca_attr`) on the first page of a visit. No cookies. The demo form's fields are unchanged and do not include attribution.
- Nobody is added to the newsletter. The newsletter (Worker + Resend) is untouched and separate.

## Still to configure outside the code (owner)

1. **GTM:** create Custom Event triggers for each new event name above and GA4 Event tags that forward the listed parameters. Register the parameters as GA4 custom dimensions (`plan`, `interaction`, `case_study`, `review_variant`, `article_category`, `form_location`, `calculator_page`).
2. **GA4 key events (conversions):** mark `demo_request_success`, `review_submit_success`, `newsletter_signup_success`, `application_success` (and optionally `phone_click`) as key events. Add `course_signup_success` if course signups should count as a conversion.
3. **Ads conversions:** if Google Ads conversions are used, point them at `demo_request_success` and `review_submit_success`.
4. **Lead routing:** if a Zap or email rule routes Web3Forms messages by subject, add a rule for "New Website Review Request (Growth Library)".
5. Verify everything in GTM Preview mode on the preview URL before launch.
