Deploying the website
=====================
The website is built from https://github.com/BlackArch/blackarch-website (VitePress).
Changes to the pages go there.

**./auto.sh** clones it, updates its tools list from the package database,
builds it for https://www.blackarch.org/ and copies it to
blackarch.org:/var/www/blackarch/ with rsync.

Needs git, Node.js 22 or newer, pnpm 10 (`corepack enable`), tar and rsync.
SITE_REPO, SITE_BRANCH, SITE_DIR, SITE_URL and DEST change the defaults (see
the top of auto.sh).

Never run rsync with --delete against /var/www/blackarch: the same folder holds
the package repository, the ISOs, the keyring and strap.sh.

The links have no .html (/tools), so nginx has to look for tools.html:

    location / {
        try_files $uri $uri.html $uri/ =404;
    }
    error_page 404 /404.html;

Old site
========
The shell generator below is no longer used by auto.sh. To put the old site
back: ./update-tools.sh && ./generate-site.sh && ./sync.sh

Quick start (old site)
======================
1. Make changes. Usually only modify files in common/ and generators/
2. maybe ./update-tools.sh to update data/tools
3. ./generate-site.sh

Important things
================
**common/**          - common site pieces (e.g. header, footer)

**data/tools**       - a list of tools

**generators/**      - each script here generates a page/item

**gpgkeys/**         - gpg keys for developers

**generate-site.sh** - calls each generator in generators/

**update-tools.sh**  - updates 'data/tools'

**sync.sh**          - syncs the local site to the remote

**auto.sh**          - builds the new website and copies it to the remote

Unimportant/Obvious things
==========================
**css/**             - style sheets

**images/**          - images

**extra/**   	     - contains some scripts to enhanced the SEO / Rss...

**favicon.ico**      - favicon
