# Hermes setup on ACE's Mac mini

Status: **not done yet.** None of these steps have been run or verified from the Mac mini, and Hermes has not connected to the repository. Nothing in this package has been tested. The owner, or someone the owner authorises, runs these steps once. For a guided install, paste `docs/hermes/MAC-MINI-INSTALL-PROMPT.md` into Claude Code on the Mac mini.

## 0. Installation package

There is nothing to download besides the repository. The package is:

| Path | What it is |
|---|---|
| `HERMES-CONTENT.md` | Full reference: limits, workflow, schemas, commands, failure handling, rollback, branch protection |
| `docs/hermes/SKILL.md` | Short operating checklist to install as the Hermes skill |
| `docs/hermes/SETUP.md` | This file |
| `docs/hermes/MAC-MINI-INSTALL-PROMPT.md` | Copy-and-paste installation prompt for Claude Code on the Mac mini |
| `docs/hermes/examples/` | Example article (JSON + Markdown) and example city page, never built |
| `scripts/content/*.mjs` | The content CLI (zero npm dependencies) |

## 1. Dependencies

- macOS with `sips` (built in; `media.mjs` needs it).
- **Node.js 22 or newer.** The scripts are plain Node ESM with no npm packages, so there is no `npm install` step.

  ```
  brew install node@22
  node --version
  ```

- **git**: `xcode-select --install`, or `brew install git`.
- **GitHub CLI**: `brew install gh`.
- Optional **cwebp**, so `media.mjs` writes WebP instead of JPEG: `brew install webp`.

No paid services are required.

## 2. Credentials and repository connection (least privilege)

The only credential Hermes needs is one GitHub token. The content system reads no other secrets (no Cloudflare, Resend, Web3Forms or analytics credentials, ever).

1. **Protect `main` first** (see `HERMES-CONTENT.md` section 13): require a pull request with 1 approval from the owner, restrict pushes to the owner, block force pushes and deletions, and give the Hermes account no bypass. A token that can write contents can push to any unprotected branch, so this is the real safeguard; the scripts' refusals are a second layer.
2. On GitHub, create a **fine-grained personal access token** with access to the single repository `contractorarsenal/ca-website` only:
   - Contents: Read and write (push `content/*` branches)
   - Pull requests: Read and write (open PRs for the owner; never merge)
   - Metadata: Read (required by GitHub)
   - Optional: Checks: Read (read Cloudflare build status)
   - Nothing else: no Administration, Workflows, Secrets or other repositories
   - A short expiry, renewed deliberately
3. Store it in the macOS keychain through gh, never in a file:

   ```
   gh auth login --hostname github.com --git-protocol https --with-token   # paste the token on stdin, then Ctrl-D
   gh auth setup-git
   gh auth status
   ```

   Never put the token in `.env`, `.dev.vars`, shell profiles, records, commit messages, logs or chat output.

## 3. Clone

```
git clone https://github.com/contractorarsenal/ca-website.git ~/ca-website
cd ~/ca-website
git config user.name "Hermes (Contractor Arsenal content agent)"
git config user.email "<an address the owner chooses>"
```

## 4. Environment

Set this in the environment Hermes runs in, for example the agent's launch configuration:

```
CA_CONTENT_AGENT=1
```

It makes `approve.mjs` refuse to run, because approval is owner only. No other environment variables are needed.

## 5. Install the skill

Copy or symlink `docs/hermes/SKILL.md` into Hermes's skills or instructions directory. Point Hermes at `HERMES-CONTENT.md` as its reference document. The exact location depends on how Hermes is configured on the Mac mini, which is not known from this repository.

## 6. Read-only verification

None of these commands write files or push anything:

```
node --version
gh auth status
git -C ~/ca-website remote -v
git -C ~/ca-website fetch origin && git -C ~/ca-website status
cd ~/ca-website && node scripts/content/validate.mjs
node scripts/content/build.mjs --dry-run
node scripts/content/schedule.mjs --list
node scripts/content/report.mjs --base origin/main
gh api repos/contractorarsenal/ca-website/branches/main/protection   # 404 "Branch not protected" = stop and tell the owner
which cwebp || echo "cwebp not installed: media.mjs will write JPEG"
```

## 7. Workflows

### Image upload

1. The owner supplies or approves the photo. Never use stock, AI-generated or scraped images without the owner's approval.
2. `node scripts/content/media.mjs --input ~/Downloads/photo.jpg --name roof-crew-ballard --alt "Roofing crew replacing shingles on a Ballard home"`
3. It resizes and optimises (640 / 1280 / up to 1920 px; WebP if `cwebp` is installed, otherwise JPEG q78) into `assets/media/<year>/` and registers the image with its alt text in `content/media/manifest.json`. Accepted: jpg, png, webp, heic, avif, tiff; at most 40 MB; at least 600 px wide. `--replace` overwrites an existing name.
4. Use the printed Markdown snippet in the body, or the featured-image snippet in the record's `image` field.

### Preview

1. `node scripts/content/preview.mjs --type <t> --slug <s>`: draft becomes review and a preview build renders it with `noindex, nofollow`. It prints the local path; it opens no browser.
2. `node scripts/content/submit.mjs --type <t> --slug <s> --message "..."`: commits only content-system files on `content/<type>-<slug>` and pushes that branch (`--no-push` commits without pushing). Cloudflare builds a preview alias; `submit.mjs` prints the expected URL, which follows the pattern `https://<branch-alias>-ca-website.web-7f6.workers.dev/...`. Confirm the real URL in the check run.
3. Build status: `gh api repos/contractorarsenal/ca-website/commits/$(git rev-parse HEAD)/check-runs`
4. Optional: `gh pr create --base main --head content/<type>-<slug> --title "..." --body "..."`.

### Approval (owner only)

1. The owner reviews the preview URL.
2. The owner runs `node scripts/content/approve.mjs --type <t> --slug <s> --confirm "I approve <slug>"` on the content branch (it refuses when `CA_CONTENT_AGENT` is set), commits and pushes, then merges the branch or PR into `main`.
3. Cloudflare deploys `main` to production. Hermes never merges and never runs `approve.mjs`.

### Rollback

- Content branch: `git revert <commit>` and push the branch (Hermes may do this), or abandon the branch.
- Production (owner only): `git revert -m 1 <merge-sha>` on `main` and push, or roll back in the Cloudflare dashboard (Workers & Pages > ca-website > Deployments).

## 8. First supervised run (with the owner watching)

1. Copy one of the files in `docs/hermes/examples/` to a temporary file, give it a real slug and owner-approved copy. Never submit the `example-` files themselves.
2. Run `validate.mjs --input`, `create.mjs`, `preview.mjs`, then `submit.mjs`, as described in `HERMES-CONTENT.md` section 9.
3. Confirm the branch is `content/...`, the commit contains only content-system files, and the Cloudflare check run appears.
4. The owner reviews the preview URL, then approves and merges, or rejects the change.
