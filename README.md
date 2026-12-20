Website
=======
The website is https://github.com/BlackArch/blackarch-website. Change the pages
there.

**./auto.sh** updates the tools list, builds the website and copies it to
blackarch.org. It uses ../blackarch-website and clones it if it is missing.
Needs git, rsync, tar, Node.js 22 or newer and pnpm.

Every day at 02:00 with cron (ssh to blackarch.org must work without a password):

    0 2 * * * /path/to/blackarch-site/auto.sh > /tmp/blackarch-site.log 2>&1

Never add --delete to rsync: the same folder holds the package repository, the
ISOs, the keyring and strap.sh.

Do not run generate-site.sh and sync.sh, they put the old website back.

Old website
===========

Quick start
===========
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

Unimportant/Obvious things
==========================
**css/**             - style sheets

**images/**          - images

**extra/**   	     - contains some scripts to enhanced the SEO / Rss...

**favicon.ico**      - favicon
