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
  function openDrawer() { if (!drawer) return; drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock'); var c = $('.drawer-close'); if (c) c.focus(); }
  function closeDrawer() { if (!drawer || !drawer.classList.contains('open')) return; drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock'); var b = $('.burger'); if (b) b.focus(); }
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
    var p = vid.play && vid.play(); if (p && p.catch) p.catch(function () {});
    var tg = $('.video-toggle');
    if (tg) tg.addEventListener('click', function () {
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
        $$('[data-cat]', target).forEach(function (it) { it.classList.toggle('is-hidden', f !== 'all' && it.getAttribute('data-cat') !== f); });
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

  /* ---------- forms -> email ---------- */
  $$('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var to = form.getAttribute('data-mailto'), subj = form.getAttribute('data-subject') || 'Website enquiry';
      var lines = $$('input, select, textarea', form).filter(function (f) { return f.name && f.value; }).map(function (f) { return f.getAttribute('data-label') + ': ' + f.value; });
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
      form.classList.add('sent');
    });
  });

  /* ---------- footprint map ---------- */
  var STATES = [
    { id: 'all', name: 'All India' },
    { id: 'mh', name: 'Maharashtra', ex: 5, wip: 4, pipe: 6, cities: ['Bhandara', 'Buldhana', 'Chandrapur', 'Nashik', 'Pandharpur', 'Solapur', 'Nagpur', 'Wathoda', 'Khapri', 'Marol', 'Vashi'] },
    { id: 'up', name: 'Uttar Pradesh', ex: 4, wip: 4, pipe: 5, cities: ['Aligarh', 'Kaushambi', 'Jalaun', 'Azamgarh', 'Noida', 'Moradabad', 'Chitrakoot', 'Mathura'] },
    { id: 'dl', name: 'Delhi', ex: 4, wip: 3, pipe: 3, cities: ['Rohini', 'Burari 1', 'Burari 2', 'Okhla', 'Tehkhand', 'Rajghat'] },
    { id: 'rj', name: 'Rajasthan', ex: 4, wip: 4, pipe: 5, cities: ['Bagrana', 'Udaipur', 'Kota', 'Bhilwara'] },
    { id: 'hr', name: 'Haryana', ex: 4, wip: 0, pipe: 7, cities: ['Karnal', 'Panchkula', 'Jagadhri'] },
    { id: 'gj', name: 'Gujarat', ex: 4, wip: 0, pipe: 4, cities: ['Surat', 'Bhestan', 'Pal'] },
    { id: 'tg', name: 'Telangana', ex: 2, wip: 0, pipe: 0, cities: ['Karimnagar', 'Nizamabad'] },
    { id: 'or', name: 'Odisha', ex: 1, wip: 0, pipe: 0, cities: ['Berhampur'] },
    { id: 'ml', name: 'Meghalaya', ex: 1, wip: 0, pipe: 0, cities: ['Shillong'] },
    { id: 'ap', name: 'Andhra Pradesh', ex: 0, wip: 1, pipe: 0, cities: ['Alipiri (Tirupati)'] },
    { id: 'mp', name: 'Madhya Pradesh', ex: 0, wip: 1, pipe: 4, cities: [] },
    { id: 'ct', name: 'Chhattisgarh', ex: 0, wip: 0, pipe: 5, cities: [], pipelineOnly: true }
  ];
  var PINS = [
    ['New Delhi · 6 depots', 'dl', 28.72, 77.12], ['Karnal', 'hr', 29.69, 76.99], ['Panchkula', 'hr', 30.69, 76.86], ['Jagadhri', 'hr', 30.17, 77.30],
    ['Aligarh', 'up', 27.88, 78.08], ['Jalaun', 'up', 26.14, 79.33], ['Azamgarh', 'up', 26.07, 83.18], ['Moradabad', 'up', 28.84, 78.77], ['Chitrakoot', 'up', 25.20, 80.90], ['Mathura', 'up', 27.49, 77.67],
    ['Bagrana, Jaipur', 'rj', 26.88, 75.92], ['Udaipur', 'rj', 24.58, 73.71], ['Kota', 'rj', 25.21, 75.86], ['Bhilwara', 'rj', 25.35, 74.63],
    ['Surat · Bhestan · Pal', 'gj', 21.17, 72.83], ['Berhampur', 'or', 19.31, 84.79], ['Karimnagar', 'tg', 18.44, 79.13], ['Nizamabad', 'tg', 18.67, 78.09],
    ['Bhandara', 'mh', 21.17, 79.65], ['Buldhana', 'mh', 20.53, 76.18], ['Chandrapur', 'mh', 19.96, 79.30], ['Nashik', 'mh', 20.00, 73.79], ['Pandharpur', 'mh', 17.68, 75.33], ['Solapur', 'mh', 17.66, 75.91],
    ['Nagpur · Wathoda · Khapri', 'mh', 21.15, 79.09], ['Mumbai · Marol · Vashi', 'mh', 19.10, 72.95], ['Shillong', 'ml', 25.58, 91.89], ['Alipiri, Tirupati', 'ap', 13.65, 79.40]
  ];
  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  function proj(lat, lon) { return { x: (lon - 68.11) / 29.29 * 100, y: (merc(37.1) - merc(lat)) / (merc(37.1) - merc(8.08)) * 667.8 / 696 * 100 }; }
  var TOT = STATES.reduce(function (a, s) { if (s.id !== 'all') { a.ex += s.ex; a.wip += s.wip; a.pipe += s.pipe; a.cities += s.cities.length; } return a; }, { ex: 0, wip: 0, pipe: 0, cities: 0 });

  $$('[data-map]').forEach(function (root) {
    var canvas = $('.map-canvas', root), chipsEl = $('.state-chips', root), card = $('.state-card', root);
    var hq = proj(28.72, 77.12), NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'arcs'); svg.setAttribute('viewBox', '0 0 100 113.73'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    canvas.appendChild(svg);
    var pinEls = [], arcEls = [];
    PINS.forEach(function (p, i) {
      var c = proj(p[2], p[3]);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.style.left = c.x + '%'; b.style.top = c.y + '%';
      var st = STATES.filter(function (s) { return s.id === p[1]; })[0];
      b.setAttribute('aria-label', p[0] + ', ' + st.name); b.innerHTML = '<i></i><span class="tip">' + p[0] + '</span>';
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

    function select(id) {
      $$('.state-chip', chipsEl).forEach(function (c) { var on = c.getAttribute('data-state') === id; c.classList.toggle('active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      pinEls.forEach(function (p) { p.el.classList.toggle('dim', id !== 'all' && p.state !== id); p.el.classList.toggle('on', id !== 'all' && p.state === id); });
      arcEls.forEach(function (a) { a.el.classList.toggle('on', a.state === id); a.el.style.opacity = id === 'all' || a.state === id ? '' : '0.12'; });
      var s = STATES.filter(function (x) { return x.id === id; })[0];
      var d = id === 'all' ? { name: 'All India', ex: TOT.ex, wip: TOT.wip, pipe: TOT.pipe, cities: null } : s;
      var cities = id === 'all'
        ? '<span>' + TOT.cities + '+ project locations</span><span>11 states</span><span>HQ: Delhi NCR</span>'
        : (d.cities.length ? d.cities.map(function (c) { return '<span>' + c + '</span>'; }).join('') : '<span>Projects under execution</span>');
      card.innerHTML =
        '<div class="row between center gap-12"><h3 class="h4" style="color:#fff">' + d.name + '</h3><span class="chip chip-dark"><span class="dot"></span>' + (id === 'all' ? 'Pan-India' : 'Active state') + '</span></div>' +
        '<div class="counts"><div><strong>' + d.ex + '</strong><span>Executed</span></div><div><strong>' + d.wip + '</strong><span>Under execution</span></div><div><strong>' + d.pipe + '</strong><span>In pipeline</span></div></div>' +
        '<div class="city-list">' + cities + '</div>';
    }
    select('all');
  });
})();
