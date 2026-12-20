cat common/start-index

# Recent contributors, from data/contributors (see update-contributors.sh)
CONTRIB_BLOCK=""
if [ -s data/contributors ]
then
  CONTRIB_COUNT="$(wc -l < data/contributors)"
  CONTRIB_LINKS="$(while IFS='|' read -r login commits
  do
    [ "$commits" = 1 ] && unit=commit || unit=commits
    printf '<a class="rv" href="https://github.com/%s" rel="noopener"><b>@%s</b><span>%s %s</span></a>\n' "$login" "$login" "$commits" "$unit"
  done < data/contributors)"
  CONTRIB_BLOCK="<div class=\"contrib\">
      <h3 class=\"rv\">Recent <em>contributors</em></h3>
      <p class=\"sub rv\">${CONTRIB_COUNT} people committed to the main BlackArch repositories over the last 12 months. Thank you.</p>
      <div class=\"cgrid\">
${CONTRIB_LINKS}
      </div>
    </div>"
fi

cat <<EOF
<header class="hero" id="hero">
  <img class="emblem" src="images/logo/ba-logo.png" alt="" aria-hidden="true">
  <canvas id="net" aria-hidden="true"></canvas>
  <div class="scan" aria-hidden="true"></div>
  <div class="hud" aria-hidden="true"><i></i><i></i><i></i><i></i><span class="tr">UTC <b id="utc">--:--:--</b></span><span class="br" id="hudsel">node map</span></div>
  <div class="wrap">
    <div class="hl">
      <span class="pill"><i></i> rolling release &middot; <span id="cnt0">${TOOL_COUNT}</span> packages</span>
      <h1>Arch Linux, <em>sharpened</em> for security research.</h1>
      <p class="lead">The reference penetration testing distribution. A complete arsenal, curated since 2013, one <span class="mono" style="color:var(--text)">pacman</span> command away.</p>
      <div class="cta">
        <a class="btn primary" href="downloads.html">Download the ISO <span aria-hidden="true">&rarr;</span></a>
        <a class="btn ghost" href="#install">Add to existing Arch</a>
      </div>
      <p class="hint">Every dot is a tool &middot; hover to inspect, click to open &middot; press <kbd>/</kbd> to search</p>
    </div>
  </div>
  <div class="legend"><div class="wrap" id="legend" role="group" aria-label="Highlight a phase of an engagement"></div></div>
</header>
<div id="tip" aria-hidden="true"></div>

<div class="marq" aria-hidden="true"><div id="marq"></div></div>
<div class="marq rev" aria-hidden="true"><div id="marq2"></div></div>

<div class="stats">
  <div class="wrap">
    <div class="stat rv"><b data-to="${TOOL_COUNT}">0</b><span>Tools</span></div>
    <div class="stat rv"><b data-to="48" data-cats>0</b><span>Categories</span></div>
    <div class="stat rv"><b data-to="2013">0</b><span>Since</span></div>
    <div class="stat rv"><b>Open</b><span>Source &middot; GPL</span></div>
  </div>
</div>


<section class="about" id="about">
  <div class="wrap">
    <div>
      <p class="kicker rv">About</p>
      <h2 class="rv">An Arch Linux <em>penetration testing</em> distribution.</h2>
      <p class="rv">BlackArch Linux is an <a href="https://archlinux.org/" target="_blank" rel="noopener">Arch Linux</a>-based penetration testing distribution for penetration testers and security researchers. The repository contains <a href="tools.html">${TOOL_COUNT}</a> tools. You can install tools individually or in groups. BlackArch Linux is compatible with existing Arch installs; see the <a href="downloads.html#install-repo">installation instructions</a>.</p>
      <p class="rv">To report bugs and request new tools, visit the <a href="https://github.com/BlackArch/blackarch/issues" target="_blank" rel="noopener">issue tracker</a> on GitHub, stop by <a href="https://matrix.to/#/#BlackArch:matrix.org" target="_blank" rel="noopener">Matrix</a>, or <a href="mailto:team@blackarch.org">email</a> us.</p>
    </div>
    <div class="isoc rv">
      <div><b>Full ISO</b><span>Every tool in the repository at build time, with several window managers. Meant for offline installs.</span></div>
      <div><b>Slim ISO</b><span>A functional system with common, well-known tools, the XFCE desktop and a graphical installer.</span></div>
      <div><b>Netinstall ISO</b><span>A lightweight image that bootstraps a machine with a minimal set of packages. Add only what you need.</span></div>
    </div>
  </div>
</section>

<section id="engagement">
  <div class="wrap">
    <p class="kicker rv">The engagement</p>
    <h2 class="rv">From first packet to <em>final report</em>.</h2>
    <p class="sub rv">Every phase of an assessment, covered by one repository. Pick a phase to filter the arsenal.</p>
    <div class="phases rv" id="phases"></div>
  </div>
