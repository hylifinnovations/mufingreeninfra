/* Mufin Green Infra — depot explorer + scroll story (loaded only on pages that use them) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- depot explorer ---------- */
  var SPOTS = [
    { x: 9.3, y: 38.3, tag: 'Grid', t: 'HT grid connection', s: '11 kV or 33 kV supply', d: 'Every depot starts with power. We plan the load, coordinate with the DISCOM and bring the high-tension supply to site.', img: 'g-sub-3' },
    { x: 19.6, y: 71.0, tag: 'Switchgear', t: 'HT cabling & RMU / VCB', s: 'Cable termination and switchgear', d: 'HT cables are terminated into a ring main unit or vacuum circuit breaker, which protects and isolates the depot supply.', img: 'g-sub-2' },
    { x: 31.75, y: 63.2, tag: 'Transformer', t: 'Compact substation', s: 'Steps HT down to 415 V', d: 'The compact substation converts grid voltage for the chargers. We size it for the full charging load, with room for the fleet to grow.', img: 'g-depot-16' },
    { x: 43.1, y: 67.1, tag: 'Distribution', t: 'LT panel & ACDB', s: 'A protected feed for every charger', d: 'The ACDB splits power into protected feeders, one per charger, with metering and safety trips.', img: 'g-depot-03' },
    { x: 25, y: 93.1, tag: 'Below ground', t: 'Cabling & earthing', s: 'Trenching, cable laying, earth pits', d: 'Trenches, HT and LT cable laying and earthing pits: the hidden work that keeps a depot safe for decades.', img: 'g-civil-13' },
    { x: 69.2, y: 44.5, tag: 'Civil', t: 'Canopy & civil works', s: 'From raft foundations to epoxy marking', d: 'Excavation, PCC and raft casting, MS canopy structures, paver blocks, wheel stoppers, epoxy marking and lighting.', img: 'g-depot-14' },
    { x: 59.1, y: 72.5, tag: 'Charging', t: 'DC fast chargers', s: 'High-power DC, e.g. 180 kW dual-gun', d: 'We install and commission the chargers, test them with the buses, and hand over after site UAT.', img: 'nizamabad' },
    { x: 95.5, y: 63.2, tag: 'Monitoring', t: 'Control room & O&M', s: 'Monitoring, uptime, AMC / CMC', d: 'Chargers report to a monitoring system. Our O&M team runs preventive maintenance and quick fixes to keep uptime high.', img: 'om-inspection' }
  ];
  $$('.dx').forEach(function (root) {
    var spotsEl = $('.dx-spots', root), card = $('.dx-card', root), dots = $('.dx-dots', root);
    var img = $('.dx-photo img', root), step = $('.dx-step', root), tag = $('.dx-tag', root), title = $('.dx-title', root), spec = $('.dx-spec', root), desc = $('.dx-desc', root);
    var playBtn = $('.dx-play', root), cur = 0, timer = null, btns = [], dotEls = [];
    SPOTS.forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dx-spot'; b.style.left = p.x + '%'; b.style.top = p.y + '%';
      b.innerHTML = '<span>' + (i + 1) + '</span>'; b.setAttribute('aria-label', (i + 1) + '. ' + p.t);
      b.addEventListener('click', function () { stop(); show(i); });
      spotsEl.appendChild(b); btns.push(b);
      var d = document.createElement('i'); dots.appendChild(d); dotEls.push(d);
    });
    // preload thumbnails after first interaction/visibility
    var warmed = false;
    function warm() { if (warmed) return; warmed = true; SPOTS.forEach(function (p) { var im = new Image(); im.src = 'assets/img/' + p.img + '.webp'; }); }
    function show(i) {
      cur = (i + SPOTS.length) % SPOTS.length; var p = SPOTS[cur];
      btns.forEach(function (b, k) { b.classList.toggle('on', k === cur); b.setAttribute('aria-pressed', k === cur ? 'true' : 'false'); });
      dotEls.forEach(function (d, k) { d.classList.toggle('on', k === cur); });
      card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
      img.src = 'assets/img/' + p.img + '.webp'; img.alt = p.t + ' at a Mufin Green Infra depot';
      step.textContent = ('0' + (cur + 1)).slice(-2) + ' / 0' + SPOTS.length; tag.textContent = p.tag; title.textContent = p.t; spec.textContent = p.s; desc.textContent = p.d;
      root.setAttribute('data-step', cur + 1);
      var st = $('.dx-stage', root);
      if (st.scrollWidth > st.clientWidth + 4) st.scrollLeft = Math.max(0, st.scrollWidth * p.x / 100 - st.clientWidth / 2);
    }
    function play() { warm(); playBtn.setAttribute('aria-pressed', 'true'); $('.dx-play-txt', playBtn).textContent = 'Pause tour'; timer = setInterval(function () { show(cur + 1); }, 4200); }
    function stop() { if (!timer) return; clearInterval(timer); timer = null; playBtn.setAttribute('aria-pressed', 'false'); $('.dx-play-txt', playBtn).textContent = 'Play the tour'; }
    playBtn.addEventListener('click', function () { if (timer) stop(); else { show(cur + 1); play(); } });
    $('.dx-prev', root).addEventListener('click', function () { stop(); warm(); show(cur - 1); });
    $('.dx-next', root).addEventListener('click', function () { stop(); warm(); show(cur + 1); });
    root.addEventListener('pointerenter', warm, { once: true });
    show(0);
    // auto-start the tour once when the explorer scrolls into view
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); warm(); play(); } }); }, { threshold: 0.45 });
      io.observe(root);
    }
    // charge levels tick up
    var a = $('.dx-soc-a', root), b2 = $('.dx-soc-b', root), va = 82, vb = 64;
    if (a && !reduce) setInterval(function () { va = va >= 100 ? 40 : va + 1; vb = vb >= 100 ? 40 : vb + 1; a.textContent = va + '%'; b2.textContent = vb + '%'; }, 900);
  });

  /* ---------- scroll story ---------- */
  $$('.story').forEach(function (root) {
    var steps = $$('.story-step', root), frames = $$('.story-frame', root), bar = $('.story-bar i', root), count = $('.story-count b', root);
    function set(i) {
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      frames.forEach(function (f, k) { f.classList.toggle('on', k === i); f.classList.toggle('past', k < i); });
      if (bar) bar.style.transform = 'scaleY(' + ((i + 1) / steps.length) + ')';
      if (count) count.textContent = '0' + (i + 1);
    }
    set(0);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set(steps.indexOf(e.target)); });
    }, { rootMargin: matchMedia('(max-width: 980px)').matches ? '-62% 0px -22% 0px' : '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  });
})();

/* ---------- drone showcase: play clips only while visible ---------- */
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll('.show-tile video'));
  if (!vids.length) return;
  // posters load only when the section gets close to the screen
  var setPoster = function (v) { var p = v.getAttribute('data-poster'); if (p) { v.poster = p; v.removeAttribute('data-poster'); } };
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { setPoster(e.target); pio.unobserve(e.target); } }); }, { rootMargin: '400px 0px' });
    vids.forEach(function (v) { pio.observe(v); });
  } else vids.forEach(setPoster);
  var conn = navigator.connection || {}, slow = conn.saveData || /(^|-)2g/.test(conn.effectiveType || '');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (slow || reduce || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: 0.35 });
  vids.forEach(function (v) { v.muted = true; io.observe(v); });
})();
