/* Mufin Green Infra — depot estimate wizard (uses CONFIG from calculators.js) */
(function () {
  'use strict';
  var form = document.getElementById('wiz-form'); if (!form || typeof CONFIG === 'undefined') return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var inr = function (n) { return Math.round(n).toLocaleString('en-IN'); };
  var D = CONFIG.depot;
  var TYPES = {
    '9m': { label: '9 m midi bus', plural: '9 m midi buses', kwh: D.busTypes['9m'].kwhPerKm },
    '12m': { label: '12 m city bus', plural: '12 m city buses', kwh: D.busTypes['12m'].kwhPerKm },
    '12mAC': { label: '12 m AC / intercity bus', plural: '12 m AC / intercity buses', kwh: D.busTypes['12mAC'].kwhPerKm },
    'truck': { label: 'electric truck', plural: 'electric trucks', kwh: CONFIG.cpo.vehicles.truck.kwhPerKm }
  };
  var panes = $$('.wiz-pane', form), steps = $$('.wiz-steps li'), bar = $('.wiz-bar i'), back = $('#wiz-back'), next = $('#wiz-next'), count = $('#wiz-count');
  var kwSel = form.elements.kw;
  D.chargerSizesKw.forEach(function (k) { var o = new Option(k + ' kW DC', k); if (k === D.defaultChargerKw) o.selected = true; kwSel.add(o); });
  var cur = 0, R = {};

  function val(n) { var el = form.elements[n]; if (!el) return ''; if (el.length && el[0] && el[0].type === 'radio') { var c = $$('input[name="' + n + '"]:checked', form)[0]; return c ? c.value : ''; } return el.value; }
  function compute() {
    var t = TYPES[val('vtype')] || TYPES['12m'];
    var n = Math.max(1, Math.round(+val('count') || 0)), km = Math.max(1, +val('km') || 0);
    var hrs = Math.min(24, Math.max(1, +val('window') || D.defaultWindowHrs)), kw = +val('kw') || D.defaultChargerKw;
    var daily = n * km * t.kwh, grid = daily / D.chargerEfficiency, per = kw * hrs * D.utilisation;
    var chargers = Math.ceil(grid / per), kva = chargers * kw / D.powerFactor;
    var trafo = D.transformerSizesKva.filter(function (s) { return s >= kva; })[0];
    var scope = $$('input[name="scope"]:checked', form).map(function (c) { return c.value; });
    R = { t: t, n: n, km: km, hrs: hrs, kw: kw, grid: grid, chargers: chargers, kva: kva, trafo: trafo, scope: scope,
          state: val('state'), city: val('city'), land: val('land'), when: val('when'), ht: val('ht') };
    $('#est-title').textContent = n + ' × ' + (n === 1 ? t.label : t.plural) + ', ' + inr(km) + ' km/day';
    $('#est-sub').textContent = [R.city, R.state].filter(Boolean).join(', ') + (R.city || R.state ? ' · ' : '') + hrs + '-hour charging window · ' + kw + ' kW chargers';
    $('#r-chargers').textContent = inr(chargers);
    $('#r-chargers-l').textContent = '× ' + kw + ' kW DC chargers';
    $('#r-kva').textContent = inr(kva);
    $('#r-trafo').textContent = trafo ? inr(trafo) : Math.ceil(kva / 1000) + ' MVA+';
    $('#r-energy').textContent = inr(grid);
    var summary = 'Depot estimate from mufingreeninfra.com\n' +
      'Fleet: ' + n + ' x ' + t.plural + ', ' + km + ' km/day\n' +
      'Location: ' + ([R.city, R.state].filter(Boolean).join(', ') || 'not given') + '\n' +
      'Land: ' + R.land + ' | Vehicles arrive: ' + R.when + ' | HT connection: ' + R.ht + '\n' +
      'Charging window: ' + hrs + ' h | Charger size: ' + kw + ' kW\n' +
      'Scope: ' + (scope.join(', ') || 'not given') + '\n' +
      'ESTIMATE: ' + chargers + ' x ' + kw + ' kW DC chargers, ' + inr(kva) + ' kVA load, ' + (trafo ? inr(trafo) + ' kVA transformer' : 'multiple transformers') + ', ' + inr(grid) + ' kWh/day from grid';
    form.elements.msg.value = summary;
    $('#est-wa').href = 'https://wa.me/918796244633?text=' + encodeURIComponent('Hi Mufin Green Infra, I used your depot estimate tool.\n\n' + summary.replace('Depot estimate from mufingreeninfra.com\n', '') + '\n\nPlease share a detailed plan.');
  }
  function go(i) {
    if (i > cur && !validPane(cur)) return;
    cur = Math.max(0, Math.min(panes.length - 1, i));
    if (cur === panes.length - 1) compute();
    panes.forEach(function (p, k) { p.classList.toggle('on', k === cur); });
    steps.forEach(function (s, k) { s.classList.toggle('on', k <= cur); s.classList.toggle('done', k < cur); });
    bar.style.transform = 'scaleX(' + ((cur + 1) / panes.length) + ')';
    back.hidden = cur === 0; next.hidden = cur === panes.length - 1;
    count.textContent = 'Step ' + (cur + 1) + ' of ' + panes.length;
    var top = $('#wiz').getBoundingClientRect().top + window.scrollY - 100; if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
    var f = $('input:not([type=hidden]),select', panes[cur]); if (f && cur < panes.length - 1) f.focus({ preventScroll: true });
  }
  function validPane(i) {
    var bad = $$('input,select', panes[i]).filter(function (f) { return f.willValidate && !f.checkValidity(); })[0];
    if (bad) { bad.reportValidity(); return false; } return true;
  }
  next.addEventListener('click', function () { go(cur + 1); });
  back.addEventListener('click', function () { go(cur - 1); });
  steps.forEach(function (s, k) { s.addEventListener('click', function () { if (k < cur) go(k); }); });
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && cur < panes.length - 1 && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); go(cur + 1); } });
  form.addEventListener('change', function () { if (cur === panes.length - 1) compute(); });
  $('#est-pdf').addEventListener('click', function () { compute(); window.print(); });
  // keep the visitor's answers after the lead is sent (the shared form handler calls reset)
  form.addEventListener('reset', function (e) { e.preventDefault(); });
  // prefill from calculator: estimate.html?buses=50&km=200&type=12m
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('buses')) form.elements.count.value = q.get('buses');
    if (q.get('km')) form.elements.km.value = q.get('km');
    if (q.get('type') && TYPES[q.get('type')]) { var r = $('input[name="vtype"][value="' + q.get('type') + '"]', form); if (r) r.checked = true; }
  } catch (e) {}
})();