</section>

<section id="cmd" style="padding-top:0">
  <div class="wrap duo">
    <div>
      <p class="kicker rv">pacman</p>
      <h2 class="rv">One repository. <em>One command.</em></h2>
      <p class="sub rv">Add BlackArch to any Arch install, then pull in a single tool or an entire discipline. No wrappers, no containers: just packages.</p>
    </div>
    <div class="rv">
      <div class="term" role="img" aria-label="Terminal animation: adding the BlackArch repository and installing tools">
        <header><i></i><i></i><i></i><span>root@blackarch: ~</span></header>
        <pre id="tty"></pre>
      </div>
    </div>
  </div>
</section>

<section id="tools">
  <div class="wrap">
    <p class="kicker rv">The arsenal</p>
    <h2 class="rv">Find any tool in <em>milliseconds</em>.</h2>
    <p class="sub rv">Search the full repository by name or description, then filter by category. Every result installs with a single command.</p>

    <div class="finder rv" id="finder">
      <label class="sbox">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="q" type="search" placeholder="nmap, sqlmap, wifi, fuzzer…" autocomplete="off" spellcheck="false" aria-label="Search tools">
        <small id="rc"></small>
      </label>
      <div class="chips" id="chips" role="group" aria-label="Filter by category"></div>
      <div class="res" id="res" aria-live="polite"></div>
      <div class="fcmd"><code id="fcmd">sudo pacman -S blackarch</code><span>click a tool to copy its command</span></div>
    </div>
  </div>
</section>

<section id="install" style="background:linear-gradient(180deg,var(--bg),var(--bg1) 20%,var(--bg1) 80%,var(--bg));border-block:1px solid var(--line)">
  <div class="wrap">
    <p class="kicker rv">Get started</p>
    <h2 class="rv">Your system, <em>your way</em>.</h2>
    <div class="tabs rv" role="tablist">
      <button class="tab" role="tab" aria-selected="true" data-p="0">Live ISO</button>
      <button class="tab" role="tab" aria-selected="false" data-p="1">Existing Arch</button>
      <button class="tab" role="tab" aria-selected="false" data-p="2">By category</button>
      <button class="tab" role="tab" aria-selected="false" data-p="3">ARM</button>
    </div>
    <div class="tp on" role="tabpanel">
      <div><h3>Boot it. Install it.</h3><p>Official Full, Slim and Netinstall ISOs, plus an OVA image for VirtualBox, VMware and QEMU. For most people we recommend the Netinstall ISO to install only what you need, or the Slim ISO for a minimal set of common tools.</p>
      <div class="warn"><b>Heads up:</b> the Full ISO is highly discouraged for a regular install. It mainly targets offline installation and can cause conflicts on update. The default login for all ISOs and the OVA is <span class="mono">root:blackarch</span>.</div>
      <div class="cta"><a class="btn primary" href="downloads.html#iso-download">Download</a><a class="btn ghost" href="blackarch-install.html">Install tutorial</a></div></div>
      <div class="code"><button class="copy">copy</button><span class="c"># write an ISO to a flash drive (never use UNetbootin)</span>
sudo dd bs=512M status=progress if=file.iso of=/dev/sdX
<span class="c"># then, from the Full or Netinstall medium</span>
sudo blackarch-install</div>
    </div>
    <div class="tp" role="tabpanel">
      <div><h3>Already on Arch?</h3><p>BlackArch is compatible with existing Arch installs and acts as an unofficial user repository. Fetch the strap script, verify its checksum, run it, then update.</p>
      <div class="cta"><a class="btn ghost" href="downloads.html#install-repo">Full instructions</a></div></div>
      <div class="code"><button class="copy">copy</button><span class="c"># fetch, verify the SHA1 sum, run</span>
curl -O https://blackarch.org/strap.sh
echo ${STRAP_CHECKSUM}  strap.sh | sha1sum -c
chmod +x strap.sh
sudo ./strap.sh
sudo pacman -Syu</div>
    </div>
    <div class="tp" role="tabpanel">
      <div><h3>Only what you need.</h3><p>Tools are grouped into <span class="mono">blackarch-*</span> meta packages. Install a full category or a single tool.</p></div>
      <div class="code"><button class="copy">copy</button><span class="c"># list the categories</span>
