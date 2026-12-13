/* BlackArch site: behaviour shared by every page (no dependencies) */
(function () {
  'use strict';
  var d = document;

  /* nav: solid background once scrolled + reading progress bar */
  var nav = d.getElementById('nav'), bar = d.getElementById('bar');
  function onScroll() {
    var y = window.pageYOffset || 0;
    if (nav) nav.classList.toggle('s', y > 20);
    if (bar) {
      var h = d.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? y / h * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* nav: mobile toggle */
  var tog = d.getElementById('navtog');
  if (tog && nav) {
    tog.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      tog.setAttribute('aria-expanded', o);
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { nav.classList.remove('open'); tog.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* nav: highlight the current section */
  var here = (location.pathname.split('/').pop() || 'index.html');
  var links = [].slice.call(d.querySelectorAll('#menu a'));
  var hit = links.filter(function (a) { return a.getAttribute('href') === here; })[0];
  if (!hit && d.querySelector('.breadcrumb a[href="tools.html"]')) {
    hit = links.filter(function (a) { return a.getAttribute('href') === 'tools.html'; })[0];
  }
  if (hit) hit.setAttribute('aria-current', 'page');

  /* FAQ accordion (replaces bootstrap collapse) */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toggle="collapse"]');
    if (!t) return;
    e.preventDefault();
    var target = d.querySelector(t.getAttribute('href'));
    if (!target) return;
    var open = !target.classList.contains('in');
    var parent = t.getAttribute('data-parent') && d.querySelector(t.getAttribute('data-parent'));
    if (parent) {
      [].forEach.call(parent.querySelectorAll('.collapse.in'), function (c) {
        c.classList.remove('in');
        if (c.closest('.panel')) c.closest('.panel').classList.remove('open');
      });
    }
    target.classList.toggle('in', open);
    if (target.closest('.panel')) target.closest('.panel').classList.toggle('open', open);
  });

  /* donate page: show the bitcoin address / "soon" notes */
  d.addEventListener('click', function (e) {
    var b = e.target.closest('.act-bitcoin'), out = d.querySelector('.act-display');
    if (b && out) out.textContent = '1KiXHGytUEo4Ug6Pjnmf7bs9ss3Ay1w5Uy';
  });

  /* "/" focuses the tool filter on list pages */
  d.addEventListener('keydown', function (e) {
    var s = d.getElementById('searchTools');
    if (s && e.key === '/' && d.activeElement !== s && !/input|textarea/i.test(d.activeElement.tagName)) {
      e.preventDefault();
      s.focus();
    }
  });
})();

/* cursor spotlight (fine pointers only) */
(function () {
  if (matchMedia('(pointer:coarse),(prefers-reduced-motion:reduce)').matches) return;
  var r = document.documentElement, raf = 0, x = 0, y = 0;
  r.classList.add('spot');
  addEventListener('pointermove', function (e) {
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(function () {
      raf = 0; r.style.setProperty('--cx', x + 'px'); r.style.setProperty('--cy', y + 'px');
    });
  }, { passive: true });

  /* magnetic buttons */
  [].forEach.call(document.querySelectorAll('.btn'), function (b) {
    b.addEventListener('pointermove', function (e) {
      var q = b.getBoundingClientRect();
      b.style.setProperty('--tx', ((e.clientX - q.left - q.width / 2) * .22).toFixed(1) + 'px');
      b.style.setProperty('--ty', ((e.clientY - q.top - q.height / 2) * .32).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', function () { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });
})();

/* main title: letters decrypt into place */
(function () {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var el = document.querySelector('.hl h1') || document.querySelector('.page-header-title h1');
  if (!el) return;
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  var chars = [], words = [], G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&<>[]{}=+*/';
  (function wrap(n) {
    [].slice.call(n.childNodes).forEach(function (c) {
      if (c.nodeType === 3) {
        var f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
          var ws = document.createElement('span'); ws.className = 'sw'; ws.setAttribute('aria-hidden', 'true');
          w.split('').forEach(function (ch) {
            var s = document.createElement('span'); s.textContent = ch; ws.appendChild(s); chars.push({ s: s, c: ch });
          });
          words.push(ws); f.appendChild(ws);
        });
        c.parentNode.replaceChild(f, c);
      } else if (c.nodeType === 1) wrap(c);
    });
  })(el);
  el.classList.add('scr-pre');
  var started = false;
  function start() {
    if (started) return; started = true;
    (document.fonts && document.fonts.ready || Promise.resolve()).then(function () {
      words.forEach(function (w) { w.dataset.w = w.getBoundingClientRect().width; });
      words.forEach(function (w) { w.style.width = w.dataset.w + 'px'; });
      el.classList.remove('scr-pre');
      var t0 = performance.now();
      (function tick(now) {
        var t = now - t0, done = true;
        chars.forEach(function (o, i) {
          if (t >= 220 + i * 34) {
            if (o.s.textContent !== o.c) o.s.textContent = o.c;
            o.s.classList.remove('scr');
          } else {
            done = false; o.s.classList.add('scr');
            if (Math.random() < .55) o.s.textContent = G[(Math.random() * G.length) | 0];
          }
        });
        if (done) words.forEach(function (w) { w.style.width = ''; });
        else requestAnimationFrame(tick);
      })(t0);
    });
  }
  var boot = document.getElementById('boot');
  if (boot && !document.documentElement.classList.contains('nb')) {
    addEventListener('ba-start', start, { once: true });
    setTimeout(start, 4200);
  } else start();
})();

/* ambient background for the fully dark pages: organic flow-field particles + drifting light */
(function () {
  if (document.querySelector('.hero') || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var c = document.createElement('canvas');
  c.id = 'amb'; c.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(c, document.body.firstChild);
  var x = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = 0, H = 0, P = [], mx = -9999, my = -9999, t0 = performance.now();
  var COL = ['255,84,104', '217,180,106', '143,184,255'];
  var ORB = [
    { x: .18, y: .30, r: .50, c: '224,41,63', a: .11, s: .07, p: 0 },
    { x: .82, y: .72, r: .55, c: '110,140,255', a: .075, s: .05, p: 2 },
    { x: .62, y: .12, r: .38, c: '217,180,106', a: .055, s: .06, p: 4 }
  ];
  function size() {
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(120, W * H / 15000)); P = [];
    for (var i = 0; i < n; i++) {
      var r = Math.random();
      P.push({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, s: .6 + Math.random() * 1.7, h: r < .55 ? 0 : r < .82 ? 1 : 2, ph: Math.random() * 6.28 });
    }
  }
  size(); addEventListener('resize', size);
  addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', function () { mx = my = -9999; });
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    var t = (now - t0) * .001, i, j, p, q;
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
    /* slow drifting light */
    ORB.forEach(function (o) {
      var ox = (o.x + Math.sin(t * o.s + o.p) * .13) * W, oy = (o.y + Math.cos(t * o.s * 1.3 + o.p) * .10) * H, R = o.r * Math.max(W, H) * (1 + Math.sin(t * .2 + o.p) * .06);
      var g = x.createRadialGradient(ox, oy, 0, ox, oy, R);
      g.addColorStop(0, 'rgba(' + o.c + ',' + o.a + ')'); g.addColorStop(1, 'rgba(' + o.c + ',0)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
    x.globalCompositeOperation = 'lighter';
    /* particles follow a smooth, ever-changing flow field */
    for (i = 0; i < P.length; i++) {
      p = P[i];
      var a = Math.sin(p.x * .0031 + t * .16) * Math.cos(p.y * .0027 - t * .12) * 6.283 + Math.sin(t * .07 + p.ph);
      p.vx += (Math.cos(a) * .42 - p.vx) * .035; p.vy += (Math.sin(a) * .42 - p.vy) * .035;
      var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 24000) { var d = Math.sqrt(d2) || 1, f = (1 - d / 155) * .5; p.vx += dx / d * f; p.vy += dy / d * f; }
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    }
    for (i = 0; i < P.length; i++) {
      p = P[i];
      for (j = i + 1; j < P.length; j++) {
        q = P[j]; var ex = p.x - q.x, ey = p.y - q.y, dd = ex * ex + ey * ey;
        if (dd < 12100) {
          x.strokeStyle = 'rgba(' + COL[p.h] + ',' + (.17 * (1 - Math.sqrt(dd) / 110)).toFixed(3) + ')';
          x.lineWidth = .7; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke();
        }
      }
      var tw = .35 + .35 * Math.sin(t * 1.3 + p.ph);
      x.fillStyle = 'rgba(' + COL[p.h] + ',' + tw.toFixed(3) + ')';
      x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.2832); x.fill();
      if (p.s > 1.8) { x.fillStyle = 'rgba(' + COL[p.h] + ',' + (tw * .16).toFixed(3) + ')'; x.beginPath(); x.arc(p.x, p.y, p.s * 4, 0, 6.2832); x.fill(); }
    }
  }
  requestAnimationFrame(frame);
})();

/* tool list pages: filter rows by name or description (called from inline onkeyup) */
function searchTools() {
  var input = document.getElementById('searchTools');
  var table = document.getElementById('tbl-minimalist');
  if (!input || !table) return;
  var filter = input.value.toUpperCase();
  var rows = table.getElementsByTagName('tr');
  for (var i = 0; i < rows.length; i++) {
    var cells = rows[i].getElementsByTagName('td');
    if (!cells.length) continue;
    var name = cells[0].textContent || '';
    var desc = cells[2] ? (cells[2].textContent || '') : '';
    rows[i].style.display =
      (name.toUpperCase().indexOf(filter) > -1 || desc.toUpperCase().indexOf(filter) > -1) ? '' : 'none';
  }
}
