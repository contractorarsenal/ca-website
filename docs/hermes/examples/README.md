# Examples (not content)

These files show the shape of real records. They live in `docs/`, so the build never reads them, and `.assetsignore` keeps them from being served.

- `example-how-to-answer-estimate-requests-fast.json` + `.md`: an article record and its CA Markdown body.
- `example-olympia-wa-contractor-websites.json`: a location record with placeholder market copy that must be replaced with researched local information.

To use one, copy it to a temporary file and change the slug (drop `example-`). Replace every placeholder with owner-approved copy, then:

```
node scripts/content/validate.mjs --type article --input /tmp/x.json --body /tmp/x.md
node scripts/content/create.mjs   --type article --input /tmp/x.json --body /tmp/x.md
```

`create.mjs` always saves new records as `draft`, whatever `status` says. `notes` is an internal field that is stored but never rendered; replace the example note with your own or remove it.

Both examples pass `validate.mjs --input` as of 2026-12-14 (checked on the development machine, not on the Mac mini). Validation passing does not make the copy approved: the example text is placeholder.