sudo pacman -Sg | grep blackarch
<span class="c"># install one category, or single tools</span>
sudo pacman -S blackarch-webapp
sudo pacman -S nmap sqlmap</div>
    </div>
    <div class="tp" role="tabpanel">
      <div><h3>On ARM boards.</h3><p>BlackArch is compatible with Arch Linux ARM and supports the Aarch64 platforms it lists. Follow the install instructions for your device on archlinuxarm.org, then add BlackArch as an unofficial user repository.</p>
      <div class="cta"><a class="btn ghost" href="downloads.html#blackarch-arm">ARM details</a></div></div>
      <div class="code"><button class="copy">copy</button><span class="c"># after installing Arch Linux ARM</span>
curl -O https://blackarch.org/strap.sh
chmod +x strap.sh
sudo ./strap.sh</div>
    </div>
  </div>
</section>

<section id="screens">
  <div class="wrap">
    <p class="kicker rv">Desktop</p>
    <h2 class="rv">Beautifully <em>minimal</em>.</h2>
    <p class="sub rv">The Full ISO contains multiple window managers. The Slim ISO features the XFCE desktop environment. Click a screenshot to enlarge it.</p>
    <div class="tabs rv" role="tablist">
      <button class="gt" role="tab" aria-selected="true" data-g="full">Full ISO</button>
      <button class="gt" role="tab" aria-selected="false" data-g="slim">Slim ISO</button>
    </div>
    <div class="shots" data-g="full">
      <button class="shot rv" data-full="images/screenshots/i3.jpg"><img loading="lazy" src="images/screenshots/i3.jpg" alt="BlackArch Linux with i3"><span>i3</span></button>
      <button class="shot rv" data-full="images/screenshots/awesome.jpg"><img loading="lazy" src="images/screenshots/thumbnails/awesome_thumbnail.jpg" alt="BlackArch Linux with awesome"><span>awesome</span></button>
      <button class="shot rv" data-full="images/screenshots/fluxbox.jpg"><img loading="lazy" src="images/screenshots/thumbnails/fluxbox_thumbnail.jpg" alt="BlackArch Linux with fluxbox"><span>fluxbox</span></button>
      <button class="shot rv" data-full="images/screenshots/spectrwm.jpg"><img loading="lazy" src="images/screenshots/thumbnails/spectrwm_thumbnail.jpg" alt="BlackArch Linux with spectrwm"><span>spectrwm</span></button>
      <button class="shot rv" data-full="images/screenshots/lxdm.jpg"><img loading="lazy" src="images/screenshots/thumbnails/lxdm_thumbnail.jpg" alt="BlackArch Linux with lxdm"><span>lxdm</span></button>
      <button class="shot rv" data-full="images/screenshots/grub.jpg"><img loading="lazy" src="images/screenshots/thumbnails/grub_thumbnail.jpg" alt="BlackArch Linux with grub"><span>grub</span></button>
    </div>
    <div class="shots" data-g="slim" hidden>
      <button class="shot rv" data-full="images/screenshots/menu_slim.png"><img loading="lazy" src="images/screenshots/thumbnails/menu_slim.jpg" alt="BlackArch Slim ISO: XFCE menu"><span>XFCE menu</span></button>
      <button class="shot rv" data-full="images/screenshots/menu_slim_two.png"><img loading="lazy" src="images/screenshots/thumbnails/menu_slim_two.jpg" alt="BlackArch Slim ISO: XFCE tools"><span>XFCE tools</span></button>
      <button class="shot rv" data-full="images/screenshots/terminal_slim.png"><img loading="lazy" src="images/screenshots/thumbnails/terminal_slim.jpg" alt="BlackArch Slim ISO: Terminal"><span>Terminal</span></button>
    </div>
  </div>
</section>

<section id="community" style="padding-top:0">
  <div class="wrap">
    <p class="kicker rv">Community</p>
    <h2 class="rv">Built in the open, <em>together</em>.</h2>
    <p class="sub rv">Report bugs and request new tools on the issue tracker, chat on Matrix, or write to the core team at <a href="mailto:team@blackarch.org" style="color:var(--red2)">team@blackarch.org</a>.</p>
    <div class="comm">
      <a class="rv" href="https://github.com/BlackArch/blackarch"><b>GitHub</b><span>Request tools, report bugs, send pull requests.</span><i>&#8599;</i></a>
      <a class="rv" href="https://matrix.to/#/#BlackArch:matrix.org"><b>Matrix</b><span>Talk with the team and other users.</span><i>&#8599;</i></a>
      <a class="rv" href="news.html"><b>News</b><span>Releases, new tools and updates.</span><i>&#8599;</i></a>
      <a class="rv" href="donate.html"><b>Donate</b><span>Help keep mirrors and servers running.</span><i>&#8599;</i></a>
    </div>
  </div>
</section>

