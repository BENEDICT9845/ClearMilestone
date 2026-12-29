/* ClearMilestone landing page: liquidity calculator and local-preview note. No tracking, no network calls. */
(function () {
  'use strict';
  var nf = new Intl.NumberFormat('de-DE');
  function $(id) { return document.getElementById(id); }
  function roundTo(value, step) { return Math.round(value / step) * step; }

  function update() {
    var revenue = Number($('calc-revenue').value) * 1e6;
    var share = Number($('calc-share').value) / 100;
    var days = Number($('calc-days').value);
    var rate = Number($('calc-rate').value) / 100;
    var cash = revenue * share * days / 365;
    $('out-revenue').textContent = nf.format(revenue / 1e6) + ' Mio. €';
    $('out-share').textContent = nf.format(share * 100) + ' %';
    $('out-days').textContent = days + ' Tage';
    $('out-rate').textContent = nf.format(rate * 100) + ' %';
    $('calc-cash').textContent = nf.format(roundTo(cash, 10000)) + ' €';
    $('calc-cost').textContent = nf.format(roundTo(cash * rate, 1000)) + ' €';
  }

  document.addEventListener('DOMContentLoaded', function () {
    if ($('calc-revenue')) {
      ['calc-revenue', 'calc-share', 'calc-days', 'calc-rate'].forEach(function (id) { $(id).addEventListener('input', update); });
      update();
    }
    var note = $('local-form-note');
    if (note && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) note.hidden = false;
  });
})();
