# Deploying the wedding invite

Instructions for an AI agent (or a person) to build and publish this site. Follow the steps in
order; each one ends on a check that must pass before moving on.

- Live site: https://mallikankiit.love/ (the old address, https://aman-roy.github.io/wedding-invite/,
  redirects to it)
- Domain: `mallikankiit.love`, registered at Namecheap. DNS there has four A records for `@`
  (185.199.108.153, .109.153, .110.153, .111.153) and a CNAME for `www` to `aman-roy.github.io`.
- Source repo: https://github.com/aman-roy/wedding-invite (branch `main`)
- Hosting: GitHub Pages, served from the `gh-pages` branch, which holds only the built files.
  `scripts/deploy.sh` builds the site and force-pushes it there. There is no GitHub Actions
  workflow: the `aman-roy` token lacks the `workflow` scope, so publishing is always this script.

## What the site is

A static Next.js export (`output: "export"` in `next.config.ts`): plain HTML, JS and CSS in `out/`,
no server. The 3D pop-up book is drawn in the browser at load time, so there are no image assets
to manage. The site is served from the root of its own domain, so `BASE_PATH` is empty for both the published
build and a local preview. (It would be `/wedding-invite` only if the site went back to
`aman-roy.github.io/wedding-invite/`: run `DOMAIN= scripts/deploy.sh` for that.)

## 1. Prerequisites

Run these and confirm each result:

```bash
node -v                         # v20 or newer
gh auth status                  # lists the account aman-roy
gh auth token -u aman-roy >/dev/null && echo token-ok
```

The machine may have several GitHub accounts logged in, and the *active* one may not be
`aman-roy`. Every GitHub action below therefore uses `aman-roy`'s token explicitly; switching the
active account is not needed. If `aman-roy` is missing, stop and ask the user to run
`gh auth login` for that account.

**Done when:** `token-ok` prints.

## 2. Get the code

If the repo is already on disk, `cd` into it and run `git status`: it should be clean, or contain
only the changes you were asked to make. Otherwise:

```bash
git clone https://github.com/aman-roy/wedding-invite.git
cd wedding-invite
```

Then install exactly the locked dependencies:

```bash
npm ci
```

**Done when:** `npm ci` exits 0.

## 3. Make the requested change (if any)

| To change | Edit |
|-----------|------|
| Names, initials, dates, times, venues, addresses, taglines, dress codes | `lib/wedding.ts` |
| Drawings in the rooms and on the covers | `lib/invite.ts` |
| Loading and "tap to open" messages, buttons, captions | `components/Experience.tsx` |
| The event card that opens when a guest taps it | `components/EventCard.tsx` |
| Default font and line steadiness | `lib/fonts.ts` |
| Colours, sizes, layout of the page around the book | `app/globals.css` |

Conventions the site follows:

- Proper capitalisation: names and places capitalised, sentence case for taglines and messages.
- The number of events must equal the number of rooms: `N` in `lib/fold.ts`, `ROOMS` in
  `lib/invite.ts` and `WEDDING.events` in `lib/wedding.ts` all line up. Adding or removing an event
  means drawing or removing a room, not only editing data.
- Event `start`/`end` are local times without a zone (`"2027-02-10T17:00"`).

**Done when:** the files reflect exactly what was asked, nothing more.

## 4. Check it builds and looks right

```bash
npx tsc --noEmit
rm -rf out && npx next build
```

Both must exit 0, and the build output must end with `(Static) prerendered as static content`.

Then preview the local build (this `out/` has no base path, so it works at the server root):

```bash
python3 -m http.server 4180 --bind 127.0.0.1 -d out
```

Open http://127.0.0.1:4180/ and walk through it: the cover appears with "Tap to open the invite";
tapping the book or that line unfolds the book; the arrows and music button appear only after it opens; every room shows
its invite card; tapping anywhere on an open room opens its details. Add `?to=the%20sharma%20family` to check the
guest name on the cover. If you have a headless browser, take screenshots of the cover and each
room and look at them; if you don't, at least fetch the page and confirm any changed text appears.