<section id="team" style="padding-top:0">
  <div class="wrap">
    <p class="kicker rv">The team</p>
    <h2 class="rv">Backed by <em>volunteers</em>.</h2>
    <p class="sub rv">BlackArch Linux is backed by a team of volunteers. Some of them have chosen to appear in the following list.</p>
    <div class="team rv">
      <ul class="list-group"><li class="list-group-item">
<table id=developers itemscope itemtype="https://www.schema.org/Person">
                                <tr>
                                    <td><b>Name</b></td>
                                    <td><b>Nickname</b></td>
                                    <td><b>E-Mail</b></td>
                                    <td><b>GPG Key</b></td>
                                    <td><b>Role</b></td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Levon Kayan</td>
                                    <td itemprop="additionalName">noptrix</td>
                                    <td itemprop="email">noptrix@blackarch.org</td>
                                    <td><a href="gpgkeys/noptrix.asc" target="_blank">0xD235838E6231C179</a></td>
                                    <td itemprop="jobTitle">Noob</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Antonio Voza</td>
                                    <td itemprop="additionalName">D3vil0p3r</td>
                                    <td itemprop="email">d3vil0p3r@blackarch.org</td>
                                    <td><a href="gpgkeys/d3vil0p3r.asc" target="_blank">0xA3F78B994C2171D5</a></td>
                                    <td itemprop="jobTitle">Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Alia Morozova</td>
                                    <td itemprop="additionalName">anunna</td>
                                    <td itemprop="email">anunna@blackarch.org</td>
                                    <td><a href="gpgkeys/anunna.asc" target="_blank">0xE6A67BD79DB34F2F</a></td>
                                    <td>Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Pedro Freitas</td>
                                    <td itemprop="additionalName">psf</td>
                                    <td itemprop="email">psf@blackarch.org</td>
                                    <td><a href="gpgkeys/psf.asc" target="_blank">0xD19B5EDE9A23FDF3</a></td>
                                    <td itemprop="jobTitle">Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Christopher Downs</td>
                                    <td itemprop="additionalName">dualfade</td>
                                    <td itemprop="email">dualfade@blackarch.org</td>
                                    <td><a href="gpgkeys/dualfade.asc" target="_blank">0x76E2456FB8E1C494</a></td>
                                    <td>Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Stefan Venz</td>
                                    <td itemprop="additionalName">ikstream</td>
                                    <td itemprop="email">ikstream@blackarch.org</td>
                                    <td><a href="gpgkeys/ikstream.asc" target="_blank">0x206477038CAA1975</a></td>
                                    <td>Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Leon L.</td>
                                    <td itemprop="additionalName">Tazmain</td>
                                    <td itemprop="email">tazmain@blackarch.org</td>
                                    <td><a href="gpgkeys/tazmain.asc" target="_blank">0x4CB1EBA0BA75AF84</a></td>
                                    <td itemprop="jobTitle">Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Alexandre Zanni</td>
                                    <td itemprop="additionalName">noraj</td>
                                    <td itemprop="email">noraj@blackarch.org</td>
                                    <td><a href="gpgkeys/noraj.asc" target="_blank">0x2505B21F5BFB05CA</a></td>
                                    <td itemprop="jobTitle">Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Semtex</td>
                                    <td itemprop="additionalName">s7x</td>
                                    <td itemprop="email">s7x@blackarch.org</td>
                                    <td><a href="gpgkeys/s7x.asc" target="_blank">0x204FE13F461E386F</a></td>
                                    <td itemprop="jobTitle">Developer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Erik</td>
                                    <td itemprop="additionalName">deep_m4gic</td>
                                    <td itemprop="email">deep_m4gic@blackarch.org</td>
                                    <td><a href="gpgkeys/deep_m4gic.asc" target="_blank">0x90B8BF85707DE0D2</a></td>
                                    <td itemprop="jobTitle">Designer</td>
                                </tr>
                                <tr>
                                    <td itemprop="givenName">Alexander Rothenberg</td>
                                    <td itemprop="additionalName">EisWiesel</td>
                                    <td itemprop="email">eiswiesel@blackarch.org</td>
                                    <td><a href="gpgkeys/eiswiesel.asc" target="_blank">0xBADCODEBADCODE</a></td>
                                    <td itemprop="jobTitle">WebDesigner</td>
                                </tr>
                            </table>
      </li></ul>
    </div>
    ${CONTRIB_BLOCK}
  </div>
</section>

<div class="final">
  <div class="wrap">
    <h2 class="rv">Ready when <em>you</em> are.</h2>
    <p class="sub rv" style="margin:0 auto">Download the ISO or add the repository to your Arch system in under a minute.</p>
    <div class="cta rv"><a class="btn primary" href="downloads.html">Download BlackArch</a><a class="btn ghost" href="guide.html">Read the guide</a></div>
  </div>
</div>
EOF

cat common/end-index
