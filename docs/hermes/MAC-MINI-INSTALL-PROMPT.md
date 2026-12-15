# Copy-and-paste prompt: install Hermes content tooling on ACE's Mac mini

Paste everything between the two lines below into Claude Code on the Mac mini. It installs and connects the tooling, verifies it with read-only commands, and stops before any real content is created.

---

You are setting up the Contractor Arsenal content tooling ("Hermes") on this Mac mini. The repository is `contractorarsenal/ca-website` on GitHub. Hermes is NOT connected yet; your job is the first installation only. Work step by step, show me each command before you run it, and report honestly what worked and what did not. Do not claim anything was tested beyond the exact read-only commands listed here.

RULES FOR THIS WHOLE SESSION (do not break any of them):
- Do not open Chrome, Chromium, Safari or any browser. No Playwright, Puppeteer, Lighthouse, screenshots or screen recordings. Do not open localhost.
- Do not run tests or any command other than the installation and read-only verification commands below.
- Never push to `main`. Never merge anything. Never deploy. Never force-push.
- Never create, update, submit, approve, schedule or publish content. Do not run `create.mjs`, `update.mjs`, `media.mjs`, `preview.mjs`, `submit.mjs`, `approve.mjs`, `schedule.mjs --at`, or `build.mjs` without `--dry-run`/`--check`.
- Never change GitHub settings, including branch protection. Only read them.
- Never print, echo, log or write the GitHub token anywhere: not to a file, not to a shell profile, not to `.env`, not to your reply. It goes only into `gh auth login --with-token` via stdin.
- If anything fails or looks different from what is described, stop and tell me instead of working around it.

STEP 1. Check prerequisites (read-only):
```
sw_vers
which brew && brew --version
which node && node --version
which git && git --version
which gh && gh --version
which cwebp || echo "cwebp not installed"
which sips
```
Node must be 22 or newer.

STEP 2. Install what is missing, after telling me what you are about to install:
```
brew install node@22      # only if node is missing or older than 22; follow brew's PATH instructions
brew install git          # only if git is missing (or xcode-select --install)
brew install gh           # only if gh is missing
brew install webp         # optional: lets media.mjs write WebP instead of JPEG
```
There is no `npm install`: the scripts have no npm dependencies.

STEP 3. Authenticate GitHub. Ask me to create (or hand you) a fine-grained personal access token with access to ONLY the repository `contractorarsenal/ca-website`, with: Contents read/write, Pull requests read/write, Metadata read, optionally Checks read, and nothing else, with a short expiry. Then run this interactively and let me paste the token myself on stdin (do not ask me to paste it into the chat):
```
gh auth login --hostname github.com --git-protocol https --with-token
gh auth setup-git
gh auth status
```
If `gh auth status` shows a different account or broader scopes than expected, stop and tell me.

STEP 4. Clone and configure:
```
git clone https://github.com/contractorarsenal/ca-website.git ~/ca-website
cd ~/ca-website
git config user.name "Hermes (Contractor Arsenal content agent)"
```
Then check that the tooling is on the default branch: `ls scripts/content/build.mjs HERMES-CONTENT.md`. If they are missing, the website redesign has not been merged into `main` yet. Stop and tell me; do not check out other branches unless I tell you which one.
Ask me which email address to use, then run `git config user.email "<that address>"`. Do not guess it.

STEP 5. Set the Hermes environment variable. Ask me how Hermes is launched on this machine (launch agent, shell profile used only by Hermes, its own config file). Add `CA_CONTENT_AGENT=1` to the environment Hermes runs in. If I do not know, explain the options and wait. This variable makes `approve.mjs` (owner-only) refuse to run.

STEP 6. Install the Hermes skill. Ask me where Hermes reads its skills or instructions. Copy or symlink `~/ca-website/docs/hermes/SKILL.md` there, and point Hermes at `~/ca-website/HERMES-CONTENT.md` as its reference. If I do not know the location, do not guess: list what you found and wait.

STEP 7. Verify with read-only commands only:
```
cd ~/ca-website
node --version
gh auth status
git remote -v
git fetch origin && git status
node scripts/content/validate.mjs
node scripts/content/build.mjs --dry-run
node scripts/content/schedule.mjs --list
gh api repos/contractorarsenal/ca-website/branches/main/protection
```
- `validate.mjs` should end with "All records valid." Warnings are fine; report them.
- `build.mjs --dry-run` writes nothing. Confirm afterwards with `git status` that the working tree is still clean. If any file changed, stop and tell me.
- If the protection call returns 404 "Branch not protected" (or anything showing that pushes to `main` are not restricted), report that `main` is NOT protected and that Hermes must not be given write access until I add protection: require a pull request, require 1 approval from me, restrict pushes to me, block force pushes and deletions, no bypass for the Hermes account. Do not change it yourself.

STEP 8. Read `~/ca-website/HERMES-CONTENT.md` and `~/ca-website/docs/hermes/SETUP.md` in full, and tell me if anything in them does not match what you found on this machine.

STEP 9. STOP. Do not create, submit or publish any content. Report back with:
1. What you installed, and the versions.
2. Which GitHub account is authenticated, and the token permissions as `gh auth status` shows them (never the token itself).
3. Where the repo is cloned, and the result of each verification command.
4. Whether `main` is protected, and exactly what is missing if not.
5. Where `CA_CONTENT_AGENT=1` was set, and where the skill was installed (or that you are waiting for me).
6. Anything that still needs to be done before Hermes can do its first supervised run (described in `docs/hermes/SETUP.md` section 8).

---
