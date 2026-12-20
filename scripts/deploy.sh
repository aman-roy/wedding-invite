#!/usr/bin/env bash
# Build the static site and publish it to the gh-pages branch (GitHub Pages serves that branch).
# Usage: scripts/deploy.sh [owner/repo]   (default: aman-roy/wedding-invite)
set -euo pipefail
REPO="${1:-aman-roy/wedding-invite}"
NAME="${REPO#*/}"
OWNER="${REPO%%/*}"
cd "$(dirname "$0")/.."
rm -rf out
BASE_PATH="/$NAME" npx next build
touch out/.nojekyll
TOKEN="$(gh auth token -u "$OWNER")"
cd out
git init -q -b gh-pages
git add -A
git commit -qm "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git -c credential.helper= -c "credential.helper=!f() { echo username=$OWNER; echo password=$TOKEN; }; f" \
  push -qf "https://github.com/$REPO.git" gh-pages
rm -rf .git
echo "deployed: https://$OWNER.github.io/$NAME/"
