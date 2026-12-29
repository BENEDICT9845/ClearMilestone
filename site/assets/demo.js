/* ClearMilestone simulated platform (public demo).
   One job: get the final payment of a machine project released. The journey has five screens:
   today's problem, setup, daily work, billing release, outcome.
   Everything runs in the browser. No network calls. All data is invented.
   Nothing is really sent or connected: every action is simulated with a short delay. */
(function () {
  'use strict';
  var CM = window.CM, h = CM.h, t = CM.t;
  function $(id) { return document.getElementById(id); }
  function L(de, en) { return { de: de, en: en }; }
  function P(label, ok, detail, owner, side, cat, ask) { return { label: label, ok: ok, detail: detail, owner: owner, side: side, cat: cat, ask: ask }; }
  function dateInDays(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString(CM.lang === 'en' ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  /* ---------- invented sample data ---------- */
  // clause: plain strings and [text, proofIndex] pairs that link a phrase to a proof.
  var PROJECTS = [
    {
      id: 'bml4', name: L('Montagelinie BML-4', 'Assembly line BML-4'), customer: 'Nordwerk Zelltechnik GmbH', amount: 195000, days: 74,
      ref: '§ 5.3', source: L('Liefervertrag · Seite 7', 'Supply contract · page 7'),
      clause: {
        de: ['10 % nach ', ['Endabnahme beim Auftraggeber', 0], ', ', ['unterzeichnetem Abnahmeprotokoll', 3], ' und ', ['Übergabe der vollständigen Dokumentation in deutscher Sprache', 4], '. ', ['Die Bediener sind vorher zu schulen', 1], '.'],
        en: ['10% after ', ['final acceptance at the customer’s site', 0], ', ', ['signed acceptance protocol', 3], ' and ', ['handover of the complete documentation in German', 4], '. ', ['Operators must be trained beforehand', 1], '.']
      },
      proofs: [
        P(L('Endabnahme durchgeführt', 'Final acceptance carried out'), true, L('Abnahmebericht liegt vor', 'Acceptance report on file'), L('Projektleitung', 'Project management')),
        P(L('Schulung der Bediener', 'Operator training'), true, L('Teilnehmerliste unterschrieben', 'Attendance list signed'), L('Service', 'Service')),
        P(L('Inbetriebnahmebericht', 'Commissioning report'), true, L('liegt vor', 'on file'), L('Service', 'Service')),
        P(L('Abnahmeprotokoll unterschrieben', 'Acceptance protocol signed'), false, L('Unterschrift des Kunden fehlt', 'Customer signature missing'), L('T. Weber, Projektleitung', 'T. Weber, project management'), 'customer', 'sign', L('die Unterschrift auf dem Abnahmeprotokoll der Endabnahme', 'the signature on the final acceptance protocol')),
        P(L('Dokumentation auf Deutsch', 'Documentation in German'), false, L('2 von 9 Handbüchern nur auf Englisch', '2 of 9 manuals exist only in English'), L('J. Ritter, Technische Dokumentation', 'J. Ritter, technical documentation'), 'internal', 'docs')
      ]
    },
    {
      id: 'px2', name: L('Prüfstand PX-2', 'Test bench PX-2'), customer: 'Tarvik Antriebe GmbH', amount: 148000, days: 51,
      ref: '§ 7.2', source: L('Bestellung mit Anlage 2 · Seite 3', 'Purchase order with Annex 2 · page 3'),
      clause: {
        de: ['10 % nach erfolgreicher Endabnahme. Die Abnahme gilt als erfolgt, wenn das ', ['Abnahmeprotokoll unterzeichnet', 1], ' ist, der ', ['Leistungstest nach Anlage 2', 0], ' bestanden ist und ', ['alle Restpunkte erledigt oder schriftlich akzeptiert', 3], ' sind. ', ['Die Dokumentation ist zu übergeben', 2], '.'],
        en: ['10% after successful final acceptance. Acceptance is complete once the ', ['acceptance protocol is signed', 1], ', the ', ['performance test under Annex 2', 0], ' is passed and ', ['all punch list items are closed or accepted in writing', 3], '. ', ['The documentation must be handed over', 2], '.']
      },
      proofs: [
        P(L('Leistungstest bestanden', 'Performance test passed'), true, L('Prüfbericht nach Anlage 2', 'Test report under Annex 2'), L('Inbetriebnahme', 'Commissioning')),
        P(L('Abnahmeprotokoll unterschrieben', 'Acceptance protocol signed'), true, L('unter Vorbehalt der Restpunkte', 'subject to the punch list'), L('Projektleitung', 'Project management')),
        P(L('Dokumentation übergeben', 'Documentation handed over'), true, L('Übergabe bestätigt', 'Handover confirmed'), L('Technische Dokumentation', 'Technical documentation')),
        P(L('Restpunkte erledigt', 'Punch list closed'), false, L('3 von 14 Restpunkten offen', '3 of 14 punch list items open'), L('M. Brandt, Service', 'M. Brandt, service'), 'internal', 'punch')
      ]
    },
    {
      id: 'vl7', name: L('Verpackungslinie VL-7', 'Packaging line VL-7'), customer: 'Feinkost Lindhof GmbH', amount: 122000, days: 33,
      ref: L('Ziffer 4.4', 'Clause 4.4'), source: L('Liefervertrag · Seite 5', 'Supply contract · page 5'),
      clause: {
        de: ['Schlusszahlung von 10 % nach Abnahme der Linie mit ', ['nachgewiesener Ausbringung von 120 Packungen pro Minute über 8 Stunden', 2], ', Übergabe der ', ['CE-Konformitätserklärung', 3], ' und der ', ['Dokumentation', 4], '. ', ['Montage', 0], ' und ', ['Inbetriebnahme', 1], ' müssen abgeschlossen sein.'],
        en: ['Final payment of 10% after acceptance of the line with ', ['proven output of 120 packs per minute over 8 hours', 2], ', handover of the ', ['CE declaration of conformity', 3], ' and the ', ['documentation', 4], '. ', ['Installation', 0], ' and ', ['commissioning', 1], ' must be complete.']
      },
      proofs: [
        P(L('Montage abgeschlossen', 'Installation complete'), true, L('Montagebericht liegt vor', 'Installation report on file'), L('Montage', 'Installation')),
        P(L('Inbetriebnahme abgeschlossen', 'Commissioning complete'), true, L('Protokoll liegt vor', 'Protocol on file'), L('Inbetriebnahme', 'Commissioning')),
        P(L('Leistungsnachweis 120 pro Minute', 'Performance proof, 120 per minute'), false, L('Testlauf erreichte 112 pro Minute', 'Test run reached 112 per minute'), L('S. Aydin, Inbetriebnahme', 'S. Aydin, commissioning'), 'internal', 'test'),
        P(L('CE-Konformitätserklärung', 'CE declaration of conformity'), false, L('Entwurf, nicht unterzeichnet', 'Draft, not signed'), L('K. Hofmann, Konstruktion', 'K. Hofmann, engineering'), 'internal', 'cert'),
        P(L('Dokumentation übergeben', 'Documentation handed over'), false, L('Wartungsplan fehlt', 'Maintenance plan missing'), L('J. Ritter, Technische Dokumentation', 'J. Ritter, technical documentation'), 'internal', 'docs')
      ]
    },
    {
      id: 'rz12', name: L('Roboterzelle RZ-12', 'Robot cell RZ-12'), customer: 'Metallform Brenz GmbH', amount: 87000, days: 22,
      ref: '§ 6.1', source: L('Auftragsbestätigung · Seite 2', 'Order confirmation · page 2'),
      clause: {
        de: ['10 % nach ', ['Endabnahme beim Kunden', 2], ' und ', ['Schulung des Bedienpersonals', 3], ', spätestens jedoch 60 Tage nach ', ['Lieferung', 0], ', sofern die Verzögerung nicht vom Lieferanten zu vertreten ist. ', ['Die Zelle ist vorher in Betrieb zu nehmen', 1], '.'],
        en: ['10% after ', ['final acceptance at the customer', 2], ' and ', ['training of the operating staff', 3], ', but no later than 60 days after ', ['delivery', 0], ', unless the supplier is responsible for the delay. ', ['The cell must be commissioned beforehand', 1], '.']
      },
      note: L('Der Vertrag nennt eine Frist: 60 Tage nach Lieferung. Ob sie greift, prüft Ihre Rechtsberatung.', 'The contract names a deadline: 60 days after delivery. Whether it applies is a question for your lawyer.'),
      proofs: [
        P(L('Lieferung quittiert', 'Delivery confirmed'), true, L('Lieferschein unterschrieben', 'Delivery note signed'), L('Versand', 'Shipping')),
        P(L('Inbetriebnahme abgeschlossen', 'Commissioning complete'), true, L('Protokoll liegt vor', 'Protocol on file'), L('Service', 'Service')),
        P(L('Abnahmeprotokoll unterschrieben', 'Acceptance protocol signed'), false, L('Kunde hat den Termin zweimal verschoben', 'Customer postponed the date twice'), L('T. Weber, Projektleitung', 'T. Weber, project management'), 'customer', 'sign', L('einen verbindlichen Termin für die Endabnahme', 'a binding date for the final acceptance')),
        P(L('Schulungsnachweis', 'Training record'), false, L('Teilnehmerliste nicht unterschrieben', 'Attendance list not signed'), L('M. Brandt, Service', 'M. Brandt, service'), 'customer', 'sign', L('die Unterschriften auf der Teilnehmerliste der Schulung', 'the signatures on the training attendance list'))
      ]
    },
    {
      id: 'ft3', name: L('Fördertechnik FT-3', 'Conveyor system FT-3'), customer: 'Logistik Rheinaue GmbH', amount: 60000, days: 12,
      ref: L('Ziffer 3', 'Clause 3'), source: L('Auftragsbestätigung · Seite 1', 'Order confirmation · page 1'),
      clause: {
        de: ['Restzahlung 10 % nach ', ['Inbetriebnahme', 1], ' und ', ['Übergabe der Dokumentation', 2], '. ', ['Die Lieferung erfolgt frei Haus', 0], '.'],
        en: ['Remaining 10% after ', ['commissioning', 1], ' and ', ['handover of the documentation', 2], '. ', ['Delivery is carriage paid', 0], '.']
      },
      proofs: [
        P(L('Lieferung quittiert', 'Delivery confirmed'), true, L('Lieferschein unterschrieben', 'Delivery note signed'), L('Versand', 'Shipping')),
        P(L('Inbetriebnahmeprotokoll', 'Commissioning protocol'), true, L('vom Kunden gegengezeichnet', 'countersigned by the customer'), L('Service', 'Service')),
        P(L('Dokumentation übergeben', 'Documentation handed over'), false, L('Schaltpläne nicht im Format des Kunden', 'Wiring diagrams not in the customer’s format'), L('K. Hofmann, Konstruktion', 'K. Hofmann, engineering'), 'internal', 'docs')
      ]
    }
  ];

  /* ---------- state ---------- */
  var HOME = '/';
  var VIEWS = ['today', 'setup', 'work', 'release', 'outcome'];
  var VIEW = {
    today: { label: L('Heute', 'Today'), sub: L('Das Problem', 'The problem') },
    setup: { label: L('Einrichtung', 'Setup'), sub: L('Ein Tag, kein IT-Projekt', 'One day, no IT project') },
    work: { label: L('Arbeiten', 'Daily work'), sub: L('Lücken schließen', 'Close the gaps') },
    release: { label: L('Fakturafreigabe', 'Billing release'), sub: L('Was zu berechnen ist', 'What to bill') },
    outcome: { label: L('Ergebnis', 'Outcome'), sub: L('Vom Start bis jetzt', 'From start to now') }
  };
  var CATS = {
    sign: L('Unterschrift oder Termin des Kunden', 'Customer signature or date'),
    docs: L('Dokumentation', 'Documentation'),
    test: L('Leistungsnachweis', 'Performance proof'),
    punch: L('Restpunkte', 'Punch list'),
    cert: L('CE-Erklärung', 'CE declaration')
  };
  var PO = { bml4: '4500-0118', px2: '4500-0204', vl7: 'B-77312', rz12: '4500-0231', ft3: 'PO-5518' };
  var ERPS = ['SAP', 'proALPHA', 'abas', 'APplus', 'ams.erp'];
  var SOURCES = [L('SharePoint', 'SharePoint'), L('Netzlaufwerk', 'Network drive'), L('E-Mail-Postfach', 'Email inbox'), L('DMS', 'DMS')];
  var FILES = [
    ['Abnahmebericht_BML-4.pdf', L('Endabnahme · BML-4', 'Final acceptance · BML-4'), true],
    ['Teilnehmerliste_Schulung_BML-4.pdf', L('Schulung · BML-4', 'Training · BML-4'), true],
    ['Pruefbericht_PX-2_Anlage2.pdf', L('Leistungstest · PX-2', 'Performance test · PX-2'), true],
    ['IBN-Protokoll_VL-7.pdf', L('Inbetriebnahme · VL-7', 'Commissioning · VL-7'), true],
    ['Lieferschein_RZ-12.pdf', L('Lieferung · RZ-12', 'Delivery · RZ-12'), true],
    ['Abnahmeprotokoll_BML-4.pdf', L('Unterschrift des Kunden fehlt', 'Customer signature missing'), false]
  ];

  var state = {
    view: 'today', pid: 'bml4', rid: '', st: {}, sent: {}, playing: false, enter: true, unlocked: {}, firma: '', clauseText: null,
    setup: { erp: '', source: '', done: {}, busy: '', fresh: '' }, seen: { today: true }, log: []
  };
  var timers = [];
  function later(fn, ms) { timers.push(window.setTimeout(fn, CM.reducedMotion ? Math.min(ms, 60) : ms)); }
  function byId(id) { return PROJECTS.filter(function (p) { return p.id === id; })[0]; }
  function project() { return byId(state.pid); }
  function status(p, i) { return p.proofs[i].ok ? 'ok' : (state.st[p.id + ':' + i] || 'miss'); }
  function isIn(p, i) { var s = status(p, i); return s === 'ok' || s === 'done'; }
  function have(p) { return p.proofs.filter(function (_, i) { return isIn(p, i); }).length; }
  function missing(p) { return p.proofs.length - have(p); }
  function erp() { return state.setup.erp || t('Ihrem ERP', 'your ERP'); }
  function erpShort() { return state.setup.erp || 'ERP'; }
  function totals() {
    var x = { total: 0, ready: 0, sent: 0, miss: 0, readyCount: 0, sentCount: 0 };
    PROJECTS.forEach(function (p) {
      x.total += p.amount; x.miss += missing(p);
      if (missing(p) === 0) { x.ready += p.amount; x.readyCount += 1; }
      if (state.sent[p.id] === 'done') { x.sent += p.amount; x.sentCount += 1; }
    });
    return x;
  }
  var START = { total: 0, miss: 0, oldest: 0 };
  PROJECTS.forEach(function (p) {
    START.total += p.amount; START.oldest = Math.max(START.oldest, p.days);
    p.proofs.forEach(function (proof) { if (!proof.ok) START.miss += 1; });
  });
  function log(text) {
    state.log.unshift({ time: new Date().toLocaleTimeString(CM.lang === 'en' ? 'en-GB' : 'de-DE', { hour: '2-digit', minute: '2-digit' }), text: text });
  }
  function go(view) {
    state.view = view; state.seen[view] = true; state.enter = true;
    render();
    window.scrollTo({ top: 0, behavior: CM.reducedMotion ? 'auto' : 'smooth' });
  }

  /* ---------- toast and modal ---------- */
  var toastTimer = null;
  function toast(text) {
    var el = $('toast');
    el.textContent = text;
    el.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }
  function closeModal() { CM.clear($('modal-root')); document.removeEventListener('keydown', escClose); }
  function escClose(event) { if (event.key === 'Escape') closeModal(); }
  function openModal(title, body, actions) {
    closeModal();
    var box = h('div', { class: 'modal-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'modal-head' }, h('h3', { text: title }), h('button', { class: 'modal-x', type: 'button', 'aria-label': t('Schließen', 'Close'), text: '×', onclick: closeModal })),
      h('div', { class: 'modal-body' }, body),
      h('div', { class: 'modal-foot' }, actions));
    $('modal-root').appendChild(h('div', { class: 'modal', onclick: function (event) { if (event.target === event.currentTarget) closeModal(); } }, box));
    document.addEventListener('keydown', escClose);
    var first = box.querySelector('.modal-foot .button');
    if (first) first.focus();
  }

  /* ---------- actions ---------- */
  function complete(p, i, quiet) {
    var key = p.id + ':' + i;
    state.st[key] = 'busy';
    render();
    later(function () {
      state.st[key] = 'done';
      log({ de: 'Liegt vor: ' + p.proofs[i].label.de + ' · ' + p.name.de, en: 'Now in: ' + p.proofs[i].label.en + ' · ' + p.name.en });
      if (missing(p) === 0) {
        state.unlocked[p.id] = 'new';
        log({ de: 'Bereit zur Faktura: ' + p.name.de, en: 'Ready to bill: ' + p.name.en });
      }
      render();
      if (!quiet) toast(t('Liegt jetzt vor: ', 'Now in: ') + t(p.proofs[i].label));
    }, 1300);
  }
  function requestFromCustomer(p, i) {
    var proof = p.proofs[i];
    var area = h('textarea', { class: 'mail', 'aria-label': t('E-Mail-Text', 'Email text') });
    area.value = t(
      'Guten Tag,\n\nfür die Schlussrechnung nach ' + t(p.ref) + ' unseres Vertrags fehlt uns noch ' + proof.ask.de + '.\n\nKönnen Sie uns das bis zum ' + dateInDays(5) + ' zusenden?\n\nMit freundlichen Grüßen',
      'Hello,\n\nfor the final invoice under ' + t(p.ref) + ' of our contract we still need ' + proof.ask.en + '.\n\nCould you send it by ' + dateInDays(5) + '?\n\nKind regards');
    openModal(t('Beim Kunden anfordern', 'Request from the customer'),
      [h('dl', { class: 'mail-meta' },
        h('dt', { text: t('An', 'To') }), h('dd', { text: p.customer }),
        h('dt', { text: t('Betreff', 'Subject') }), h('dd', { text: t(p.name) + ': ' + t(proof.label) })),
      area,
      h('p', { class: 'hint', text: t('Simulation: Es wird nichts verschickt.', 'Simulation: nothing is actually sent.') })],
      [h('button', { class: 'button button-primary button-small', type: 'button', text: t('Senden', 'Send'), onclick: function () {
        closeModal(); toast(t('Anfrage gesendet', 'Request sent'));
        log({ de: 'Beim Kunden angefragt: ' + proof.label.de + ' · ' + p.name.de, en: 'Requested from customer: ' + proof.label.en + ' · ' + p.name.en });
        complete(p, i);
      } }),
        h('button', { class: 'button button-ghost button-small', type: 'button', text: t('Abbrechen', 'Cancel'), onclick: closeModal })]);
  }
  function assignTask(p, i) {
    var who = { de: p.proofs[i].owner.de.split(',')[0], en: p.proofs[i].owner.en.split(',')[0] };
    toast(t('Aufgabe zugewiesen: ', 'Task assigned: ') + t(who));
    log({ de: 'Aufgabe an ' + who.de + ': ' + p.proofs[i].label.de, en: 'Task to ' + who.en + ': ' + p.proofs[i].label.en });
    complete(p, i);
  }
  function playAll() {
    var p = project();
    if (state.playing) return;
    var open = [];
    p.proofs.forEach(function (_, i) { if (status(p, i) === 'miss') open.push(i); });
    if (!open.length) return;
    state.playing = true;
    open.forEach(function (i, n) { later(function () { complete(p, i, true); }, 500 + n * 1700); });
    later(function () {
      state.playing = false;
      render();
      var block = $('release-block');
      if (block && block.scrollIntoView) block.scrollIntoView({ behavior: CM.reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }, 500 + open.length * 1700);
  }
  function sendRelease(p) {
    state.sent[p.id] = 'busy';
    render();
    later(function () {
      state.sent[p.id] = 'done';
      log({ de: 'An Buchhaltung übergeben: ' + p.name.de + ' · ' + new Intl.NumberFormat('de-DE').format(p.amount) + ' €', en: 'Handed to accounting: ' + p.name.en + ' · €' + new Intl.NumberFormat('en-US').format(p.amount) });
      render();
      toast(t('An die Buchhaltung übergeben', 'Handed to accounting'));
    }, 1100);
  }
  function reset() {
    timers.forEach(window.clearTimeout); timers = [];
    state.st = {}; state.sent = {}; state.unlocked = {}; state.playing = false; state.enter = true; state.log = []; state.rid = '';
    state.setup.done = {}; state.setup.busy = ''; state.setup.fresh = '';
    render();
  }

  /* ---------- top strip: the numbers that matter, on every screen ---------- */
  var cashEl = null;
  function buildCash() {
    var root = $('cash');
    CM.clear(root);
    cashEl = {
      blocked: h('strong', { class: 'num' }), ready: h('strong', { class: 'num' }), sent: h('strong', { class: 'num' }), miss: h('strong', { class: 'num' }),
      barSent: h('i', { class: 'cashbar-sent' }), barReady: h('i', { class: 'cashbar-ready' })
    };
    root.appendChild(h('div', { class: 'cash-main' }, h('span', { text: t('Geliefert, aber blockiert', 'Delivered, but blocked') }), cashEl.blocked));
    root.appendChild(h('div', { class: 'cash-mid' },
      h('div', { class: 'cashbar', 'aria-hidden': 'true' }, cashEl.barSent, cashEl.barReady),
      h('div', { class: 'cash-legend' },
        h('span', null, h('i', { class: 'key key-sent' }), t('An Buchhaltung übergeben', 'Handed to accounting') + ' ', cashEl.sent),
        h('span', null, h('i', { class: 'key key-ready' }), t('Bereit zur Faktura', 'Ready to bill') + ' ', cashEl.ready),
        h('span', null, h('i', { class: 'key key-miss' }), t('Fehlende Nachweise', 'Missing proofs') + ' ', cashEl.miss))));
    root.appendChild(h('button', { class: 'linkbtn', type: 'button', text: t('Zurücksetzen', 'Reset'), onclick: reset }));
  }
  function syncCash() {
    var x = totals();
    CM.tween(cashEl.blocked, x.total - x.ready, CM.eur, 700);
    CM.tween(cashEl.ready, x.ready - x.sent, CM.eur, 700);
    CM.tween(cashEl.sent, x.sent, CM.eur, 700);
    CM.tween(cashEl.miss, x.miss, function (v) { return String(Math.round(v)); }, 400);
    cashEl.barSent.style.width = (x.sent / x.total * 100) + '%';
    cashEl.barReady.style.width = ((x.ready - x.sent) / x.total * 100) + '%';
  }

  /* ---------- journey navigation ---------- */
  function stepDone(view) {
    var x = totals(), d = state.setup.done;
    if (view === 'today') return !!state.seen.setup;
    if (view === 'setup') return !!(d.contracts && d.proofs && d.items);
    if (view === 'work') return x.readyCount > 0;
    if (view === 'release') return x.sentCount > 0;
    return false;
  }
  function renderNav() {
    var root = $('jnav');
    CM.clear(root);
    VIEWS.forEach(function (view, n) {
      var done = stepDone(view);
      root.appendChild(h('button', { class: 'jstep' + (done ? ' is-done' : ''), type: 'button', 'aria-current': state.view === view ? 'step' : null, onclick: function () { go(view); } },
        h('i', { text: done ? '' : String(n + 1) }),
        h('span', null, h('strong', { text: t(VIEW[view].label) }), h('small', { text: t(VIEW[view].sub) }))));
    });
    root.appendChild(h('button', { class: 'jstep jstep-extra', type: 'button', 'aria-current': state.view === 'clause' ? 'step' : null, onclick: function () { go('clause'); } },
      h('i', { text: '§' }),
      h('span', null, h('strong', { text: t('Eigene Klausel', 'Your own terms') }), h('small', { text: t('Live testen', 'Test live') }))));
    // on narrow screens the steps scroll sideways: keep the current one in view
    var current = root.querySelector('[aria-current=step]');
    if (current && root.scrollWidth > root.clientWidth) root.scrollLeft = current.offsetLeft - root.offsetLeft - 12;
  }
  function vhead(view, title, sub) {
    var n = VIEWS.indexOf(view) + 1;
    return h('div', { class: 'vhead' },
      h('p', { class: 'eyebrow', text: t('Schritt ', 'Step ') + n + ' / ' + VIEWS.length + ' · ' + t(VIEW[view].label) }),
      h('h1', { text: title }), sub ? h('p', { text: sub }) : null);
  }
  function nextRow(view, extra) {
    return h('div', { class: 'next-row' }, extra || null,
      h('button', { class: 'button button-primary', type: 'button', onclick: function () { go(view); } }, t('Weiter: ', 'Next: ') + t(VIEW[view].label), h('span', { class: 'arrow', 'aria-hidden': 'true', text: '→' })));
  }
  function tile(label, value, tone) { return h('div', { class: 'tile' + (tone ? ' tile-' + tone : '') }, h('span', { text: label }), h('strong', { class: 'num', text: value })); }

  /* ---------- 1 today ---------- */
  function renderToday(root) {
    root.appendChild(vhead('today', t('Geliefert, aber nicht bezahlt.', 'Delivered, but not paid.'), t('Fünf Anlagen laufen beim Kunden. Die letzte Rate fehlt.', 'Five machines are running at the customer. The last payment is missing.')));
    root.appendChild(h('div', { class: 'tiles' },
      tile(t('Blockierte Schlussraten', 'Blocked final payments'), CM.eur(START.total), 'bad'),
      tile(t('Ältester Fall', 'Oldest case'), t(START.oldest + ' Tage', START.oldest + ' days')),
      tile(t('Fehlende Nachweise', 'Missing proofs'), String(START.miss)),
      tile(t('Wer hat die Liste?', 'Who has the list?'), t('Niemand', 'Nobody'), 'bad')));

    var cats = {};
    PROJECTS.forEach(function (p) {
      var seen = {};
      p.proofs.forEach(function (proof) {
        if (proof.ok) return;
        var c = cats[proof.cat] = cats[proof.cat] || { amount: 0, count: 0 };
        c.count += 1;
        if (!seen[proof.cat]) { seen[proof.cat] = true; c.amount += p.amount; }
      });
    });
    var keys = Object.keys(cats).sort(function (a, b) { return cats[b].amount - cats[a].amount; });
    var max = cats[keys[0]].amount;
    var bars = h('div', { class: 'bars' });
    keys.forEach(function (key, n) {
      var fill = h('i');
      fill.style.width = '0%';
      window.setTimeout(function () { fill.style.width = Math.round(cats[key].amount / max * 100) + '%'; }, 80 + n * 90);
      bars.appendChild(h('div', { class: 'bar-row' },
        h('span', { class: 'bar-label', text: t(CATS[key]) }),
        h('div', { class: 'bar-track' }, fill),
        h('span', { class: 'bar-value num' }, h('b', { text: CM.eur(cats[key].amount) }), ' · ' + cats[key].count)));
    });
    root.appendChild(h('div', { class: 'card' },
      h('h2', { text: t('Woran es hängt', 'What it is stuck on') }),
      h('p', { class: 'hint', text: t('Betroffene Schlussraten · Zahl der fehlenden Nachweise', 'Final payments affected · number of missing proofs') }),
      bars));
    root.appendChild(h('div', { class: 'trio' },
      h('div', { class: 'card' }, h('small', { text: t('Vertrag', 'Contract') }), h('strong', { text: t('Die Bedingung steht auf Seite 7', 'The condition is on page 7') })),
      h('div', { class: 'card' }, h('small', { text: t('Nachweise', 'Proofs') }), h('strong', { text: t('Verstreut in Ordnern und E-Mails', 'Scattered across folders and emails') })),
      h('div', { class: 'card' }, h('small', { text: t('Buchhaltung', 'Accounting') }), h('strong', { text: t('Erfährt es zuletzt', 'Finds out last') }))));
    root.appendChild(nextRow('setup'));
  }

  /* ---------- 2 setup ---------- */
  function runSetup(key) {
    state.setup.busy = key;
    render();
    later(function () {
      state.setup.busy = ''; state.setup.done[key] = true; state.setup.fresh = key;
      log(key === 'contracts' ? L('Einrichtung: 5 Verträge gelesen', 'Setup: 5 contracts read')
        : key === 'proofs' ? L('Einrichtung: 12 Nachweise zugeordnet, 9 fehlen', 'Setup: 12 proofs matched, 9 missing')
          : L('Einrichtung: 5 offene Schlussraten geladen', 'Setup: 5 open final payments loaded'));
      render();
    }, 1400);
  }
  function options(list, current, set) {
    var row = h('div', { class: 'optrow' });
    list.forEach(function (item) {
      var label = typeof item === 'string' ? item : t(item);
      var value = typeof item === 'string' ? item : item.en;
      row.appendChild(h('button', { class: 'chip', type: 'button', 'aria-pressed': String(current === value), text: label, onclick: function () { set(value); render(); } }));
    });
    return row;
  }
  function sourceLabel() {
    var hit = SOURCES.filter(function (s) { return s.en === state.setup.source; })[0];
    return hit ? t(hit) : '';
  }
  function setupStep(n, key, title, sub, controls, action, result) {
    var done = !!state.setup.done[key], busy = state.setup.busy === key;
    return h('div', { class: 'setup-step' + (done ? ' is-done' : '') + (busy ? ' is-busy' : '') + (state.setup.fresh === key ? ' is-fresh' : '') },
      h('div', { class: 'setup-no' }, done ? h('span', { class: 'state state-ok' }) : busy ? h('span', { class: 'state state-busy' }) : h('span', { class: 'step-no', text: String(n) })),
      h('div', { class: 'setup-main' },
        h('div', { class: 'setup-top' }, h('div', null, h('h2', { text: title }), h('p', { text: sub })),
          done ? null : h('button', { class: 'button button-primary button-small', type: 'button', disabled: busy || !!state.setup.busy, text: busy ? t('Läuft …', 'Working …') : action, onclick: function () { runSetup(key); } })),
        done ? null : controls,
        done ? result() : null));
  }
  function renderSetup(root) {
    root.appendChild(vhead('setup', t('Ein Tag. Kein IT-Projekt.', 'One day. No IT project.'), t('Drei Schritte. In ' + erp() + ' wird nichts geändert.', 'Three steps. Nothing changes in ' + erp() + '.')));
    var samples = CM.clause.samples;
    root.appendChild(setupStep(1, 'contracts', t('Verträge', 'Contracts'), t('Ihre Verträge und die Einkaufsbedingungen Ihrer Kunden.', 'Your contracts and your customers’ purchasing terms.'),
      null, t('Beispielverträge laden', 'Load sample contracts'), function () {
        var out = h('div', { class: 'setup-result' });
        CM.clause.render(out, CM.clause.parse(CM.lang === 'en' ? samples.en : samples.de));
        return [h('p', { class: 'setup-sum' }, h('b', { text: '5' }), ' ' + t('Verträge gelesen', 'contracts read') + ' · ', h('b', { text: '5' }), ' ' + t('Zahlungspläne', 'payment plans') + ' · ' + t('Beispiel BML-4:', 'Example BML-4:')), out];
      }));
    root.appendChild(setupStep(2, 'proofs', t('Nachweise', 'Proofs'), t('Wo liegen Protokolle, Berichte und Listen?', 'Where do protocols, reports and lists live?'),
      options(SOURCES, state.setup.source, function (v) { state.setup.source = v; }), t('Ordner verbinden', 'Connect folder'), function () {
        var list = h('div', { class: 'files' });
        FILES.forEach(function (file, n) {
          list.appendChild(h('div', { class: 'file-row' + (file[2] ? '' : ' is-miss'), style: 'animation-delay:' + (n * 90) + 'ms' },
            h('span', { class: 'state ' + (file[2] ? 'state-ok' : 'state-miss') }), h('code', { text: file[0] }), h('span', { text: t(file[1]) })));
        });
        return [h('p', { class: 'setup-sum' }, h('b', { text: '12' }), ' ' + t('Nachweise zugeordnet', 'proofs matched') + ' · ', h('b', { text: '9' }), ' ' + t('fehlen', 'missing') + (sourceLabel() ? ' · ' + sourceLabel() : '')), list];
      }));
    root.appendChild(setupStep(3, 'items', t('Offene Posten', 'Open items'), t('Ein Excel-Export aus Ihrem ERP genügt.', 'An Excel export from your ERP is enough.'),
      options(ERPS.concat([L('Anderes', 'Other')]), state.setup.erp, function (v) { state.setup.erp = v === 'Other' ? '' : v; }), t('Excel-Export laden', 'Load Excel export'), function () {
        var body = h('tbody');
        PROJECTS.forEach(function (p) {
          body.appendChild(h('tr', null, h('td', { text: t(p.name) }), h('td', { text: p.customer }), h('td', { class: 'num', text: CM.eur(p.amount) }), h('td', { class: 'num', text: t(p.days + ' Tage', p.days + ' days') })));
        });
        return [h('p', { class: 'setup-sum' }, h('b', { text: '5' }), ' ' + t('offene Schlussraten', 'open final payments') + ' · ', h('b', { text: CM.eur(START.total) }), state.setup.erp ? ' · ' + state.setup.erp : ''),
          h('table', { class: 'mini-table' }, body)];
      }));
    state.setup.fresh = '';
    root.appendChild(h('div', { class: 'datachips' },
      h('span', { text: t('Nur Lesezugriff', 'Read-only') }),
      h('span', { text: t('Keine Schnittstelle', 'No interface') }),
      h('span', { text: t('Keine Änderung im ERP', 'No change in the ERP') }),
      h('span', { text: t('Löschung schriftlich vereinbart', 'Deletion agreed in writing') })));
    root.appendChild(nextRow('work'));
  }

  /* ---------- 3 daily work ---------- */
  function renderSide(root) {
    root.appendChild(h('p', { class: 'side-title', text: t('Offene Schlussraten', 'Open final payments') }));
    PROJECTS.forEach(function (p) {
      var total = p.proofs.length, got = have(p), done = got === total;
      var ring = h('span', { class: 'ring' + (done ? ' is-done' : ''), 'aria-hidden': 'true' }, h('b', { text: got + '/' + total }));
      ring.style.setProperty('--p', String(Math.round(got / total * 100)));
      root.appendChild(h('button', {
        class: 'proj', type: 'button', 'aria-pressed': String(p.id === state.pid),
        onclick: function () { if (state.pid !== p.id) state.enter = true; state.pid = p.id; render(); }
      }, ring,
        h('span', { class: 'proj-text' }, h('strong', { text: t(p.name) }), h('small', { text: p.customer })),
        h('span', { class: 'proj-num' }, h('strong', { class: 'num', text: CM.eur(p.amount) }), h('small', { text: t(p.days + ' Tage', p.days + ' days') }))));
    });
  }
  function renderProject(root) {
    var p = project(), total = p.proofs.length, got = have(p), m = total - got, free = m === 0;
    var marks = {};
    var clause = h('p', { class: 'paper-clause' });
    p.clause[CM.lang].forEach(function (part) {
      if (typeof part === 'string') { clause.appendChild(document.createTextNode(part)); return; }
      var i = part[1];
      var mark = h('mark', { class: 'on ' + (isIn(p, i) ? 'is-ok' : 'is-miss'), text: part[0] });
      marks[i] = mark;
      clause.appendChild(mark);
    });
    var rows = h('div', { class: 'proofs' });
    p.proofs.forEach(function (proof, i) {
      var s = status(p, i);
      var action = null;
      if (s === 'miss') {
        action = proof.side === 'customer'
          ? h('button', { class: 'button button-mini', type: 'button', disabled: state.playing, text: t('Beim Kunden anfordern', 'Request from customer'), onclick: function () { requestFromCustomer(p, i); } })
          : h('button', { class: 'button button-mini', type: 'button', disabled: state.playing, text: t('Aufgabe zuweisen', 'Assign task'), onclick: function () { assignTask(p, i); } });
      }
      var detail = s === 'ok' ? t(proof.detail)
        : s === 'done' ? t('liegt jetzt vor', 'now in')
          : s === 'busy' ? (proof.side === 'customer' ? t('angefragt …', 'requested …') : t('in Arbeit …', 'in progress …'))
            : t(proof.detail);
      var row = h('div', { class: 'proof is-' + s },
        h('span', { class: 'state state-' + s, 'aria-hidden': 'true' }),
        h('div', { class: 'proof-text' }, h('strong', { text: t(proof.label) }), h('small', { text: detail + ' · ' + t(proof.owner) })),
        action);
      row.addEventListener('mouseenter', function () { if (marks[i]) marks[i].classList.add('is-hot'); });
      row.addEventListener('mouseleave', function () { if (marks[i]) marks[i].classList.remove('is-hot'); });
      rows.appendChild(row);
    });
    var sent = state.sent[p.id] === 'done';
    var pipe = h('ol', { class: 'pipe' },
      h('li', { class: 'is-done' }, h('i'), h('span', { text: t('Vertrag gelesen', 'Contract read') })),
      h('li', { class: free ? 'is-done' : 'is-active' }, h('i'), h('span', { text: t('Nachweise ', 'Proofs ') + got + '/' + total })),
      h('li', { class: sent ? 'is-done' : free ? 'is-active' : '' }, h('i'), h('span', { text: t('Fakturafreigabe', 'Billing release') })));
    var release = free
      ? h('div', { class: 'invoice is-open' + (state.unlocked[p.id] === 'new' ? ' is-new' : ''), id: 'release-block' },
        h('div', { class: 'invoice-head' },
          h('div', null, h('h3', { text: sent ? t('An die Buchhaltung übergeben', 'Handed to accounting') : t('Bereit zur Faktura', 'Ready to bill') }),
            h('small', { text: t('Schlussrate ', 'Final payment ') + CM.eur(p.amount) + ' · ' + t('alle Nachweise liegen vor', 'all proofs are in') })),
          h('button', { class: 'button button-primary button-small', type: 'button', text: t('Freigabe ansehen', 'View release'), onclick: function () { state.rid = p.id; go('release'); } })))
      : h('div', { class: 'invoice is-locked', id: 'release-block' },
        h('span', { class: 'lock', 'aria-hidden': 'true' }),
        h('div', null, h('h3', { text: t('Fakturafreigabe', 'Billing release') }),
          h('small', { text: m === 1 ? t('Gesperrt: 1 Nachweis fehlt', 'Locked: 1 proof missing') : t('Gesperrt: ' + m + ' Nachweise fehlen', 'Locked: ' + m + ' proofs missing') })));
    if (state.unlocked[p.id] === 'new') state.unlocked[p.id] = 'seen';

    root.appendChild(h('div', { class: 'work-head' },
      h('div', null, h('h2', { class: 'work-title', text: t(p.name) }), h('p', { text: p.customer + ' · ' + t('geliefert vor ' + p.days + ' Tagen', 'delivered ' + p.days + ' days ago') })),
      h('div', { class: 'work-amount' + (free ? ' is-free' : '') },
        h('span', { text: free ? t('Bereit zur Faktura', 'Ready to bill') : t('Schlussrate blockiert', 'Final payment blocked') }),
        h('strong', { class: 'num', text: CM.eur(p.amount) }))));
    root.appendChild(pipe);
    root.appendChild(h('div', { class: 'work-grid' },
      h('div', { class: 'paper' },
        h('div', { class: 'paper-head', text: t(p.source) + ' · ' + t(p.ref) }),
        h('div', { class: 'paper-lines' }, h('i'), h('i'), h('i', { class: 'short' })),
        clause,
        h('div', { class: 'paper-lines' }, h('i'), h('i', { class: 'short' })),
        p.note && !free ? h('p', { class: 'notice', text: t(p.note) }) : null),
      h('div', { class: 'proofs-card' },
        h('div', { class: 'proofs-head' },
          h('h3', { text: t('Was der Vertrag verlangt', 'What the contract requires') }),
          h('div', { class: 'meter' }, (function () { var bar = h('i'); bar.style.width = Math.round(got / total * 100) + '%'; return bar; })())),
        rows)));
    root.appendChild(release);
    root.appendChild(h('div', { class: 'work-actions' },
      free ? null : h('button', { class: 'button button-primary button-small', type: 'button', disabled: state.playing, onclick: playAll },
        h('span', { class: 'play', 'aria-hidden': 'true' }), t('Für mich abspielen', 'Play it for me')),
      h('button', { class: 'button button-ghost button-small', type: 'button', text: t('Übersicht auf einer Seite', 'One-page summary'), onclick: function () { openSheet(p); } })));
  }
  function renderWork(root) {
    root.appendChild(vhead('work', t('Jede Lücke hat einen Namen.', 'Every gap has a name.'), t('Vertrag links, Nachweise rechts. Ein Klick schließt die Lücke.', 'Contract on the left, proofs on the right. One click closes the gap.')));
    var side = h('aside', { class: 'side', 'aria-label': t('Projekte', 'Projects') });
    renderSide(side);
    var work = h('section', { class: 'work' + (state.enter ? ' is-enter' : '') });
    renderProject(work);
    root.appendChild(h('div', { class: 'app-grid' }, side, work));
    root.appendChild(nextRow('release'));
  }

  /* ---------- one-page summary ---------- */
  function sheet(p) {
    var m = missing(p);
    var rows = h('tbody');
    p.proofs.forEach(function (proof, i) {
      var ok = isIn(p, i);
      rows.appendChild(h('tr', null,
        h('td', { text: t(proof.label) }),
        h('td', { class: ok ? 'st-ok' : 'st-miss', text: ok ? t('liegt vor', 'in') : t('fehlt', 'missing') }),
        h('td', { text: ok && !proof.ok ? t('nachgetragen', 'added') : t(proof.detail) }),
        h('td', { text: t(proof.owner) })));
    });
    var clauseText = p.clause[CM.lang].map(function (part) { return typeof part === 'string' ? part : part[0]; }).join('');
    return h('div', { class: 'sheet' },
      h('h4', { text: t('Nachweisübersicht: ', 'Proof summary: ') + t(p.name) }),
      h('div', { class: 'sheet-meta' },
        h('div', null, h('span', { text: t('Kunde', 'Customer') }), h('b', { text: p.customer })),
        h('div', null, h('span', { text: t('Offene Schlussrate', 'Open final payment') }), h('b', { text: CM.eur(p.amount) + ' ' + t('netto', 'net') })),
        h('div', null, h('span', { text: t('Stand', 'As of') }), h('b', { text: dateInDays(0) + ' · ' + (m === 0 ? t('vollständig', 'complete') : m + ' ' + t('offen', 'open')) }))),
      h('p', null, h('b', { text: t(p.ref) + ': ' }), '„' + clauseText + '“'),
      h('table', null,
        h('thead', null, h('tr', null, h('th', { text: t('Nachweis', 'Proof') }), h('th', { text: 'Status' }), h('th', { text: 'Details' }), h('th', { text: t('Zuständig', 'Owner') }))),
        rows),
      h('p', { class: 'sheet-foot', text: t('Beispieldaten. Zeigt, welche Nachweise der Vertrag nennt und ob sie vorliegen. Keine rechtliche Bewertung.', 'Sample data. Shows which proofs the contract names and whether they are in. Not a legal assessment.') }));
  }
  function printNode(node) {
    var target = $('print-root');
    CM.clear(target);
    target.appendChild(node);
    document.body.classList.add('printing-sheet');
    try { window.print(); } catch (e) { /* printing can be unavailable */ }
    window.setTimeout(function () { document.body.classList.remove('printing-sheet'); }, 300);
  }
  function openSheet(p) {
    openModal(t('Übersicht auf einer Seite', 'One-page summary'), sheet(p),
      [h('button', { class: 'button button-primary button-small', type: 'button', text: t('Drucken oder als PDF speichern', 'Print or save as PDF'), onclick: function () { printNode(sheet(p)); } }),
        h('button', { class: 'button button-ghost button-small', type: 'button', text: t('Schließen', 'Close'), onclick: closeModal })]);
  }

  /* ---------- 4 billing release: what to bill. The invoice itself stays in the customer's own system. ---------- */
  function releaseDoc(p) {
    var sent = state.sent[p.id];
    var net = p.amount * 10;
    function row(label, value) { return [h('dt', { text: label }), h('dd', null, value)]; }
    return h('div', { class: 'paper release' + (sent === 'done' ? ' is-sent' : '') },
      h('div', { class: 'release-top' },
        h('div', { class: 'paper-head', text: t('Fakturafreigabe', 'Billing release') + ' · ' + dateInDays(0) }),
        h('span', { class: 'pill ' + (sent === 'done' ? 'pill-ok' : 'pill-neutral'), text: sent === 'done' ? t('Übergeben', 'Handed over') : t('Offen', 'Open') })),
      h('h2', { text: t(p.name) }),
      h('p', { class: 'release-sub', text: p.customer }),
      h('dl', { class: 'rel' },
        row(t('Zu berechnen', 'To bill'), [h('b', { text: t('Schlussrate 10 % · ', 'Final payment 10% · ') + CM.eur(p.amount) }), ' ' + t('netto', 'net')]),
        row(t('Grundlage', 'Basis'), t(p.ref) + ' · ' + t(p.source)),
        row(t('Schon berechnet', 'Already invoiced'), t('Anzahlung 30 % · ', 'Down payment 30% · ') + CM.eur(net * 0.3) + ' · ' + t('Rate 60 % · ', 'Instalment 60% · ') + CM.eur(net * 0.6)),
        row(t('Nachweise', 'Proofs'), p.proofs.length + ' / ' + p.proofs.length + ' · ' + t('Abnahmeprotokoll als Anhang', 'acceptance protocol attached')),
        row(t('Rechnung braucht', 'Invoice must carry'), t('Bestellnummer ', 'PO number ') + PO[p.id] + ' · ' + t('Zahlungsziel 30 Tage', 'payment term 30 days'))),
      h('div', { class: 'rel-actions' },
        sent === 'done'
          ? h('span', { class: 'rel-done' }, h('span', { class: 'state state-ok' }), t('Bei der Buchhaltung', 'With accounting'))
          : h('button', { class: 'button button-primary button-small', type: 'button', disabled: sent === 'busy', text: sent === 'busy' ? t('Wird übergeben …', 'Handing over …') : t('An Buchhaltung übergeben', 'Hand to accounting'), onclick: function () { sendRelease(p); } }),
        h('button', { class: 'button button-ghost button-small', type: 'button', text: 'PDF', onclick: function () { printNode(releaseDoc(p)); } }),
        h('button', { class: 'button button-ghost button-small', type: 'button', text: t('CSV für ', 'CSV for ') + erpShort(), onclick: function () { toast(t('Simulation: CSV für ' + erpShort() + ' erstellt', 'Simulation: CSV for ' + erpShort() + ' created')); } })),
      h('p', { class: 'release-note', text: t('Die Rechnung stellt Ihre Buchhaltung wie bisher in ' + erp() + '. ClearMilestone erstellt keine Rechnung und ändert dort nichts.', 'Your accounting team issues the invoice as before in ' + erp() + '. ClearMilestone creates no invoice and changes nothing there.') }));
  }
  function renderRelease(root) {
    root.appendChild(vhead('release', t('Die Buchhaltung weiß, was zu berechnen ist.', 'Accounting knows what to bill.'), t('Ihre Fakturierung bleibt, wie sie ist.', 'Your billing stays exactly as it is.')));
    var ready = PROJECTS.filter(function (p) { return missing(p) === 0; });
    if (!ready.length) {
      root.appendChild(h('div', { class: 'card empty-card' },
        h('span', { class: 'lock', 'aria-hidden': 'true' }),
        h('h2', { text: t('Noch keine Freigabe', 'No release yet') }),
        h('p', { text: t('Schließen Sie zuerst die Lücken eines Projekts.', 'Close the gaps of one project first.') }),
        h('div', { class: 'work-actions' },
          h('button', { class: 'button button-primary button-small', type: 'button', onclick: function () { go('work'); playAll(); } }, h('span', { class: 'play', 'aria-hidden': 'true' }), t('Für mich abspielen', 'Play it for me')),
          h('button', { class: 'button button-ghost button-small', type: 'button', text: t('Zu den Projekten', 'Go to the projects'), onclick: function () { go('work'); } }))));
      root.appendChild(nextRow('outcome'));
      return;
    }
    if (!ready.some(function (p) { return p.id === state.rid; })) state.rid = ready[0].id;
    var tabs = h('div', { class: 'optrow' });
    ready.forEach(function (p) {
      tabs.appendChild(h('button', { class: 'chip', type: 'button', 'aria-pressed': String(p.id === state.rid), text: t(p.name) + ' · ' + CM.eur(p.amount), onclick: function () { state.rid = p.id; render(); } }));
    });
    root.appendChild(tabs);
    root.appendChild(releaseDoc(byId(state.rid)));
    root.appendChild(nextRow('outcome'));
  }

  /* ---------- 5 outcome: start against now, driven by what happened in this simulation ---------- */
  function setupQuery() {
    var parts = [];
    if (state.setup.erp) parts.push('ERP ' + state.setup.erp);
    if (state.setup.source) parts.push(t('Nachweise in ', 'Proofs in ') + sourceLabel());
    if (state.firma) parts.push(state.firma);
    return parts.join(', ');
  }
  function renderOutcome(root) {
    var x = totals();
    root.appendChild(vhead('outcome', t('Vom ersten Tag an messbar.', 'Measurable from day one.'), t('Start gegen jetzt, aus dem, was Sie eben getan haben.', 'Start against now, from what you just did.')));
    function cmp(label, start, now, good) {
      return h('div', { class: 'cmp' + (good ? ' is-good' : '') }, h('span', { text: label }),
        h('div', { class: 'cmp-row' }, h('small', { text: start }), h('i', { 'aria-hidden': 'true', text: '→' }), h('strong', { class: 'num', text: now })));
    }
    root.appendChild(h('div', { class: 'cmps' },
      cmp(t('Blockierte Schlussraten', 'Blocked final payments'), CM.eur(START.total), CM.eur(x.total - x.ready), x.ready > 0),
      cmp(t('An Buchhaltung übergeben', 'Handed to accounting'), CM.eur(0), CM.eur(x.sent), x.sent > 0),
      cmp(t('Fehlende Nachweise', 'Missing proofs'), String(START.miss), String(x.miss), x.miss < START.miss),
      cmp(t('Lücken mit Namen und Zuständigem', 'Gaps with a name and an owner'), t('0 von 9', '0 of 9'), t('9 von 9', '9 of 9'), true)));
    if (x.ready === 0) {
      root.appendChild(h('div', { class: 'card empty-card' },
        h('h2', { text: t('Noch nichts bewegt', 'Nothing has moved yet') }),
        h('div', { class: 'work-actions' },
          h('button', { class: 'button button-primary button-small', type: 'button', onclick: function () { go('work'); playAll(); } }, h('span', { class: 'play', 'aria-hidden': 'true' }), t('Für mich abspielen', 'Play it for me')))));
    }
    var feed = h('div', { class: 'log' });
    state.log.slice(0, 8).forEach(function (entry) { feed.appendChild(h('div', { class: 'log-row' }, h('time', { text: entry.time }), h('span', { text: t(entry.text) }))); });
    root.appendChild(h('div', { class: 'duo' },
      h('div', { class: 'card' }, h('h2', { text: t('Was passiert ist', 'What happened') }), state.log.length ? feed : h('p', { class: 'hint', text: t('Noch keine Aktion.', 'No action yet.') })),
      h('div', { class: 'card' }, h('h2', { text: t('Das messen wir im Pilot', 'What we measure in a pilot') }),
        h('ul', { class: 'ticks' },
          h('li', { text: t('Jede Lücke benannt, nach 5 Arbeitstagen', 'Every gap named within 5 working days') }),
          h('li', { text: t('Freigegebene Schlussraten in Euro', 'Final payments released, in euros') }),
          h('li', { text: t('Tage von Lieferung bis Fakturafreigabe', 'Days from delivery to billing release') })))));
    var query = setupQuery();
    root.appendChild(h('div', { class: 'cta-setup' },
      h('div', null,
        h('h2', { text: t('Genau das, für Ihr Setup?', 'Exactly this, for your setup?') }),
        h('div', { class: 'cta-chips' },
          h('button', { class: 'chip', type: 'button', text: state.setup.erp ? 'ERP: ' + state.setup.erp : t('ERP wählen', 'Choose your ERP'), onclick: function () { go('setup'); } }),
          h('button', { class: 'chip', type: 'button', text: state.setup.source ? t('Nachweise: ', 'Proofs: ') + sourceLabel() : t('Ablage wählen', 'Choose where proofs live'), onclick: function () { go('setup'); } }))),
      h('a', { class: 'button button-mint', href: HOME + (query ? '?setup=' + encodeURIComponent(query) : '') + '#kontakt', text: t('Für mein Setup anfragen', 'Request it for my setup') })));
    root.appendChild(h('p', { class: 'hint', text: t('Simulation mit Beispieldaten. Kein Kundenergebnis.', 'Simulation with sample data. Not a customer result.') }));
  }

  /* ---------- your own terms ---------- */
  function renderClause(root) {
    var samples = CM.clause.samples;
    var input = h('textarea', { id: 'clause-input', maxlength: '4000', spellcheck: 'false', 'aria-label': t('Zahlungsbedingungen', 'Payment terms') });
    input.value = state.clauseText !== null ? state.clauseText : (CM.lang === 'en' ? samples.en : samples.de);
    var output = h('div', { class: 'live-out', 'aria-live': 'polite' });
    function run() { state.clauseText = input.value; CM.clause.render(output, CM.clause.parse(input.value)); }
    var timer = null;
    input.addEventListener('input', function () { window.clearTimeout(timer); timer = window.setTimeout(run, 140); });
    function sample(key, label) { return h('button', { class: 'chip', type: 'button', text: label, onclick: function () { input.value = samples[key]; run(); } }); }
    root.appendChild(h('div', { class: 'vhead' },
      h('p', { class: 'eyebrow', text: 'Live' }),
      h('h1', { text: state.firma ? t('Zahlungsbedingungen von ' + state.firma, 'Payment terms of ' + state.firma) : t('Ihre Zahlungsbedingungen', 'Your payment terms') }),
      h('p', { text: t('Einfügen. Die Nachweisliste entsteht beim Tippen.', 'Paste them in. The proof list builds as you type.') })));
    root.appendChild(h('div', { class: 'live' },
      h('div', { class: 'live-in' }, input,
        h('div', { class: 'live-samples' }, h('span', { text: t('Beispiele:', 'Examples:') }), sample('de', '30 / 60 / 10'), sample('thirds', t('Drittel', 'Thirds')), sample('en', 'English')),
        h('p', { class: 'privacy-line', text: t('Läuft nur in Ihrem Browser. Nichts wird übertragen.', 'Runs only in your browser. Nothing is sent.') })),
      output));
    root.appendChild(h('div', { class: 'next-row' }, h('button', { class: 'button button-primary', type: 'button', onclick: function () { go('today'); } }, t('Zur Simulation', 'Open the simulation'), h('span', { class: 'arrow', 'aria-hidden': 'true', text: '→' }))));
    run();
  }

  /* ---------- personal link: #firma=Name&k=base64url(clause) ----------
     The data sits in the URL fragment, which browsers never send to the server. */
  function decodeClause(value) {
    try {
      var bin = window.atob(value.replace(/-/g, '+').replace(/_/g, '/'));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes).slice(0, 4000);
    } catch (e) { return ''; }
  }
  function personalise() {
    var params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    var firma = (params.get('firma') || '').replace(/[<>]/g, '').trim().slice(0, 80);
    if (!firma) return;
    state.firma = firma;
    var clause = params.get('k') ? decodeClause(params.get('k')) : '';
    if (clause) { state.clauseText = clause; state.view = 'clause'; }
    var robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex';
    document.head.appendChild(robots);
  }
  function renderPersonal() {
    if (!state.firma) return;
    $('personal').hidden = false;
    var target = $('personal-text');
    CM.clear(target);
    target.appendChild(h('span', null,
      h('b', { text: t('Vorbereitet für ', 'Prepared for ') + state.firma + '. ' }),
      t('Zahlungsbedingungen aus öffentlichen Lieferbedingungen. Projektdaten erfunden. Kein Kunde von ClearMilestone.', 'Payment terms from published terms of delivery. Project data invented. Not a ClearMilestone customer.')));
    document.title = t('Simulation für ', 'Simulation for ') + state.firma + ' | ClearMilestone';
  }

  /* ---------- render ---------- */
  var RENDER = { today: renderToday, setup: renderSetup, work: renderWork, release: renderRelease, outcome: renderOutcome, clause: renderClause };
  function render() {
    syncCash();
    renderNav();
    var root = $('jmain');
    CM.clear(root);
    root.className = 'jmain view-' + state.view + (state.enter ? ' is-enter' : '');
    RENDER[state.view](root);
    state.enter = false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    personalise();
    buildCash();
    renderPersonal();
    render();
    document.addEventListener('cm:lang', function () {
      var samples = CM.clause.samples;
      if (state.clauseText === samples.de || state.clauseText === samples.en) state.clauseText = null;
      closeModal(); buildCash(); renderPersonal(); state.enter = false; render();
    });
  });
})();
