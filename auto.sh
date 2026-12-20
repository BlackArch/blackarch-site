#!/bin/sh

set -e

DEST="${DEST:-blackarch.org:/var/www/blackarch/}"

cd "$(dirname "$0")/.."
[ -d blackarch-website ] || git clone https://github.com/BlackArch/blackarch-website.git
cd blackarch-website

git checkout -q -- src/data/tools
git clean -fdq src/data/tools
git pull --ff-only
pnpm install --frozen-lockfile
pnpm sync:tools
pnpm build
rsync --chmod "a+rX,ug+w" -avzzl src/.vitepress/dist/ "$DEST"
