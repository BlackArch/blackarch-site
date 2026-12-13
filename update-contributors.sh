#!/bin/sh

# Generate data/contributors: GitHub accounts that committed to the main
# BlackArch repositories during the last 12 months, most active first.
# Format: <github login>|<number of commits>
# Needs curl and jq. Set GITHUB_TOKEN to raise the API rate limit (optional).

export LC_ALL=C

ORG="BlackArch"
REPOS="blackarch blackarch-iso blackarch-site blackarch-installer blackarch-pkgbuilds blackarch-guide"
OUT="data/contributors"
SINCE="$(date -u -d '12 months ago' +%Y-%m-%dT%H:%M:%SZ)"

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

for repo in $REPOS
do
  page=1
  while :
  do
    resp="$(curl -fsS ${GITHUB_TOKEN:+-H "Authorization: Bearer $GITHUB_TOKEN"} \
      -H "Accept: application/vnd.github+json" \
      "https://api.github.com/repos/$ORG/$repo/commits?since=$SINCE&per_page=100&page=$page")" ||
      { echo "update-contributors: request failed ($repo, page $page)" >&2; exit 1; }

    # Only real user accounts: commits without a GitHub account and bots are skipped
    printf '%s' "$resp" |
      jq -r '.[] | select(.author != null and .author.type == "User") | .author.login' >> "$tmp"

    [ "$(printf '%s' "$resp" | jq 'length')" -lt 100 ] && break
    page=$((page + 1))
  done
done

# Keep only well-formed GitHub logins, so the file is safe to embed in HTML
sort "$tmp" | uniq -c | sort -k1,1nr -k2,2 | awk '{print $2 "|" $1}' |
  grep -E '^[A-Za-z0-9-]+\|[0-9]+$' > "$OUT.new" && mv "$OUT.new" "$OUT"
