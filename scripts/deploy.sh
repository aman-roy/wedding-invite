#!/usr/bin/env bash
# Build the static site and publish it to the gh-pages branch (GitHub Pages serves that branch).
# Usage: scripts/deploy.sh [owner/repo]   (default: aman-roy/wedding-invite)
# The site is served from the custom domain below, at its root. Run with DOMAIN= (empty) to build
# for https://<owner>.github.io/<repo>/ instead.
set -euo pipefail
REPO="${1:-aman-roy/wedding-invite}"
DOMAIN="${DOMAIN-mallikankiit.love}"
NAME="${REPO#*/}"
OWNER="${REPO%%/*}"
cd "$(dirname "$0")/.."
rm -rf out
if [ -n "$DOMAIN" ]; then
  SITE_URL="https://$DOMAIN/" BASE_PATH="" npx next build
  # GitHub Pages reads the custom domain from this file; without it the domain is dropped
  echo "$DOMAIN" > out/CNAME
  URL="https://$DOMAIN/"
else
  SITE_URL="https://$OWNER.github.io/$NAME/" BASE_PATH="/$NAME" npx next build
  URL="https://$OWNER.github.io/$NAME/"
fi
touch out/.nojekyll
TOKEN="$(gh auth token -u "$OWNER")"
cd out
git init -q -b gh-pages
git add -A
git commit -qm "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git -c credential.helper= -c "credential.helper=!f() { echo username=$OWNER; echo password=$TOKEN; }; f" \
  push -qf "https://github.com/$REPO.git" gh-pages
rm -rf .git
echo "deployed: $URL"
