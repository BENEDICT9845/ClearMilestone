/* ClearMilestone Schlussraten-Check: public demo app.
   Everything runs in the browser. No network calls. All project data below is invented.
   Nothing is really sent: requests and tasks are simulated with a short delay. */
(function () {
  'use strict';
  var CM = window.CM, h = CM.h, t = CM.t;
  function $(id) { return document.getElementById(id); }
  function L(de, en) { return { de: de, en: en }; }
  function P(label, ok, detail, owner, side, ask) { return { label: label, ok: ok, detail: detail, owner: owner, side: side, ask: ask }; }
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
        P(L('Abnahmeprotokoll unterschrieben', 'Acceptance protocol signed'), false, L('Unterschrift des Kunden fehlt', 'Customer signature missing'), L('T. Weber, Projektleitung', 'T. Weber, project management'), 'customer', L('die Unterschrift auf dem Abnahmeprotokoll der Endabnahme', 'the signature on the final acceptance protocol')),
        P(L('Dokumentation auf Deutsch', 'Documentation in German'), false, L('2 von 9 Handbüchern nur auf Englisch', '2 of 9 manuals exist only in English'), L('J. Ritter, Technische Dokumentation', 'J. Ritter, technical documentation'), 'internal')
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
        P(L('Restpunkte erledigt', 'Punch list closed'), false, L('3 von 14 Restpunkten offen', '3 of 14 punch list items open'), L('M. Brandt, Service', 'M. Brandt, service'), 'internal')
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
        P(L('Leistungsnachweis 120 pro Minute', 'Performance proof, 120 per minute'), false, L('Testlauf erreichte 112 pro Minute', 'Test run reached 112 per minute'), L('S. Aydin, Inbetriebnahme', 'S. Aydin, commissioning'), 'internal'),
        P(L('CE-Konformitätserklärung', 'CE declaration of conformity'), false, L('Entwurf, nicht unterzeichnet', 'Draft, not signed'), L('K. Hofmann, Konstruktion', 'K. Hofmann, engineering'), 'internal'),
        P(L('Dokumentation übergeben', 'Documentation handed over'), false, L('Wartungsplan fehlt', 'Maintenance plan missing'), L('J. Ritter, Technische Dokumentation', 'J. Ritter, technical documentation'), 'internal')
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
        P(L('Abnahmeprotokoll unterschrieben', 'Acceptance protocol signed'), false, L('Kunde hat den Termin zweimal verschoben', 'Customer postponed the date twice'), L('T. Weber, Projektleitung', 'T. Weber, project management'), 'customer', L('einen verbindlichen Termin für die Endabnahme', 'a binding date for the final acceptance')),
        P(L('Schulungsnachweis', 'Training record'), false, L('Teilnehmerliste nicht unterschrieben', 'Attendance list not signed'), L('M. Brandt, Service', 'M. Brandt, service'), 'customer', L('die Unterschriften auf der Teilnehmerliste der Schulung', 'the signatures on the training attendance list'))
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
        P(L('Dokumentation übergeben', 'Documentation handed over'), false, L('Schaltpläne nicht im Format des Kunden', 'Wiring diagrams not in the customer’s format'), L('K. Hofmann, Konstruktion', 'K. Hofmann, engineering'), 'internal')
      ]
    }
  ];

  /* ---------- state ---------- */
  var state = { view: 'project', pid: 'bml4', st: {}, playing: false, enter: true, unlocked: {}, firma: '', clauseText: null };
  var timers = [];
  function later(fn, ms) { timers.push(window.setTimeout(fn, CM.reducedMotion ? Math.min(ms, 60) : ms)); }
  function project() { return PROJECTS.filter(function (p) { return p.id === state.pid; })[0]; }
  function status(p, i) { return p.proofs[i].ok ? 'ok' : (state.st[p.id + ':' + i] || 'miss'); }
  function isIn(p, i) { var s = status(p, i); return s === 'ok' || s === 'done'; }
  function have(p) { return p.proofs.filter(function (_, i) { return isIn(p, i); }).length; }
  function missing(p) { return p.proofs.length - have(p); }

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

  /* ---------- actions on a missing proof ---------- */
  function complete(p, i, quiet) {
    var key = p.id + ':' + i;
    state.st[key] = 'busy';
    render();
    later(function () {
      state.st[key] = 'done';
      if (missing(p) === 0) state.unlocked[p.id] = 'new';
      render();
      if (!quiet) toast(t('Liegt jetzt vor: ', 'Now in: ') + t(p.proofs[i].label));
    }, 1300);
  }
  function requestFromCustomer(p, i) {
    var proof = p.proofs[i];
    var text = t(
      'Guten Tag,\n\nfür die Schlussrechnung nach ' + t(p.ref) + ' unseres Vertrags fehlt uns noch ' + proof.ask.de + '.\n\nKönnen Sie uns das bis zum ' + dateInDays(5) + ' zusenden?\n\nMit freundlichen Grüßen',
      'Hello,\n\nfor the final invoice under ' + t(p.ref) + ' of our contract we still need ' + proof.ask.en + '.\n\nCould you send it by ' + dateInDays(5) + '?\n\nKind regards');
    var area = h('textarea', { class: 'mail', 'aria-label': t('E-Mail-Text', 'Email text') });
    area.value = text;
    openModal(t('Beim Kunden anfordern', 'Request from the customer'),
      [h('dl', { class: 'mail-meta' },
        h('dt', { text: t('An', 'To') }), h('dd', { text: p.customer }),
        h('dt', { text: t('Betreff', 'Subject') }), h('dd', { text: t(p.name) + ': ' + t(proof.label) })),
      area,
      h('p', { class: 'hint', text: t('Demo: Es wird nichts verschickt.', 'Demo: nothing is actually sent.') })],
      [h('button', { class: 'button button-primary button-small', type: 'button', text: t('Senden', 'Send'), onclick: function () { closeModal(); toast(t('Anfrage gesendet', 'Request sent')); complete(p, i); } }),
        h('button', { class: 'button button-ghost button-small', type: 'button', text: t('Abbrechen', 'Cancel'), onclick: closeModal })]);
  }
  function assignTask(p, i) {
    toast(t('Aufgabe zugewiesen: ', 'Task assigned: ') + t(p.proofs[i].owner).split(',')[0]);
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
      var invoice = $('invoice');
      if (invoice && invoice.scrollIntoView) invoice.scrollIntoView({ behavior: CM.reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }, 500 + open.length * 1700);
  }
  function reset() {
    timers.forEach(window.clearTimeout); timers = [];
    state.st = {}; state.unlocked = {}; state.playing = false; state.enter = true;
    render();
  }

  /* ---------- cash strip ---------- */
  var cashEl = null;
  function buildCash() {
    var root = $('cash');
    CM.clear(root);
    cashEl = {
      blocked: h('strong', { class: 'num' }), ready: h('strong', { class: 'num' }), miss: h('strong', { class: 'num' }),
      barReady: h('i', { class: 'cashbar-ready' })
    };
    root.appendChild(h('div', { class: 'cash-main' },
      h('span', { text: t('Geliefert, aber blockiert', 'Delivered, but blocked') }), cashEl.blocked));
    root.appendChild(h('div', { class: 'cash-mid' },
      h('div', { class: 'cashbar', 'aria-hidden': 'true' }, cashEl.barReady),
      h('div', { class: 'cash-legend' },
        h('span', null, h('i', { class: 'key key-ready' }), t('Bereit zur Rechnung', 'Ready to invoice') + ' ', cashEl.ready),
        h('span', null, h('i', { class: 'key key-miss' }), t('Fehlende Nachweise', 'Missing proofs') + ' ', cashEl.miss))));
    root.appendChild(h('button', { class: 'linkbtn', type: 'button', text: t('Zurücksetzen', 'Reset'), onclick: reset }));
  }
  function syncCash() {
    var total = 0, ready = 0, miss = 0;
    PROJECTS.forEach(function (p) { total += p.amount; if (missing(p) === 0) ready += p.amount; miss += missing(p); });
    CM.tween(cashEl.blocked, total - ready, CM.eur, 700);
    CM.tween(cashEl.ready, ready, CM.eur, 700);
    CM.tween(cashEl.miss, miss, function (v) { return String(Math.round(v)); }, 400);
    cashEl.barReady.style.width = (ready / total * 100) + '%';
  }

  /* ---------- sidebar ---------- */
  function renderSide() {
    var root = $('side');
    CM.clear(root);
    root.appendChild(h('p', { class: 'side-title', text: t('Offene Schlussraten', 'Open final payments') }));
    PROJECTS.forEach(function (p) {
      var total = p.proofs.length, got = have(p), done = got === total;
      var ring = h('span', { class: 'ring' + (done ? ' is-done' : ''), 'aria-hidden': 'true' }, h('b', { text: got + '/' + total }));
      ring.style.setProperty('--p', String(Math.round(got / total * 100)));
      root.appendChild(h('button', {
        class: 'proj', type: 'button', 'aria-pressed': String(state.view === 'project' && p.id === state.pid),
        onclick: function () { if (state.pid !== p.id || state.view !== 'project') state.enter = true; state.pid = p.id; state.view = 'project'; render(); }
      }, ring,
        h('span', { class: 'proj-text' }, h('strong', { text: t(p.name) }), h('small', { text: p.customer })),
        h('span', { class: 'proj-num' }, h('strong', { class: 'num', text: CM.eur(p.amount) }), h('small', { text: t(p.days + ' Tage', p.days + ' days') }))));
    });
    root.appendChild(h('button', {
      class: 'proj proj-clause', type: 'button', 'aria-pressed': String(state.view === 'clause'),
      onclick: function () { state.view = 'clause'; state.enter = true; render(); }
    }, h('span', { class: 'ring ring-star', 'aria-hidden': 'true' }, h('b', { text: '§' })),
      h('span', { class: 'proj-text' }, h('strong', { text: t('Eigene Klausel testen', 'Test your own terms') }), h('small', { text: t('Deutsch oder Englisch', 'German or English') }))));
  }

  /* ---------- project view ---------- */
  function icon(kind) {
    return h('span', { class: 'state state-' + kind, 'aria-hidden': 'true' });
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
        icon(s),
        h('div', { class: 'proof-text' }, h('strong', { text: t(proof.label) }), h('small', { text: detail + ' · ' + t(proof.owner) })),
        action);
      row.addEventListener('mouseenter', function () { if (marks[i]) marks[i].classList.add('is-hot'); });
      row.addEventListener('mouseleave', function () { if (marks[i]) marks[i].classList.remove('is-hot'); });
      rows.appendChild(row);
    });

    var pipe = h('ol', { class: 'pipe' },
      h('li', { class: 'is-done' }, h('i'), h('span', { text: t('Vertrag gelesen', 'Contract read') })),
      h('li', { class: free ? 'is-done' : 'is-active' }, h('i'), h('span', { text: t('Nachweise ', 'Proofs ') + got + '/' + total })),
      h('li', { class: free ? 'is-done' : '' }, h('i'), h('span', { text: t('Schlussrechnung', 'Final invoice') })));

    var net = p.amount * 10, vat = net * 0.19, gross = net + vat;
    var invoice = free
      ? h('div', { class: 'invoice is-open' + (state.unlocked[p.id] === 'new' ? ' is-new' : ''), id: 'invoice' },
        h('div', { class: 'invoice-head' },
          h('div', null, h('h3', { text: t('Schlussrechnung', 'Final invoice') }), h('small', { text: t('Vorschau · keine echte Rechnung', 'Preview · not a real invoice') })),
          h('span', { class: 'pill pill-ok', text: t('Bereit', 'Ready') })),
        h('div', { class: 'invoice-grid' },
          h('table', { class: 'inv-table' }, h('tbody', null,
            h('tr', null, h('td', { text: t('Auftragswert netto', 'Contract value, net') }), h('td', { text: CM.eur(net) })),
            h('tr', null, h('td', { text: t('Umsatzsteuer 19 %', 'VAT 19%') }), h('td', { text: CM.eur(vat) })),
            h('tr', null, h('td', { text: t('Anzahlung 30 %, erhalten', 'Down payment 30%, received') }), h('td', { text: '− ' + CM.eur(gross * 0.3) })),
            h('tr', null, h('td', { text: t('Rate 60 %, erhalten', 'Instalment 60%, received') }), h('td', { text: '− ' + CM.eur(gross * 0.6) })),
            h('tr', { class: 'total' }, h('td', { text: t('Zahlbetrag', 'Amount due') }), h('td', { text: CM.eur(gross * 0.1) })))),
          h('ul', { class: 'inv-facts' },
            h('li', null, h('span', { text: 'Format' }), 'XRechnung / ZUGFeRD'),
            h('li', null, h('span', { text: t('Anzahlungen', 'Advances') }), t('einzeln abgesetzt', 'deducted line by line')),
            h('li', null, h('span', { text: t('Anhang', 'Attachment') }), t('Abnahmeprotokoll, eingebettet', 'Acceptance protocol, embedded')),
            h('li', null, h('span', { text: t('Pflicht', 'Mandatory') }), t('ab 1.1.2027, über 800.000 € Umsatz', 'from 1 Jan 2027, above €800,000 turnover')))))
      : h('div', { class: 'invoice is-locked', id: 'invoice' },
        h('span', { class: 'lock', 'aria-hidden': 'true' }),
        h('div', null, h('h3', { text: t('Schlussrechnung', 'Final invoice') }),
          h('small', { text: m === 1 ? t('Gesperrt: 1 Nachweis fehlt', 'Locked: 1 proof missing') : t('Gesperrt: ' + m + ' Nachweise fehlen', 'Locked: ' + m + ' proofs missing') })));
    if (state.unlocked[p.id] === 'new') state.unlocked[p.id] = 'seen';

    root.appendChild(h('div', { class: 'work-head' },
      h('div', null, h('h1', { text: t(p.name) }), h('p', { text: p.customer + ' · ' + t('geliefert vor ' + p.days + ' Tagen', 'delivered ' + p.days + ' days ago') })),
      h('div', { class: 'work-amount' + (free ? ' is-free' : '') },
        h('span', { text: free ? t('Schlussrate frei', 'Final payment released') : t('Schlussrate blockiert', 'Final payment blocked') }),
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
          h('h2', { text: t('Was der Vertrag verlangt', 'What the contract requires') }),
          h('div', { class: 'meter' }, (function () { var bar = h('i'); bar.style.width = Math.round(got / total * 100) + '%'; return bar; })())),
        rows)));
    root.appendChild(invoice);
    root.appendChild(h('div', { class: 'work-actions' },
      free ? null : h('button', { class: 'button button-primary button-small', type: 'button', disabled: state.playing, onclick: playAll },
        h('span', { class: 'play', 'aria-hidden': 'true' }), t('Ablauf abspielen', 'Play it through')),
      h('button', { class: 'button button-ghost button-small', type: 'button', text: t('Übersicht auf einer Seite', 'One-page summary'), onclick: function () { openSheet(p); } })));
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
  function openSheet(p) {
    var print = function () {
      var target = $('print-root');
      CM.clear(target);
      target.appendChild(sheet(p));
      document.body.classList.add('printing-sheet');
      try { window.print(); } catch (e) { /* printing can be unavailable */ }
      window.setTimeout(function () { document.body.classList.remove('printing-sheet'); }, 300);
    };
    openModal(t('Übersicht auf einer Seite', 'One-page summary'), sheet(p),
      [h('button', { class: 'button button-primary button-small', type: 'button', text: t('Drucken oder als PDF speichern', 'Print or save as PDF'), onclick: print }),
        h('button', { class: 'button button-ghost button-small', type: 'button', text: t('Schließen', 'Close'), onclick: closeModal })]);
  }

  /* ---------- clause view ---------- */
  function renderClause(root) {
    var samples = CM.clause.samples;
    var input = h('textarea', { id: 'clause-input', maxlength: '4000', spellcheck: 'false', 'aria-label': t('Zahlungsbedingungen', 'Payment terms') });
    input.value = state.clauseText !== null ? state.clauseText : (CM.lang === 'en' ? samples.en : samples.de);
    var output = h('div', { class: 'live-out', 'aria-live': 'polite' });
    function run() { state.clauseText = input.value; CM.clause.render(output, CM.clause.parse(input.value)); }
    var timer = null;
    input.addEventListener('input', function () { window.clearTimeout(timer); timer = window.setTimeout(run, 140); });
    function sample(key, label) { return h('button', { class: 'chip', type: 'button', text: label, onclick: function () { input.value = samples[key]; run(); } }); }
    root.appendChild(h('div', { class: 'work-head' },
      h('div', null,
        h('h1', { text: state.firma ? t('Zahlungsbedingungen von ' + state.firma, 'Payment terms of ' + state.firma) : t('Ihre Zahlungsbedingungen', 'Your payment terms') }),
        h('p', { text: t('Einfügen. Die Nachweisliste entsteht beim Tippen.', 'Paste them in. The proof list builds as you type.') }))));
    root.appendChild(h('div', { class: 'live' },
      h('div', { class: 'live-in' }, input,
        h('div', { class: 'live-samples' }, h('span', { text: t('Beispiele:', 'Examples:') }), sample('de', '30 / 60 / 10'), sample('thirds', t('Drittel', 'Thirds')), sample('en', 'English')),
        h('p', { class: 'privacy-line', text: t('Läuft nur in Ihrem Browser. Nichts wird übertragen.', 'Runs only in your browser. Nothing is sent.') })),
      output));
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
    document.title = t('Schlussraten-Check für ', 'Final payment check for ') + state.firma + ' | ClearMilestone';
  }

  /* ---------- render ---------- */
  function render() {
    syncCash();
    renderSide();
    var root = $('work');
    CM.clear(root);
    root.className = 'work' + (state.enter ? ' is-enter' : '');
    state.enter = false;
    if (state.view === 'clause') renderClause(root); else renderProject(root);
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
