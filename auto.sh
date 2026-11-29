#!/bin/sh

set -eu

SITE_REPO="${SITE_REPO:-https://github.com/BlackArch/blackarch-website.git}"
SITE_BRANCH="${SITE_BRANCH:-main}"
SITE_DIR="${SITE_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/blackarch-website}"
SITE_URL="${SITE_URL:-https://www.blackarch.org/}"
DEST="${DEST:-blackarch.org:/var/www/blackarch/}"

msg() { echo "[*] $*"; }
warn() { echo "[!] $*" >&2; }
die() { echo "[-] $*" >&2; exit 1; }

check_tools()
{
  for cmd in git node tar rsync; do
    command -v "$cmd" > /dev/null 2>&1 || die "$cmd is not installed"
  done
  command -v pnpm > /dev/null 2>&1 || die 'pnpm is not installed (try: corepack enable)'
  node -e 'process.exit(parseInt(process.versions.node, 10) < 22 ? 1 : 0)' ||
    die "Node.js 22 or newer is needed, found $(node --version)"
}

fetch_site()
{
  if [ -d "$SITE_DIR/.git" ]; then
    msg "updating $SITE_DIR"
    git -C "$SITE_DIR" remote set-url origin "$SITE_REPO"
    git -C "$SITE_DIR" fetch --quiet origin "$SITE_BRANCH"
    git -C "$SITE_DIR" checkout --quiet --force -B "$SITE_BRANCH" "origin/$SITE_BRANCH"
    git -C "$SITE_DIR" clean --quiet -d --force
  else
    msg "cloning $SITE_REPO into $SITE_DIR"
    mkdir -p "$(dirname "$SITE_DIR")"
    git clone --quiet --branch "$SITE_BRANCH" "$SITE_REPO" "$SITE_DIR"
  fi
}

build_site()
{
  cd "$SITE_DIR"
  export HUSKY=0

  msg 'installing dependencies'
  pnpm install --frozen-lockfile

  msg 'updating the tools list from the package database'
  pnpm sync:tools || warn 'could not update the tools list, using the one in the repository'

  msg "building for $SITE_URL"
  SITE_URL="$SITE_URL" pnpm build
}

sync_site()
{
  msg "copying to $DEST"
  rsync --chmod "a+rX,ug+w" -avzzl "$SITE_DIR/src/.vitepress/dist/" "$DEST"
}

main()
{
  check_tools
  fetch_site
  build_site
  sync_site
  msg 'done'
}

main "$@"