Stop the server afterwards by its process ID (`kill <pid>`). Avoid `pkill -f <pattern>`: the
pattern can match the shell running the command and kill it.

**Done when:** both commands pass and the preview shows the change working, with nothing else broken.

## 5. Commit and push the source

Commit with the repo's configured git identity, then push the current branch to `main` with
`aman-roy`'s token:

```bash
git add -A
git commit -m "<what changed, in one line>"
TOKEN="$(gh auth token -u aman-roy)"
git -c credential.helper= -c "credential.helper=!f() { echo username=aman-roy; echo password=$TOKEN; }; f" \
  push origin HEAD:main
```

The local branch may be called something other than `main` (on the original machine it is
`invite`); `HEAD:main` pushes whichever branch you're on. If the push is rejected because `main`
moved, pull first (`git pull --rebase origin main`, same credential flags), re-run step 4, then push.

**Done when:** `git log origin/main -1` shows your commit.

## 6. Publish

```bash
scripts/deploy.sh
```

It rebuilds, adds `.nojekyll` (without it GitHub Pages hides the `_next/` folder) and `CNAME`
(the custom domain; without it GitHub Pages drops the domain), and force-pushes `out/` to
`gh-pages`. Force-pushing is expected: that branch only ever holds the latest build. It prints
`deployed: https://mallikankiit.love/`.

**Done when:** the script prints the `deployed:` line.

### The link preview (WhatsApp, iMessage…)

Sharing the link shows `public/og.jpg`, an invitation card, with the title and description set in
`app/layout.tsx`. The card is drawn from `scripts/og.html` with the wording from `lib/wedding.ts`.
If the names, date or places change, run `scripts/og.sh` (needs chromium and ImageMagick), look at
`public/og.jpg`, commit it, and deploy. WhatsApp remembers a link's preview for a while: to see a
new one straight away, share the link with something added, e.g. `https://mallikankiit.love/?v=2`.

## 7. Verify the live site

GitHub Pages takes one to two minutes to publish. Wait, then:

```bash
GH_TOKEN="$(gh auth token -u aman-roy)" gh api repos/aman-roy/wedding-invite/pages/builds/latest --jq .status
curl -s -o /dev/null -w "%{http_code}\n" https://mallikankiit.love/
```

The first must print `built` (if it prints `building`, wait and retry), the second `200`. Then
confirm your change is live: fetch the page or its CSS/JS and grep for a changed string, or open
the live site in a headless browser and repeat the walk-through from step 4.

**Done when:** status is `built`, the page returns 200, and the change is visible on the live site.
Report the live link and what you checked to the user.

## Troubleshooting

| Symptom | Cause and fix |
|---------|---------------|
| Push refused: "refusing to allow an OAuth App to create or update workflow" | A file under `.github/workflows/` was added. The token can't push workflows: remove it, or ask the user to run `gh auth refresh -u aman-roy -s workflow`. |
| Push authenticates as the wrong user / 403 | The credential flags were left off, so git used the active account. Use the exact push commands above. |
| Live site is a blank page, or its JS/CSS return 404 | Built with a `BASE_PATH` set, or `.nojekyll` missing. Deploy with `scripts/deploy.sh` only. |
| The domain shows a GitHub 404, or the site is back on `aman-roy.github.io/wedding-invite/` | `CNAME` was missing from the published build, so GitHub dropped the domain. Deploy with `scripts/deploy.sh` only, then check `gh api repos/aman-roy/wedding-invite/pages --jq .cname`. |
| Browser warns the certificate is invalid | DNS at Namecheap changed, or the certificate is still being issued. Check the records listed at the top, then `gh api repos/aman-roy/wedding-invite/pages/health`. |
| `tsc` errors pointing into `out/` | `out` must stay in `exclude` in `tsconfig.json`. |
| Pages build status `errored` | Re-run `scripts/deploy.sh`; if it errors again, check `gh api repos/aman-roy/wedding-invite/pages/builds/latest`. |
| Rooms appear only after a long wait, or not at all | Rooms are drawn in background workers (`lib/bake.worker.ts`), with an automatic fallback to the main thread. Check the browser console for errors from the worker. |
