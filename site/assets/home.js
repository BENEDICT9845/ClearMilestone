/* ClearMilestone landing page: animated case preview, live clause reader, calculator, counters.
   All data is invented. No tracking, no network calls. */
(function () {
  'use strict';
  var CM = window.CM, h = CM.h, t = CM.t;
  function $(id) { return document.getElementById(id); }

  /* ---------- hero: one stuck payment, read, checked and released ---------- */
  var CASE = {
    name: { de: 'Montagelinie BML-4', en: 'Assembly line BML-4' },
    customer: 'Nordwerk Zelltechnik GmbH',
    amount: 195000,
    source: { de: 'Liefervertrag · § 5.3 · Seite 7', en: 'Supply contract · § 5.3 · page 7' },
    clause: {
      de: ['10 % nach ', ['Endabnahme beim Auftraggeber', 0], ', ', ['unterzeichnetem Abnahmeprotokoll', 1], ' und ', ['Übergabe der Dokumentation in deutscher Sprache', 2], '. ', ['Die Bediener sind vorher zu schulen', 3], '.'],
      en: ['10% after ', ['final acceptance at the customer’s site', 0], ', ', ['signed acceptance protocol', 1], ' and ', ['handover of the documentation in German', 2], '. ', ['Operators must be trained beforehand', 3], '.']
    },
    proofs: [
      { label: { de: 'Endabnahme', en: 'Final acceptance' }, ok: true, detail: { de: 'Bericht liegt vor', en: 'Report on file' } },
      { label: { de: 'Abnahmeprotokoll', en: 'Acceptance protocol' }, ok: false, detail: { de: 'Unterschrift des Kunden fehlt', en: 'Customer signature missing' }, fixed: { de: 'Unterschrift eingegangen', en: 'Signature received' } },
      { label: { de: 'Dokumentation auf Deutsch', en: 'Documentation in German' }, ok: false, detail: { de: '2 von 9 Handbüchern fehlen', en: '2 of 9 manuals missing' }, fixed: { de: 'Alle 9 Handbücher übergeben', en: 'All 9 manuals handed over' } },
      { label: { de: 'Schulung der Bediener', en: 'Operator training' }, ok: true, detail: { de: 'Teilnehmerliste unterschrieben', en: 'Attendance list signed' } }
    ]
  };
  var STEPS = [
    { de: 'Vertrag lesen', en: 'Read contract' },
    { de: 'Nachweise prüfen', en: 'Check proofs' },
    { de: 'Lücke schließen', en: 'Close the gap' }
  ];
  var ORDER = [0, 1, 2, 3]; // proof index in reading order of the clause

  var story = { phase: 0, marksOn: 0, checked: 0, done: {}, timers: [], el: {} };
  function later(fn, ms) { story.timers.push(window.setTimeout(fn, ms)); }
  function stopTimers() { story.timers.forEach(window.clearTimeout); story.timers = []; }
  function proofOk(i) { return CASE.proofs[i].ok || !!story.done[i]; }
  function markIsOn(i) { return ORDER.indexOf(i) < story.marksOn; }
  function isChecked(i) { return i < story.checked; }

  function buildStory() {
    var root = $('story');
    if (!root) return;
    CM.clear(root);
    var el = story.el = { marks: {}, rows: [], steps: [] };

    el.pill = h('span', { class: 'pill' });
    var steps = h('div', { class: 'story-steps', role: 'group', 'aria-label': t('Ablauf', 'Steps') });
    STEPS.forEach(function (step, i) {
      var button = h('button', { type: 'button', onclick: function () { jump(i); } }, h('i', { text: String(i + 1) }), h('span', { text: t(step) }));
      el.steps.push(button);
      steps.appendChild(button);
    });

    var clause = h('p', { class: 'paper-clause' });
    CASE.clause[CM.lang].forEach(function (part) {
      if (typeof part === 'string') { clause.appendChild(document.createTextNode(part)); return; }
      var mark = h('mark', { text: part[0] });
      el.marks[part[1]] = mark;
      clause.appendChild(mark);
    });
    var paper = h('div', { class: 'paper' },
      h('div', { class: 'paper-head', text: t(CASE.source) }),
      h('div', { class: 'paper-lines' }, h('i'), h('i'), h('i', { class: 'short' })),
      clause,
      h('div', { class: 'paper-lines' }, h('i'), h('i', { class: 'short' })),
      h('div', { class: 'scan', 'aria-hidden': 'true' }));

    var list = h('div', { class: 'story-list' });
    CASE.proofs.forEach(function (proof, i) {
      var row = h('button', { class: 'story-row', type: 'button', onclick: function () { resolve(i); } },
        h('span', { class: 'state', 'aria-hidden': 'true' }),
        h('span', { class: 'story-row-text' }, h('strong', { text: t(proof.label) }), h('small')),
        h('span', { class: 'story-row-act', text: t('Erledigen', 'Resolve') }));
      row.addEventListener('mouseenter', function () { if (el.marks[i]) el.marks[i].classList.add('is-hot'); });
      row.addEventListener('mouseleave', function () { if (el.marks[i]) el.marks[i].classList.remove('is-hot'); });
      el.rows.push(row);
      list.appendChild(row);
    });

    el.amount = h('strong', { class: 'num', text: CM.eur(CASE.amount) });
    el.moneyLabel = h('span');
    el.meter = h('i');
    el.hint = h('p', { class: 'story-hint' });
    el.replay = h('button', { class: 'linkbtn', type: 'button', text: t('Nochmal abspielen', 'Replay'), onclick: play });

    root.appendChild(h('div', { class: 'story-top' }, h('div', null, h('strong', { text: t(CASE.name) }), h('small', { text: CASE.customer })), el.pill));
    root.appendChild(steps);
    root.appendChild(h('div', { class: 'story-body' }, paper, list));
    root.appendChild(h('div', { class: 'story-foot' },
      h('div', { class: 'story-money' }, el.moneyLabel, el.amount),
      h('div', { class: 'story-progress' }, h('div', { class: 'meter' }, el.meter), el.hint),
      el.replay));
    syncStory();
  }

  function syncStory() {
    var el = story.el, root = $('story');
    if (!root || !el.pill) return;
    var total = CASE.proofs.length;
    var checkedOk = 0, missing = 0;
    CASE.proofs.forEach(function (proof, i) {
      var on = markIsOn(i), checked = isChecked(i), ok = proofOk(i);
      if (checked && ok) checkedOk += 1;
      if (!ok) missing += 1;
      var mark = el.marks[i];
      if (mark) {
        mark.classList.toggle('on', on);
        mark.classList.toggle('is-ok', checked && ok);
        mark.classList.toggle('is-miss', checked && !ok);
      }
      var row = el.rows[i];
      row.classList.toggle('is-in', on);
      row.classList.toggle('is-pending', on && !checked && story.phase > 0);
      row.classList.toggle('is-ok', checked && ok);
      row.classList.toggle('is-miss', checked && !ok);
      row.classList.toggle('is-fixed', checked && !proof.ok && ok);
      var actionable = checked && !ok && story.phase === 2;
      row.classList.toggle('is-actionable', actionable);
      row.disabled = !actionable;
      row.querySelector('small').textContent = !on ? '' : !checked ? (story.phase === 0 ? t('im Vertrag gefunden', 'found in the contract') : t('wird geprüft …', 'checking …')) : (proof.ok ? t(proof.detail) : (ok ? t(proof.fixed) : t(proof.detail)));
    });
    var allChecked = story.checked >= total;
    var free = allChecked && missing === 0;
    root.setAttribute('data-phase', String(story.phase));
    root.classList.toggle('is-free', free);
    el.steps.forEach(function (button, i) {
      button.classList.toggle('is-active', i === story.phase);
      button.classList.toggle('is-done', i < story.phase || free);
      button.setAttribute('aria-pressed', String(i === story.phase));
    });
    el.pill.className = 'pill ' + (free ? 'pill-ok' : allChecked ? 'pill-miss' : 'pill-neutral');
    el.pill.textContent = free ? t('Bereit zur Rechnung', 'Ready to invoice')
      : allChecked ? t('Blockiert · ' + missing + ' fehlen', 'Blocked · ' + missing + ' missing')
        : story.phase === 0 ? t('Vertrag wird gelesen …', 'Reading contract …') : t('Nachweise werden geprüft …', 'Checking proofs …');
    el.moneyLabel.textContent = free ? t('Schlussrate frei', 'Final payment released') : t('Schlussrate blockiert', 'Final payment blocked');
    el.meter.style.width = Math.round(checkedOk / total * 100) + '%';
    el.hint.textContent = free ? t('Alle Nachweise liegen vor.', 'All proofs are in.')
      : story.phase === 2 ? t('Klicken Sie auf die roten Punkte.', 'Click the red items.')
        : checkedOk + ' / ' + total + ' ' + t('Nachweise', 'proofs');
    el.replay.hidden = story.phase !== 2;
  }

  function runChecks(from) {
    story.phase = 1;
    story.marksOn = ORDER.length;
    story.checked = from;
    syncStory();
    CASE.proofs.forEach(function (_, i) {
      if (i < from) return;
      later(function () { story.checked = i + 1; syncStory(); }, 450 * (i - from + 1));
    });
    later(function () { story.phase = 2; syncStory(); }, 450 * (CASE.proofs.length - from) + 500);
  }
  function play() {
    stopTimers();
    story.phase = 0; story.marksOn = 0; story.checked = 0; story.done = {};
    syncStory();
    if (CM.reducedMotion) { story.phase = 2; story.marksOn = ORDER.length; story.checked = CASE.proofs.length; syncStory(); return; }
    ORDER.forEach(function (_, n) { later(function () { story.marksOn = n + 1; syncStory(); }, 600 + n * 480); });
    later(function () { runChecks(0); }, 600 + ORDER.length * 480 + 350);
  }
  function jump(step) {
    stopTimers();
    story.done = {};
    if (step === 0) { play(); return; }
    if (step === 1) { runChecks(0); return; }
    story.phase = 2; story.marksOn = ORDER.length; story.checked = CASE.proofs.length;
    syncStory();
  }
  function resolve(i) {
    if (story.phase !== 2 || proofOk(i)) return;
    story.done[i] = true;
    syncStory();
  }

  /* ---------- live clause reader ---------- */
  function initClause() {
    var input = $('clause-input'), output = $('clause-output');
    if (!input || !output) return;
    var samples = CM.clause.samples;
    function isSample(value) { return Object.keys(samples).some(function (key) { return samples[key] === value; }); }
    input.value = CM.lang === 'en' ? samples.en : samples.de;
    var run = CM.clause.live(input, output);
    document.querySelectorAll('[data-sample]').forEach(function (button) {
      button.addEventListener('click', function () { input.value = samples[button.getAttribute('data-sample')]; run(); });
    });
    document.addEventListener('cm:lang', function () {
      if (isSample(input.value) && input.value !== samples.thirds) { input.value = CM.lang === 'en' ? samples.en : samples.de; run(); }
    });
  }

  /* ---------- calculator ---------- */
  function round(value, step) { return Math.round(value / step) * step; }
  function updateCalc() {
    var revenue = Number($('calc-revenue').value) * 1e6;
    var share = Number($('calc-share').value);
    var days = Number($('calc-days').value);
    var rate = Number($('calc-rate').value);
    var cash = revenue * share / 100 * days / 365;
    $('out-revenue').textContent = t(CM.num(revenue / 1e6) + ' Mio. €', '€' + CM.num(revenue / 1e6) + 'M');
    $('out-share').textContent = CM.pct(share);
    $('out-days').textContent = days + ' ' + t('Tage', 'days');
    $('out-rate').textContent = CM.pct(rate);
    CM.tween($('calc-cash'), round(cash, 10000), CM.eur, 350);
    CM.tween($('calc-cost'), round(cash * rate / 100, 1000), CM.eur, 350);
    $('calc-bar-fill').style.width = Math.min(100, Math.round(days / 365 * 100)) + '%';
  }
  function initCalc() {
    if (!$('calc-revenue')) return;
    ['calc-revenue', 'calc-share', 'calc-days', 'calc-rate'].forEach(function (id) { $(id).addEventListener('input', updateCalc); });
    document.addEventListener('cm:lang', function () {
      ['calc-cash', 'calc-cost'].forEach(function (id) { $(id).removeAttribute('data-value'); });
      updateCalc();
    });
    updateCalc();
  }

  /* ---------- counters ---------- */
  function initCounters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var target = Number(el.getAttribute('data-count'));
      CM.onVisible(el, function () { el.setAttribute('data-value', '0'); CM.tween(el, target, function (v) { return String(Math.round(v)); }, 900); });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildStory();
    if ($('story')) CM.onVisible($('story'), play);
    document.addEventListener('cm:lang', buildStory);
    initClause();
    initCalc();
    initCounters();
    // "Exactly this, for my setup": the simulation passes the chosen setup along as ?setup=…
    var setup = new URLSearchParams(window.location.search).get('setup');
    var field = document.querySelector('#kontakt [name="payment-blocker"]');
    if (setup && field && !field.value) field.value = CM.t('Mein Setup: ', 'My setup: ') + setup.slice(0, 200);
    var note = $('local-form-note');
    if (note && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) note.hidden = false;
  });
})();
