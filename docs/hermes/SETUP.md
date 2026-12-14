# Hermes setup on the Mac mini

Status: **not done yet.** None of these steps have been run or verified from the Mac mini, and Hermes has not connected to the repository. The owner, or someone the owner authorises, runs these steps once.

## 1. Dependencies

- macOS with `sips`. It is built in; `media.mjs` needs it.
- **Node.js 22 or newer.** The scripts are plain Node ESM with no npm packages, so there is no `npm install` step.

  ```
  brew install node@22
  node --version
  ```

- **git**: `xcode-select --install`, or `brew install git`.
- **GitHub CLI**: `brew install gh`.
- Optional **cwebp**, so `media.mjs` writes WebP instead of JPEG: `brew install webp`.

No paid services are required.

## 2. Repository access (least privilege)

1. On GitHub, create a **fine-grained personal access token** scoped to the single repository `contractorarsenal/ca-website`, with:
   - Contents: Read and write (needed to push `content/*` branches)
   - Metadata: Read
   - Checks: Read (to read Cloudflare build status)
   - No admin, workflow, secrets or other-repository access
   - A short expiry, renewed deliberately
2. **Protect `main`** before giving Hermes the token. A Contents token can push to any branch, so the protection has to come from GitHub. Add a branch protection rule or ruleset on `main` that:
   - requires a pull request
   - blocks force pushes
   - does not let the Hermes account bypass it

   This is the real safeguard. The scripts' own refusals are a second layer.
3. Store the token in the macOS keychain through gh, never in a file:

   ```
   gh auth login --hostname github.com --git-protocol https --with-token   # paste the token on stdin
   gh auth setup-git
   gh auth status
   ```

   Do not put the token in `.env`, `.dev.vars`, shell profiles, records or commit messages.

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

It makes `approve.mjs` refuse to run, because approval is owner only. No other environment variables are needed, and the content system reads no secrets.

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
node scripts/content/schedule.mjs --list
node scripts/content/report.mjs --base origin/main
which cwebp || echo "cwebp not installed: media.mjs will write JPEG"
```

## 7. First supervised run (with the owner watching)

1. Use one of the files in `docs/hermes/examples/` as a template. Give it a real slug and owner-approved copy. Never submit the `example-` files themselves.
2. Run `create.mjs`, then `preview.mjs`, then `submit.mjs`, as described in `HERMES-CONTENT.md` section 9.
3. Confirm the branch is `content/...`, the commit contains only content-system files, and the Cloudflare check run appears:

   ```
   gh api repos/contractorarsenal/ca-website/commits/<sha>/check-runs
   ```

4. The owner reviews the preview URL, then runs `approve.mjs` and merges, or rejects the change.

## 8. Approval and rollback

These are owner only. See `HERMES-CONTENT.md` section 3 for approval and section 12 for rollback.
