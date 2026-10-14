/* =========================================================
   Mufin Green Infra — calculators
   ALL ASSUMPTIONS ARE IN CONFIG BELOW. Change a number here,
   save, and the calculators update. Nothing else needs editing.
   ========================================================= */
var CONFIG = {
  depot: {
    // Energy used by a bus per km (kWh/km), by bus type
    busTypes: {
      '9m':  { label: '9 m midi bus',  kwhPerKm: 0.85 },
      '12m': { label: '12 m city bus', kwhPerKm: 1.10 },
      '12mAC': { label: '12 m AC bus / intercity', kwhPerKm: 1.30 }
    },
    chargerSizesKw: [60, 120, 180, 240],  // charger options shown to the visitor
    defaultChargerKw: 180,
    defaultWindowHrs: 8,       // overnight charging hours available at the depot
    chargerEfficiency: 0.95,   // energy lost in charger + cables (95% reaches the battery)
    utilisation: 0.85,         // chargers are busy 85% of the window (plug-in/out, shift changes)
    powerFactor: 0.95,         // to convert kW to kVA for transformer sizing
    transformerSizesKva: [250, 315, 500, 630, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000]
  },
  cpo: {
    // Energy per km by vehicle type (kWh/km) and default daily km
    vehicles: {
      car:   { label: 'Electric car / cab',   kwhPerKm: 0.15, km: 200 },
      threew:{ label: 'E-3 wheeler',          kwhPerKm: 0.08, km: 120 },
      bus:   { label: 'Electric bus',         kwhPerKm: 1.10, km: 200 },
      truck: { label: 'Electric truck',       kwhPerKm: 1.30, km: 250 }
    },
    defaultCurrentRate: 11,   // ₹ per unit the fleet pays today (public/commercial charging, ₹9–13 range)
    defaultMufinRate: 6,      // ₹ per unit — ILLUSTRATIVE, to be approved by management
    daysPerMonth: 30
  }
};

(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var inr = function (n, d) { return n.toLocaleString('en-IN', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); };
  var num = function (el, def) { var v = parseFloat(el.value); return isFinite(v) && v >= 0 ? v : def; };

  /* ---------------- depot charger calculator ---------------- */
  var D = CONFIG.depot, f = $('#calc-depot');
  if (f) {
    var typeSel = $('[name=bustype]', f), kwSel = $('[name=chargerkw]', f), win = $('[name=window]', f);
    Object.keys(D.busTypes).forEach(function (k, i) { var o = new Option(D.busTypes[k].label, k); if (k === '12m') o.selected = true; typeSel.add(o); });
    D.chargerSizesKw.forEach(function (k) { var o = new Option(k + ' kW DC', k); if (k === D.defaultChargerKw) o.selected = true; kwSel.add(o); });
    win.value = D.defaultWindowHrs;

    var runDepot = function () {
      var buses = Math.round(num($('[name=buses]', f), 0));
      var km = num($('[name=km]', f), 0);
      var t = D.busTypes[typeSel.value];
      var kw = parseFloat(kwSel.value);
      var hrs = Math.min(24, Math.max(1, num(win, D.defaultWindowHrs)));

      var perBus = km * t.kwhPerKm;                          // kWh each bus needs per day
      var gridDaily = buses * perBus / D.chargerEfficiency;  // kWh drawn from grid per day
      var perCharger = kw * hrs * D.utilisation;             // kWh one charger can deliver in the window
      var chargers = buses > 0 && km > 0 ? Math.ceil(gridDaily / perCharger) : 0;
      var loadKva = chargers * kw / D.powerFactor;
      var trafo = D.transformerSizesKva.filter(function (s) { return s >= loadKva; })[0];
      var trafoText = !chargers ? '—' : trafo ? inr(trafo) + ' kVA' : (Math.ceil(loadKva / 1000) + ' MVA (multiple transformers)');

      $('#d-chargers').textContent = inr(chargers);
      $('#d-ratio').textContent = chargers ? '1 charger per ' + inr(buses / chargers, 1) + ' buses' : '—';
      $('#d-energy').textContent = inr(gridDaily) + ' kWh';
      $('#d-load').textContent = chargers ? inr(loadKva) + ' kVA' : '—';
      $('#d-trafo').textContent = trafoText;
      $('#d-annual').textContent = inr(gridDaily * 365 / 1000) + ' MWh';
      $('#d-perbus').textContent = inr(perBus) + ' kWh / bus / day';
      var link = $('#d-cta');
      if (link) link.href = 'estimate.html?buses=' + buses + '&km=' + km + '&type=' + encodeURIComponent(typeSel.value);
      var wa = $('#d-wa');
      if (wa) wa.href = 'https://wa.me/918796244633?text=' + encodeURIComponent('Hi Mufin Green Infra, I used your depot calculator.\n\nFleet: ' + buses + ' x ' + t.label + ', ' + km + ' km/day, ' + hrs + ' h charging window\nEstimate: ' + chargers + ' x ' + kw + ' kW DC chargers, ' + inr(loadKva) + ' kVA load, ' + trafoText + ' transformer\n\nPlease share a detailed proposal.');
    };
    f.addEventListener('input', runDepot); f.addEventListener('change', runDepot); runDepot();
  }

  /* ---------------- CPO savings calculator ---------------- */
  var C = CONFIG.cpo, g = $('#calc-cpo');
  if (g) {
    var vSel = $('[name=vehicle]', g);
    Object.keys(C.vehicles).forEach(function (k) { var o = new Option(C.vehicles[k].label, k); if (k === 'car') o.selected = true; vSel.add(o); });
    var setDefaults = function () { var v = C.vehicles[vSel.value]; $('[name=vkm]', g).value = v.km; $('[name=eff]', g).value = v.kwhPerKm; };
    $('[name=rate-now]', g).value = C.defaultCurrentRate;
    $('[name=rate-mufin]', g).value = C.defaultMufinRate;
    setDefaults();

    var runCpo = function () {
      var n = Math.round(num($('[name=vehicles]', g), 0));
      var km = num($('[name=vkm]', g), 0), eff = num($('[name=eff]', g), 0);
      var now = num($('[name=rate-now]', g), 0), mf = num($('[name=rate-mufin]', g), 0);
      var monthUnits = n * km * eff * C.daysPerMonth;
      var costNow = monthUnits * now, costMufin = monthUnits * mf, save = costNow - costMufin;
      $('#c-units').textContent = inr(monthUnits) + ' units';
      $('#c-now').textContent = '₹' + inr(costNow);
      $('#c-mufin').textContent = '₹' + inr(costMufin);
      $('#c-month').textContent = '₹' + inr(Math.max(0, save));
      $('#c-year').textContent = '₹' + inr(Math.max(0, save * 12));
      $('#c-pct').textContent = now > 0 ? inr(Math.max(0, (1 - mf / now) * 100)) + '% lower' : '—';
      var bar = $('#c-bar'); if (bar) bar.style.width = (now > 0 ? Math.min(100, mf / now * 100) : 0) + '%';
      var cwa = $('#c-wa');
      if (cwa) cwa.href = 'https://wa.me/918796244633?text=' + encodeURIComponent('Hi Mufin Green Infra, I used your fleet savings calculator.\n\nFleet: ' + n + ' x ' + C.vehicles[vSel.value].label + ', ' + km + ' km/day\nMonthly energy: ' + inr(monthUnits) + ' units\nCurrent rate: Rs ' + now + '/unit\n\nPlease share a fleet charging quote.');
    };
    vSel.addEventListener('change', function () { setDefaults(); runCpo(); });
    g.addEventListener('input', runCpo); runCpo();
  }

})();
