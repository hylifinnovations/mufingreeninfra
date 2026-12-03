/* Mufin Green Infra — site interactions */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header on scroll ---------- */
  var header = $('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  /* ---------- scroll progress + floating actions ---------- */
  var prog = $('.progress'), fab = $('.fab');
  function onScroll2() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (prog) prog.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    if (fab) fab.classList.toggle('show', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll2, { passive: true });
  onScroll2();

  /* ---------- mega menu: load its images on first use ---------- */
  var menu = $('.menu');
  if (menu) {
    var warmMenu = function () { $$('img[data-src]', menu).forEach(function (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); }); menu.removeEventListener('pointerenter', warmMenu); menu.removeEventListener('focusin', warmMenu); };
    menu.addEventListener('pointerenter', warmMenu); menu.addEventListener('focusin', warmMenu);
  }
  /* ---------- dropdowns (touch / keyboard) ---------- */
  $$('.menu > li > button.menu-link').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var li = btn.parentElement, open = li.classList.contains('open');
      $$('.menu > li.open').forEach(function (x) { x.classList.remove('open'); x.querySelector('.menu-link').setAttribute('aria-expanded', 'false'); });
      if (!open) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      e.stopPropagation();
    });
  });
  document.addEventListener('click', function () { $$('.menu > li.open').forEach(function (x) { x.classList.remove('open'); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { $$('.menu > li.open').forEach(function (x) { x.classList.remove('open'); }); closeDrawer(); }
  });

  /* ---------- mobile drawer ---------- */
  var drawer = $('.drawer');
  function openDrawer() { if (!drawer) return; drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); drawer.removeAttribute('inert'); document.body.classList.add('lock'); var c = $('.drawer-close'); if (c) c.focus(); }
  function closeDrawer() { if (!drawer || !drawer.classList.contains('open')) return; drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); drawer.setAttribute('inert', ''); document.body.classList.remove('lock'); var b = $('.burger'); if (b) b.focus(); }
  $$('.burger').forEach(function (b) { b.addEventListener('click', openDrawer); });
  $$('.drawer-close').forEach(function (b) { b.addEventListener('click', closeDrawer); });
  $$('.drawer a').forEach(function (a) { a.addEventListener('click', closeDrawer); });

  /* ---------- reveal on scroll + counters ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var suffix = el.getAttribute('data-suffix') || '', prefix = el.getAttribute('data-prefix') || '';
    var start = null, dur = 1400;
    function fmt(v) { return prefix + v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix; }
    function step(t) { if (!start) start = t; var p = Math.min(1, (t - start) / dur); var e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.hasAttribute('data-count')) animateCount(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal, [data-count]').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- hero video ---------- */
  var vid = $('.hero video');
  if (vid) {
    vid.muted = true;
    var conn = navigator.connection || {};
    var slow = conn.saveData || /(^|-)2g/.test(conn.effectiveType || '');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var startVideo = function () {
      if (slow || reduce) return;
      vid.src = (window.innerWidth < 768 || window.innerHeight > window.innerWidth) ? vid.getAttribute('data-src-sm') : vid.getAttribute('data-src-lg');
      var p = vid.play && vid.play(); if (p && p.catch) p.catch(function () {});
    };
    if (document.readyState === 'complete') setTimeout(startVideo, 300); else window.addEventListener('load', function () { setTimeout(startVideo, 300); });
    var tg = $('.video-toggle');
    if (tg) tg.addEventListener('click', function () {
      if (!vid.src) startVideo();
      if (vid.paused) { vid.play(); tg.setAttribute('aria-label', 'Pause background video'); tg.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'; }
      else { vid.pause(); tg.setAttribute('aria-label', 'Play background video'); tg.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>'; }
    });
  }

  /* ---------- expanding panels ---------- */
  $$('.panels').forEach(function (wrap) {
    var items = $$('.xpanel', wrap);
    function act(it) { items.forEach(function (x) { var on = x === it; x.classList.toggle('active', on); x.setAttribute('aria-expanded', on ? 'true' : 'false'); }); }
    items.forEach(function (it) {
      it.addEventListener('click', function (e) { if (!it.classList.contains('active')) { e.preventDefault(); act(it); } });
      it.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover) and (min-width:981px)').matches) act(it); });
      it.addEventListener('focus', function () { act(it); });
    });
  });

  /* ---------- tabs ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function sel(t) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; var pnl = document.getElementById(x.getAttribute('aria-controls')); if (pnl) pnl.hidden = !on; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return;
        var nx = tabs[(i + n + tabs.length) % tabs.length]; nx.focus(); sel(nx);
      });
    });
    var hash = location.hash.replace('#', '');
    var byHash = tabs.filter(function (t) { return t.getAttribute('data-hash') === hash; })[0];
    if (byHash) sel(byHash);
  });

  /* ---------- accordion ---------- */
  $$('.acc-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      document.getElementById(b.getAttribute('aria-controls')).hidden = open;
    });
  });

  /* ---------- gallery filter ---------- */
  $$('[data-filter-group]').forEach(function (bar) {
    var target = document.getElementById(bar.getAttribute('data-filter-group'));
    $$('.filter-btn', bar).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.filter-btn', bar).forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true');
        var f = btn.getAttribute('data-filter');
        $$('[data-cat]', target).forEach(function (it) { it.classList.toggle('is-hidden', f !== 'all' && (' ' + it.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') < 0); });
      });
    });
  });

  /* ---------- sticky page tabs: scroll spy ---------- */
  var ptabs = $$('.page-tabs a[href^="#"]');
  if (ptabs.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) ptabs.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ptabs.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) spy.observe(s); });
  }

  /* ---------- forms -> send-enquiry.php (fallback: email app) ---------- */
  function mailtoFallback(form) {
    var to = form.getAttribute('data-mailto'), subj = form.getAttribute('data-subject') || 'Website enquiry';
    var lines = $$('input, select, textarea', form).filter(function (f) { return f.name && f.value && f.type !== 'hidden' && f.type !== 'file' && f.name !== 'website'; })
      .map(function (f) { return (f.getAttribute('data-label') || f.name) + ': ' + f.value; });
    window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  function startDownload(form) {
    var url = form.getAttribute('data-download'); if (!url) return;
    var a = document.createElement('a'); a.href = url; a.download = ''; document.body.appendChild(a); a.click(); a.remove();
    var m = $('.form-success', form); if (m) m.innerHTML += ' <a href="' + url + '" download style="color:inherit;text-decoration:underline">Click here if it doesn\u2019t start.</a>';
  }
  $$('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = $('button[type="submit"]', form), msg = $('.form-success', form), label = btn ? btn.innerHTML : '';
      var show = function (text, ok) { if (msg) { msg.textContent = text; msg.style.background = ok ? '' : '#FDECEC'; msg.style.color = ok ? '' : '#A12020'; } form.classList.add('sent'); };
      if (form.hasAttribute('data-download') && (!window.fetch || location.protocol === 'file:')) { show('Your download is starting.', true); startDownload(form); return; }
      if (!form.hasAttribute('data-ajax') || !window.fetch || location.protocol === 'file:') { mailtoFallback(form); show('Your email app should open now — just hit send.', true); return; }
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (r.status === 403 || r.status === 404 || r.status === 405) throw new Error('unavailable');
          return r.json().then(function (d) { return { ok: r.ok && d.ok, d: d }; });
        })
        .then(function (res) {
          if (res.ok) { show(res.d.message || 'Thank you! We will contact you soon.', true); form.reset(); startDownload(form); }
          else show(res.d.message || 'Something went wrong. Please try again.', false);
        })
        .catch(function () {
          if (form.hasAttribute('data-download')) { show('Your download is starting.', true); startDownload(form); return; }
          mailtoFallback(form); show('Opening your email app to send this instead…', true);
        })
        .then(function () { if (btn) { btn.disabled = false; btn.innerHTML = label; } });
    });
  });

  /* ---------- prefill contact form from calculator link ---------- */
  try {
    var dq = new URLSearchParams(location.search).get('depot'), dta = dq && $('textarea[name="msg"]');
    if (dta && !dta.value) dta.value = 'Depot charger estimate from website calculator: ' + dq;
  } catch (e) {}

  /* ---------- apply buttons preselect role ---------- */
  $$('[data-role]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('select[name="team"]'); if (!sel) return;
      $$('option', sel).forEach(function (o) { if (o.textContent.indexOf(a.getAttribute('data-role')) === 0) sel.value = o.value || o.textContent; });
    });
  });

  /* ---------- lightbox (map photos + project gallery) ---------- */
  var LB = (function () {
    var el, img, cap, cnt, items = [], cur = 0, lastFocus, tx = null;
    function build() {
      el = document.createElement('div'); el.className = 'lb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Photo viewer'); el.hidden = true;
      el.innerHTML = '<button class="lb-close" type="button" aria-label="Close">×</button><button class="lb-nav lb-prev" type="button" aria-label="Previous photo">‹</button>' +
        '<figure class="lb-fig"><img alt=""><figcaption><span class="lb-cap"></span><span class="lb-cnt"></span></figcaption></figure><button class="lb-nav lb-next" type="button" aria-label="Next photo">›</button>';
      document.body.appendChild(el); img = $('img', el); cap = $('.lb-cap', el); cnt = $('.lb-cnt', el);
      $('.lb-close', el).addEventListener('click', close); $('.lb-prev', el).addEventListener('click', function () { go(-1); }); $('.lb-next', el).addEventListener('click', function () { go(1); });
      el.addEventListener('click', function (e) { if (e.target === el) close(); });
      el.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); tx = null; });
      document.addEventListener('keydown', function (e) { if (el.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    }
    function show() { var it = items[cur]; img.classList.remove('in'); img.onload = function () { img.classList.add('in'); }; img.src = it.src; img.alt = it.cap || ''; cap.textContent = it.cap || ''; cnt.textContent = items.length > 1 ? (cur + 1) + ' / ' + items.length : '';
      if (items.length > 1) { var n = new Image(); n.src = items[(cur + 1) % items.length].src; } }
    function go(d) { cur = (cur + d + items.length) % items.length; show(); }
    function open(list, i) { if (!el) build(); items = list; cur = i || 0; lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('lb-open'); show(); $('.lb-close', el).focus();
      $$('.lb-nav', el).forEach(function (b) { b.hidden = list.length < 2; }); }
    function close() { el.hidden = true; document.documentElement.classList.remove('lb-open'); if (lastFocus) lastFocus.focus(); }
    return { open: open };
  })();
  // project gallery: open the clicked photo among the currently visible ones
  $$('.masonry').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var f = e.target.closest('figure'); if (!f) return;
      var vis = $$('figure', g).filter(function (x) { return x.offsetParent !== null && !x.hidden; });
      LB.open(vis.map(function (x) { var im = $('img', x), c = $('figcaption', x); return { src: im.currentSrc || im.src, cap: (c ? c.textContent + ' · ' : '') + im.alt }; }), vis.indexOf(f));
    });
    $$('figure', g).forEach(function (f) { f.tabIndex = 0; f.setAttribute('role', 'button'); f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } }); });
  });

  /* ---------- resource picker (resources page) ---------- */
  $$('form[data-pick]').forEach(function (form) {
    var RES = { guide: ['assets/docs/mufin-depot-electrification-guide.pdf', 'Download the guide'], profile: ['assets/docs/mufin-green-infra-company-profile.pdf', 'Download the profile'] };
    var hidden = $('[name=resource]', form), label = $('.pick-label', form);
    function pick(v) { if (!RES[v]) return; form.setAttribute('data-download', RES[v][0]); hidden.value = v; label.textContent = RES[v][1]; }
    $$('input[name=pick]').forEach(function (r) { r.addEventListener('change', function () { if (r.checked) pick(r.value); }); });
    var q = (location.hash || '').replace('#', ''); if (RES[q]) { var r = $('input[name=pick][value=' + q + ']'); if (r) r.checked = true; pick(q); }
  });

  /* ---------- footprint map ---------- */
  var STATES = [
    { id: 'all', name: 'All India' },
    { id: 'mh', name: 'Maharashtra', ex: 14, wip: 4, pipe: 6, cities: ['Bhandara', 'Buldhana', 'Chandrapur', 'Nashik', 'Pandharpur', 'Solapur', 'Nagpur', 'Wathoda', 'Khapri', 'Marol', 'Vashi', 'Jalna', 'Chikalthana', 'Aurangabad', 'Pune'] },
    { id: 'rj', name: 'Rajasthan', ex: 8, wip: 4, pipe: 5, cities: ['Bagrana', 'Udaipur', 'Kota', 'Bhilwara', 'Bikaner', 'Ajmer', 'Alwar', 'Jodhpur'] },
    { id: 'dl', name: 'Delhi', ex: 6, wip: 3, pipe: 0, cities: ['Rohini', 'Burari 1', 'Burari 2', 'Okhla', 'Tehkhand', 'Rajghat'] },
    { id: 'up', name: 'Uttar Pradesh', ex: 9, wip: 0, pipe: 0, cities: ['Aligarh', 'Kaushambi', 'Jalaun', 'Azamgarh', 'Noida', 'Moradabad', 'Chitrakoot', 'Mathura'] },
    { id: 'gj', name: 'Gujarat', ex: 4, wip: 0, pipe: 0, cities: ['Surat', 'Bhestan', 'Pal', 'Ektanagar'] },
    { id: 'br', name: 'Bihar', ex: 0, wip: 4, pipe: 2, cities: ['Purnia'] },
    { id: 'hr', name: 'Haryana', ex: 3, wip: 0, pipe: 0, cities: ['Karnal', 'Panchkula', 'Jagadhri'] },
    { id: 'ap', name: 'Andhra Pradesh', ex: 0, wip: 3, pipe: 3, cities: ['Alipiri (Tirupati)', 'Kurnool', 'Nellore'] },
    { id: 'tg', name: 'Telangana', ex: 2, wip: 0, pipe: 0, cities: ['Karimnagar', 'Nizamabad'] },
    { id: 'or', name: 'Odisha', ex: 1, wip: 0, pipe: 2, cities: ['Berhampur'] },
    { id: 'ml', name: 'Meghalaya', ex: 1, wip: 0, pipe: 1, cities: ['Shillong', 'Tura'] },
    { id: 'mp', name: 'Madhya Pradesh', ex: 0, wip: 1, pipe: 4, cities: [] },
    { id: 'ka', name: 'Karnataka', ex: 0, wip: 0, pipe: 8, cities: [], pipelineOnly: true },
    { id: 'ct', name: 'Chhattisgarh', ex: 0, wip: 0, pipe: 3, cities: [], pipelineOnly: true }
  ];
  var PINS = [
    ['New Delhi · 6 depots', 'dl', 28.72, 77.12], ['Karnal', 'hr', 29.69, 76.99], ['Panchkula', 'hr', 30.69, 76.86], ['Jagadhri', 'hr', 30.17, 77.30],
    ['Aligarh', 'up', 27.88, 78.08], ['Jalaun', 'up', 26.14, 79.33], ['Azamgarh', 'up', 26.07, 83.18], ['Moradabad', 'up', 28.84, 78.77], ['Chitrakoot', 'up', 25.20, 80.90], ['Mathura', 'up', 27.49, 77.67],
    ['Bagrana, Jaipur', 'rj', 26.88, 75.92], ['Udaipur', 'rj', 24.58, 73.71], ['Kota', 'rj', 25.21, 75.86], ['Bhilwara', 'rj', 25.35, 74.63],
    ['Bikaner', 'rj', 28.02, 73.31], ['Ajmer', 'rj', 26.45, 74.64], ['Alwar', 'rj', 27.55, 76.60], ['Jodhpur', 'rj', 26.24, 73.02],
    ['Surat · Bhestan · Pal', 'gj', 21.17, 72.83], ['Ektanagar', 'gj', 21.84, 73.72], ['Berhampur', 'or', 19.31, 84.79], ['Karimnagar', 'tg', 18.44, 79.13], ['Nizamabad', 'tg', 18.67, 78.09],
    ['Bhandara', 'mh', 21.17, 79.65], ['Buldhana', 'mh', 20.53, 76.18], ['Chandrapur', 'mh', 19.96, 79.30], ['Nashik', 'mh', 20.00, 73.79], ['Pandharpur', 'mh', 17.68, 75.33], ['Solapur', 'mh', 17.66, 75.91],
    ['Nagpur · Wathoda · Khapri', 'mh', 21.15, 79.09], ['Mumbai · Marol · Vashi', 'mh', 19.10, 72.95], ['Aurangabad · Chikalthana', 'mh', 19.88, 75.37], ['Jalna', 'mh', 19.84, 75.88], ['Pune', 'mh', 18.52, 73.86],
    ['Shillong', 'ml', 25.58, 91.89], ['Alipiri, Tirupati', 'ap', 13.65, 79.40], ['Kurnool', 'ap', 15.83, 78.04], ['Nellore', 'ap', 14.44, 79.99], ['Purnia', 'br', 25.78, 87.47]
  ];
  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  function proj(lat, lon) { return { x: (lon - 68.11) / 29.29 * 100, y: (merc(37.1) - merc(lat)) / (merc(37.1) - merc(8.08)) * 667.8 / 696 * 100 }; }
  var TOT = STATES.reduce(function (a, s) { if (s.id !== 'all') { a.ex += s.ex; a.wip += s.wip; a.pipe += s.pipe; a.cities += s.cities.length; } return a; }, { ex: 0, wip: 0, pipe: 0, cities: 0 });

  var initMap = function (root) {
    var canvas = $('.map-canvas', root), chipsEl = $('.state-chips', root), card = $('.state-card', root);
    var hq = proj(28.72, 77.12), NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'arcs'); svg.setAttribute('viewBox', '0 0 100 113.73'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    canvas.appendChild(svg);
    var pinEls = [], arcEls = [];
    PINS.forEach(function (p, i) {
      var c = proj(p[2], p[3]);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.style.left = c.x + '%'; b.style.top = c.y + '%';
      var st = STATES.filter(function (s) { return s.id === p[1]; })[0];
      b.setAttribute('aria-label', p[0] + ', ' + st.name);
      b.innerHTML = '<i></i><span class="tip">' + p[0] + '</span>';
      b.addEventListener('click', function () { select(p[1]); });
      canvas.appendChild(b); pinEls.push({ el: b, state: p[1] });
      if (i > 0) {
        var ty = c.y * 1.1373, oy = hq.y * 1.1373, dx = c.x - hq.x, dy = ty - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var bend = Math.min(14, len * 0.28), nx = dy / len, ny = -dx / len; if (nx > 0) { nx = -nx; ny = -ny; }
        var path = document.createElementNS(NS, 'path');
        path.setAttribute('d', 'M' + hq.x.toFixed(2) + ',' + oy.toFixed(2) + ' Q' + ((hq.x + c.x) / 2 + nx * bend).toFixed(2) + ',' + ((oy + ty) / 2 + ny * bend).toFixed(2) + ' ' + c.x.toFixed(2) + ',' + ty.toFixed(2));
        path.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(path); arcEls.push({ el: path, state: p[1] });
      }
    });
    var lab = document.createElement('div'); lab.className = 'hq-label'; lab.style.left = hq.x + '%'; lab.style.top = hq.y + '%'; lab.textContent = 'HQ · DELHI NCR'; canvas.appendChild(lab);
    pinEls[0].el.classList.add('hq');

    var limit = parseInt(root.getAttribute('data-map'), 10) || 99;
    STATES.filter(function (s) { return !s.pipelineOnly; }).slice(0, limit + 1).forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'state-chip'; b.setAttribute('data-state', s.id);
      b.innerHTML = s.name + (s.id === 'all' ? '' : ' <b>' + (s.ex + s.wip) + '</b>');
      b.addEventListener('click', function () { select(s.id); });
      chipsEl.appendChild(b);
    });

    // ---- growth phases: delivered -> under execution -> pipeline ----
    var GHOST = [['Madhya Pradesh', 'mp', 23.4, 78.3, 2], ['Karnataka', 'ka', 14.9, 75.8, 3], ['Chhattisgarh', 'ct', 21.4, 81.9, 3]];
    var ghostEls = GHOST.map(function (g) {
      var c = proj(g[2], g[3]), el = document.createElement('span'); el.className = 'ghost-pin'; el.style.left = c.x + '%'; el.style.top = c.y + '%';
      el.setAttribute('data-phase', g[4]); el.innerHTML = '<i></i><span class="tip">' + g[0] + (g[4] === 2 ? ' · under execution' : ' · pipeline') + '</span>';
      canvas.appendChild(el); return el;
    });
    var phaseEl = document.createElement('div'); phaseEl.className = 'phase'; phaseEl.setAttribute('role', 'group'); phaseEl.setAttribute('aria-label', 'Show projects by stage');
    var PHS = [['Delivered', TOT.ex], ['+ Under execution', TOT.ex + TOT.wip], ['+ Pipeline', TOT.ex + TOT.wip + TOT.pipe]];
    phaseEl.innerHTML = '<div class="phase-num"><strong>' + PHS[2][1] + '</strong><span>sites, all stages</span></div><div class="phase-btns">' +
      PHS.map(function (p, i) { return '<button type="button" data-ph="' + (i + 1) + '">' + p[0] + '</button>'; }).join('') + '</div>';
    chipsEl.parentNode.insertBefore(phaseEl, chipsEl);
    var numEl = $('.phase-num strong', phaseEl), lblEl = $('.phase-num span', phaseEl), shown = PHS[2][1], tick;
    function countTo(n) { clearInterval(tick); var from = shown; var t0 = Date.now(); tick = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / 600); shown = Math.round(from + (n - from) * (1 - Math.pow(1 - k, 3))); numEl.textContent = shown; if (k >= 1) clearInterval(tick); }, 30); }
    function phase(n) {
      $$('button', phaseEl).forEach(function (b) { var on = +b.getAttribute('data-ph') === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      root.setAttribute('data-phase', n);
      pinEls.forEach(function (p) { var st = STATES.filter(function (s) { return s.id === p.state; })[0]; p.el.classList.toggle('later', n === 1 && !st.ex); });
      ghostEls.forEach(function (g) { g.classList.toggle('show', +g.getAttribute('data-phase') <= n); });
      countTo(PHS[n - 1][1]); lblEl.textContent = ['sites delivered', 'sites delivered or under execution', 'sites, all stages'][n - 1];
    }
    $$('button', phaseEl).forEach(function (b) { b.addEventListener('click', function () { phase(+b.getAttribute('data-ph')); }); });
    phase(3); shown = PHS[2][1];
    // play the growth once when the map scrolls into view
    if ('IntersectionObserver' in window && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var mio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { mio.disconnect(); phase(1); setTimeout(function () { phase(2); }, 1400); setTimeout(function () { phase(3); }, 2800); } }, { threshold: 0.4 });
      mio.observe(canvas);
    }

    function select(id) {
      $$('.state-chip', chipsEl).forEach(function (c) { var on = c.getAttribute('data-state') === id; c.classList.toggle('active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      pinEls.forEach(function (p) { p.el.classList.toggle('dim', id !== 'all' && p.state !== id); p.el.classList.toggle('on', id !== 'all' && p.state === id); });
      arcEls.forEach(function (a) { a.el.classList.toggle('on', a.state === id); a.el.style.opacity = id === 'all' || a.state === id ? '' : '0.12'; });
      var s = STATES.filter(function (x) { return x.id === id; })[0];
      var d = id === 'all' ? { name: 'All India', ex: TOT.ex, wip: TOT.wip, pipe: TOT.pipe, cities: null } : s;
      var cities = id === 'all'
        ? '<span>' + TOT.cities + '+ project locations</span><span>' + STATES.filter(function (s) { return s.id !== 'all' && !s.pipelineOnly; }).length + ' states</span><span>HQ: Delhi NCR</span>'
        : (d.cities.length ? d.cities.map(function (c) { return '<span>' + c + '</span>'; }).join('') : '<span>Projects under execution</span>');
      card.innerHTML =
        '<div class="row between center gap-12"><h3 class="h4" style="color:#fff">' + d.name + '</h3><span class="chip chip-dark"><span class="dot"></span>' + (id === 'all' ? 'Pan-India' : 'Active state') + '</span></div>' +
        '<div class="counts"><div><strong>' + d.ex + '</strong><span>Executed</span></div><div><strong>' + d.wip + '</strong><span>Under execution</span></div><div><strong>' + d.pipe + '</strong><span>In pipeline</span></div></div>' +
        '<div class="city-list">' + cities + '</div>';
    }
    select('all');
  };
  // build the map only when it gets near the screen (keeps the first load light)
  $$('[data-map]').forEach(function (root) {
    if (!('IntersectionObserver' in window)) { initMap(root); return; }
    var mio0 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { mio0.disconnect(); initMap(root); } }, { rootMargin: '800px 0px' });
    mio0.observe(root);
  });
})();

