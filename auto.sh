#!/bin/sh

set -eu

SITE_REPO="${SITE_REPO:-https://github.com/BlackArch/blackarch-website.git}"
SITE_BRANCH="${SITE_BRANCH:-main}"
SITE_DIR="${SITE_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/blackarch-website}"
SITE_URL="${SITE_URL:-https://www.blackarch.org/}"
FILES_URL="${FILES_URL:-https://blackarch.org/}"
DEST="${DEST:-blackarch.org:/var/www/blackarch/}"
BACKUP_DIR="${BACKUP_DIR:-\$HOME/blackarch-site-backup}"
INDEXNOW="${INDEXNOW:-yes}"

case "$DEST" in
  *:*) DEST_HOST="${DEST%%:*}" DEST_PATH="${DEST#*:}" ;;
  *) DEST_HOST='' DEST_PATH="$DEST" ;;
esac

msg() { printf '[*] %s\n' "$*"; }
warn() { printf '[!] %s\n' "$*" >&2; }
die() { printf '[-] %s\n' "$*" >&2; exit 1; }

usage()
{
  cat << 'EOF'
usage: ./auto.sh [deploy | launch | check | rollback]

  deploy    build the website and copy it to the server (default)
  launch    first deploy: check the server, back up the old pages, deploy,
            check the live site and notify search engines
  check     check the live site
  rollback  put back the pages saved by launch
EOF
}

need()
{
  for cmd in "$@"; do
    command -v "$cmd" > /dev/null 2>&1 || die "$cmd is not installed"
  done
}

check_build_tools()
{
  need git node tar rsync
  [ -z "$DEST_HOST" ] || need ssh
  command -v pnpm > /dev/null 2>&1 || die 'pnpm is not installed (try: corepack enable)'
  node -e 'process.exit(parseInt(process.versions.node, 10) < 22 ? 1 : 0)' ||
    die "Node.js 22 or newer is needed, found $(node --version)"
}

at_dest()
{
  if [ -n "$DEST_HOST" ]; then
    ssh "$DEST_HOST" sh -s
  else
    sh -s
  fi
}

ask()
{
  printf '%s [y/N] ' "$1"
  read -r answer || answer=''
  case "$answer" in
    y | Y | yes | YES) ;;
    *) die 'stopped' ;;
  esac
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
  SITE_DIR="$(cd "$SITE_DIR" && pwd)"
  DIST="$SITE_DIR/src/.vitepress/dist"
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
  rsync --chmod "a+rX,ug+w" -avzzl "$DIST/" "$DEST"
}

deploy()
{
  check_build_tools
  fetch_site
  build_site
  sync_site
  msg 'done'
}

backup_site()
{
  msg "saving the pages that will be replaced (in $BACKUP_DIR on ${DEST_HOST:-this machine})"
  {
    printf 'root="%s"\nbackup="%s"\n' "$DEST_PATH" "$BACKUP_DIR"
    cat << 'EOF'
set -eu
if [ -f "$backup/date" ]; then
  echo "[*] keeping the backup from $(cat "$backup/date")"
  exit 0
fi
cd "$root"
tmp="$backup.tmp"
rm -rf "$tmp"
mkdir -p "$tmp"
: > "$tmp/changed-files"
: > "$tmp/added-files"
: > "$tmp/added-dirs"
while IFS= read -r dir; do
  [ -d "$dir" ] || echo "$dir" >> "$tmp/added-dirs"
done << 'DIRS'
EOF
    (cd "$DIST" && find . -mindepth 1 -type d | sed 's|^\./||' | sort)
    cat << 'EOF'
DIRS
while IFS= read -r file; do
  if [ -e "$file" ]; then
    echo "$file" >> "$tmp/changed-files"
  else
    echo "$file" >> "$tmp/added-files"
  fi
done << 'FILES'
EOF
    (cd "$DIST" && find . -type f | sed 's|^\./||' | sort)
    cat << 'EOF'
FILES
tar -czf "$tmp/changed-files.tar.gz" -T "$tmp/changed-files"
date -u '+%Y-%m-%d %H:%M UTC' > "$tmp/date"
mv "$tmp" "$backup"
echo "[*] saved $(wc -l < "$backup/changed-files") files in $backup"
EOF
  } | at_dest
}

rollback()
{
  [ -z "$DEST_HOST" ] || need ssh
  msg "this puts back the website saved by \"launch\" in $DEST"
  ask 'Put the old website back?'
  {
    printf 'root="%s"\nbackup="%s"\n' "$DEST_PATH" "$BACKUP_DIR"
    cat << 'EOF'
set -eu
if [ ! -f "$backup/date" ]; then
  echo "[-] there is no backup in $backup" >&2
  exit 1
fi
cd "$root"
tar -xzf "$backup/changed-files.tar.gz"
while IFS= read -r file; do
  rm -f -- "$file"
done < "$backup/added-files"
while IFS= read -r dir; do
  case "$dir" in
    '' | . | .. | /* | ../* | */../* | */..) continue ;;
  esac
  if [ -d "$dir" ]; then rm -rf -- "$dir"; fi
done < "$backup/added-dirs"
saved="$(cat "$backup/date")"
mv "$backup" "$backup.restored-$(date -u '+%Y%m%d-%H%M%S')"
echo "[*] the website from $saved is back"
EOF
  } | at_dest
  msg 'if a cron job runs ./auto.sh, stop it, or it deploys the new website again'
}

status() { curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$1" || true; }
location() { curl -s -o /dev/null -w '%{redirect_url}' --max-time 20 "$1" || true; }
page() { curl -s --max-time 20 "$1" || true; }
strap_sum() { curl -s --max-time 20 "${FILES_URL}strap.sh" | sha256sum | cut -d ' ' -f 1; }

ok() { printf '  ok    %s\n' "$*"; }
bad() { printf '  FAIL  %s\n' "$*"; FAILED=$((FAILED + 1)); }
meh() { printf '  warn  %s\n' "$*"; WARNED=$((WARNED + 1)); }

expect()
{
  code="$(status "$1")"
  if [ "$code" = "$2" ]; then ok "$code $1"; else bad "$code $1 (expected $2)"; fi
}

check_site()
{
  need curl
  FAILED=0 WARNED=0

  msg "checking $SITE_URL"
  echo ' new website:'
  for path in '' downloads tools tools.html guide install faq architecture community \
    donate it/ ar/; do
    url="$SITE_URL$path"
    code="$(status "$url")"
    if [ "$code" != 200 ]; then
      bad "$code $url (expected 200)"
    elif page "$url" | grep -q 'assets/app\.'; then
      ok "200 $url"
    else
      bad "200 $url (this is still the old page)"
    fi
  done
  expect "${SITE_URL}no-such-page" 404
  expect "${SITE_URL}sitemap.xml" 200
  if page "${SITE_URL}robots.txt" | grep -q '^Sitemap:'; then
    ok "200 ${SITE_URL}robots.txt"
  else
    bad "${SITE_URL}robots.txt is not the new one"
  fi

  echo ' repository files, must not change:'
  for path in strap.sh blackarch-mirrorlist blackarch/blackarch/os/x86_64/blackarch.db \
    blackarch/ keyring/ gpgkeys/noptrix.asc rss.xml blackarch-guide-en.pdf \
    images/screenshots/menu_slim.png; do
    expect "$FILES_URL$path" 200
  done

  echo ' redirects (recommended, see the README):'
  if [ "$FILES_URL" != "$SITE_URL" ]; then
    to="$(location "${FILES_URL}tools")"
    if [ "$to" = "${SITE_URL}tools" ]; then
      ok "301 ${FILES_URL}tools -> $to"
    else
      meh "${FILES_URL}tools does not redirect to ${SITE_URL}tools"
    fi
  fi
  for old in webapp.html:tools blackarch-install.html:install; do
    from="$SITE_URL${old%%:*}"
    to="$(location "$from")"
    case "$to" in
      */"${old#*:}") ok "301 $from -> $to" ;;
      *) meh "$from does not redirect to /${old#*:}" ;;
    esac
  done

  if [ "$FAILED" -gt 0 ]; then
    warn "$FAILED checks failed, $WARNED warnings"
    return 1
  fi
  msg "all checks passed, $WARNED warnings"
}

launch()
{
  check_build_tools
  need curl sha256sum

  msg "checking $DEST"
  printf 'test -w "%s" && test -f "%s/strap.sh" && test -d "%s/blackarch"\n' \
    "$DEST_PATH" "$DEST_PATH" "$DEST_PATH" | at_dest ||
    die "$DEST is not the blackarch.org web root (with strap.sh and blackarch/), or it is not writable"

  msg "checking that nginx serves clean URLs (${SITE_URL}downloads)"
  code="$(status "${SITE_URL}downloads")"
  if [ "$code" != 200 ]; then
    die "${SITE_URL}downloads returned $code. Nothing was changed. Add this to the
    nginx server block, reload nginx and run ./auto.sh launch again:

    location / {
        try_files \$uri \$uri.html \$uri/ =404;
    }
    error_page 404 /404.html;"
  fi
  strap_before="$(strap_sum)"

  fetch_site
  build_site

  cat << EOF

  website   $SITE_REPO ($SITE_BRANCH)
  address   $SITE_URL
  copy to   $DEST
  backup    $BACKUP_DIR on ${DEST_HOST:-this machine}

EOF
  ask 'Deploy the new website now?'

  backup_site
  sync_site

  if ! check_site; then
    warn 'the new website does not work as it should: see FAIL above'
    die 'to put the old website back: ./auto.sh rollback'
  fi
  [ "$(strap_sum)" = "$strap_before" ] || die 'strap.sh changed during the deploy! Check it now'
  ok 'strap.sh is unchanged'

  if [ "$INDEXNOW" != no ]; then
    msg 'telling search engines about the new pages (IndexNow)'
    (cd "$SITE_DIR" && SITE_URL="$SITE_URL" pnpm --silent seo:indexnow) ||
      warn "IndexNow failed. Try again later: cd $SITE_DIR && SITE_URL=$SITE_URL pnpm seo:indexnow"
  fi

  msg "the new website is live: $SITE_URL"
  msg 'if something is wrong: ./auto.sh rollback'
}

main()
{
  case "${1:-deploy}" in
    deploy) deploy ;;
    launch) launch ;;
    check) check_site ;;
    rollback) rollback ;;
    -h | --help | help) usage ;;
    *) usage >&2 && exit 1 ;;
  esac
}

main "$@"