/* ---------- motion polish: word reveals, cursor glow, magnetic buttons ---------- */
(function () {
  'use strict';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };
  idle(function () {
  // 1. headlines rise in word by word
  var heads = $$('.section-head h2, .cta-band h2, .dx-head h2');
  heads.forEach(function (h) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'); o.className = 'w';
            var inner = document.createElement('span'); inner.textContent = w; inner.style.transitionDelay = (i++ * 0.055) + 's';
            o.appendChild(inner); frag.appendChild(o);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(h);
    h.classList.add('words');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('words-in'); io.unobserve(e.target); } }); }, { threshold: 0.2 });
    heads.forEach(function (h) { io.observe(h); });
  } else heads.forEach(function (h) { h.classList.add('words-in'); });
  });

  // fine pointers only from here
  if (!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches)) return;

  // 2. soft glow follows the cursor on dark sections
  $$('.panel-dark, .bg-deep, .calc-teaser').forEach(function (el) {
    el.classList.add('glowable');
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    el.addEventListener('pointerenter', function () { el.classList.add('glow-on'); });
    el.addEventListener('pointerleave', function () { el.classList.remove('glow-on'); });
  });

  // 3. primary buttons lean towards the cursor
  $$('.btn-primary, .btn-light, .nav-cta .btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
      b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
})();

/* contact form: pre-select "I'm interested in" from ?interest= (e.g. contact.html?interest=e-bus) */
(function () {
  try {
    var q = new URLSearchParams(location.search).get('interest'); if (!q) return;
    var sel = document.querySelector('select[name="interest"]'); if (!sel) return;
    q = q.toLowerCase();
    for (var i = 0; i < sel.options.length; i++) {
      var o = sel.options[i];
      if ((o.text + ' ' + o.value).toLowerCase().indexOf(q) > -1) { sel.selectedIndex = i; break; }
    }
  } catch (e) {}
})();
