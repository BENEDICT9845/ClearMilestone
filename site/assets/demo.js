/* ClearMilestone Schlussraten-Check: public demo.
   Everything runs in the browser. No network calls, no storage. All project data below is fictional. */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  var nf = new Intl.NumberFormat('de-DE');
  function eur(n) { return nf.format(Math.round(n)) + ' €'; }
  function $(id) { return document.getElementById(id); }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') el.className = value;
        else if (key === 'text') el.textContent = value;
        else if (key.slice(0, 2) === 'on') el.addEventListener(key.slice(2), value);
        else el.setAttribute(key, value === true ? '' : value);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid === null || kid === undefined || kid === false) continue;
      if (Array.isArray(kid)) kid.forEach(function (k) { if (k) el.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
      else el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
    }
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function dateInDays(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  /* ---------- fictional sample data ---------- */
  // clause: array of plain strings and [text, proofIndex] pairs that link a phrase to a proof.
  var PROJECTS = [
    {
      id: 'bml4', name: 'Montagelinie BML-4', customer: 'Nordwerk Zelltechnik GmbH', amount: 195000, days: 74,
      ref: '§ 5.3', source: 'Liefervertrag, Seite 7',
      clause: ['„10 % nach ', ['Endabnahme beim Auftraggeber', 0], ', ', ['unterzeichnetem Abnahmeprotokoll', 3], ' und ', ['Übergabe der vollständigen Dokumentation in deutscher Sprache', 4], '. ', ['Die Bediener sind vorher zu schulen', 1], '.“'],
      proofs: [
        { label: 'Endabnahme durchgeführt', ok: true, detail: 'Abnahmebericht liegt vor', owner: 'Projektleitung' },
        { label: 'Schulung der Bediener', ok: true, detail: 'Teilnehmerliste unterschrieben', owner: 'Service' },
        { label: 'Inbetriebnahmebericht', ok: true, detail: 'liegt vor', owner: 'Service' },
        { label: 'Abnahmeprotokoll unterschrieben', ok: false, detail: 'Unterschrift des Kunden fehlt', owner: 'T. Weber, Projektleitung', side: 'kunde', ask: 'Unterschrift auf dem Abnahmeprotokoll der Endabnahme' },
        { label: 'Dokumentation auf Deutsch', ok: false, detail: '2 von 9 Handbüchern liegen nur auf Englisch vor', owner: 'J. Ritter, Technische Dokumentation', side: 'intern', task: 'die zwei fehlenden Handbücher auf Deutsch' }
      ]
    },
    {
      id: 'px2', name: 'Prüfstand PX-2', customer: 'Tarvik Antriebe GmbH', amount: 148000, days: 51,
      ref: '§ 7.2', source: 'Bestellung mit Anlage 2, Seite 3',
      clause: ['„10 % nach erfolgreicher Endabnahme. Die Abnahme gilt als erfolgt, wenn das ', ['Abnahmeprotokoll unterzeichnet', 1], ' ist, der ', ['Leistungstest nach Anlage 2', 0], ' bestanden ist und ', ['alle Restpunkte erledigt oder schriftlich akzeptiert', 3], ' sind. ', ['Die Dokumentation ist zu übergeben', 2], '.“'],
      proofs: [
        { label: 'Leistungstest bestanden', ok: true, detail: 'Prüfbericht nach Anlage 2', owner: 'Inbetriebnahme' },
        { label: 'Abnahmeprotokoll unterschrieben', ok: true, detail: 'unter Vorbehalt der Restpunkte', owner: 'Projektleitung' },
        { label: 'Dokumentation übergeben', ok: true, detail: 'Übergabe bestätigt', owner: 'Technische Dokumentation' },
        { label: 'Restpunkte erledigt', ok: false, detail: '3 von 14 Restpunkten sind offen', owner: 'M. Brandt, Service', side: 'intern', task: 'die drei offenen Restpunkte' }
      ]
    },
    {
      id: 'vl7', name: 'Verpackungslinie VL-7', customer: 'Feinkost Lindhof GmbH', amount: 122000, days: 33,
      ref: 'Ziffer 4.4', source: 'Liefervertrag, Seite 5',
      clause: ['„Schlusszahlung von 10 % nach Abnahme der Linie mit ', ['nachgewiesener Ausbringung von 120 Packungen pro Minute über 8 Stunden', 2], ', Übergabe der ', ['CE-Konformitätserklärung', 3], ' und der ', ['Dokumentation', 4], '. ', ['Montage', 0], ' und ', ['Inbetriebnahme', 1], ' müssen abgeschlossen sein.“'],
      proofs: [
        { label: 'Montage abgeschlossen', ok: true, detail: 'Montagebericht liegt vor', owner: 'Montage' },
        { label: 'Inbetriebnahme abgeschlossen', ok: true, detail: 'Inbetriebnahmeprotokoll liegt vor', owner: 'Inbetriebnahme' },
        { label: 'Leistungsnachweis 120 Packungen pro Minute', ok: false, detail: 'Testlauf erreichte 112 pro Minute', owner: 'S. Aydin, Inbetriebnahme', side: 'intern', task: 'den Leistungsnachweis mit 120 Packungen pro Minute' },
        { label: 'CE-Konformitätserklärung', ok: false, detail: 'Entwurf, noch nicht unterzeichnet', owner: 'K. Hofmann, Konstruktion', side: 'intern', task: 'die unterzeichnete CE-Konformitätserklärung' },
        { label: 'Dokumentation übergeben', ok: false, detail: 'Wartungsplan fehlt', owner: 'J. Ritter, Technische Dokumentation', side: 'intern', task: 'den fehlenden Wartungsplan' }
      ]
    },
    {
      id: 'rz12', name: 'Roboterzelle RZ-12', customer: 'Metallform Brenz GmbH', amount: 87000, days: 22,
      ref: '§ 6.1', source: 'Auftragsbestätigung, Seite 2',
      clause: ['„10 % nach ', ['Endabnahme beim Kunden', 2], ' und ', ['Schulung des Bedienpersonals', 3], ', spätestens jedoch 60 Tage nach ', ['Lieferung', 0], ', sofern die Verzögerung nicht vom Lieferanten zu vertreten ist. ', ['Die Zelle ist vorher in Betrieb zu nehmen', 1], '.“'],
      note: 'Der Vertrag nennt eine Frist: spätestens 60 Tage nach Lieferung. Die Lieferung liegt 22 Tage zurück. Ob und wann die Frist greift, sollte Ihre Rechtsberatung prüfen.',
      proofs: [
        { label: 'Lieferung quittiert', ok: true, detail: 'Lieferschein unterschrieben', owner: 'Versand' },
        { label: 'Inbetriebnahme abgeschlossen', ok: true, detail: 'Inbetriebnahmeprotokoll liegt vor', owner: 'Service' },
        { label: 'Abnahmeprotokoll unterschrieben', ok: false, detail: 'Kunde hat den Abnahmetermin zweimal verschoben', owner: 'T. Weber, Projektleitung', side: 'kunde', ask: 'ein verbindlicher Termin für die Endabnahme' },
        { label: 'Schulungsnachweis', ok: false, detail: 'Schulung fand statt, Teilnehmerliste ist nicht unterschrieben', owner: 'M. Brandt, Service', side: 'kunde', ask: 'Unterschriften auf der Teilnehmerliste der Bedienerschulung' }
      ]
    },
    {
      id: 'ft3', name: 'Fördertechnik FT-3', customer: 'Logistik Rheinaue GmbH', amount: 60000, days: 12,
      ref: 'Ziffer 3', source: 'Auftragsbestätigung, Seite 1',
      clause: ['„Restzahlung 10 % nach ', ['Inbetriebnahme', 1], ' und ', ['Übergabe der Dokumentation', 2], '. ', ['Die Lieferung erfolgt frei Haus', 0], '.“'],
      proofs: [
        { label: 'Lieferung quittiert', ok: true, detail: 'Lieferschein unterschrieben', owner: 'Versand' },
        { label: 'Inbetriebnahmeprotokoll', ok: true, detail: 'vom Kunden gegengezeichnet', owner: 'Service' },
        { label: 'Dokumentation übergeben', ok: false, detail: 'Schaltpläne liegen nicht im Format des Kunden vor', owner: 'K. Hofmann, Konstruktion', side: 'intern', task: 'die Schaltpläne im Format des Kunden' }
      ]
    }
  ];

  var state = { view: 'list', pid: 'bml4', done: {} };
  function project() { return PROJECTS.filter(function (p) { return p.id === state.pid; })[0]; }
  function isOk(p, i) { return p.proofs[i].ok || !!state.done[p.id + ':' + i]; }
  function missing(p) { return p.proofs.filter(function (_, i) { return !isOk(p, i); }).length; }

  /* ---------- views ---------- */
  var VIEWS = ['list', 'detail', 'next', 'try'];
  function show(view) {
    state.view = view;
    VIEWS.forEach(function (v) {
      $('view-' + v).hidden = v !== view;
      $('tab-' + v).setAttribute('aria-selected', v === view ? 'true' : 'false');
    });
    render();
  }
  function open(pid, view) { state.pid = pid; show(view || 'detail'); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  function statusPill(p) {
    var m = missing(p);
    return m === 0 ? h('span', { class: 'pill pill-ok', text: 'Fakturierbar' })
      : h('span', { class: 'pill pill-miss', text: m === 1 ? '1 Nachweis fehlt' : m + ' Nachweise fehlen' });
  }

  function renderList() {
    var root = $('view-list');
    clear(root);
    var open_ = PROJECTS.filter(function (p) { return missing(p) > 0; });
    var blocked = open_.reduce(function (sum, p) { return sum + p.amount; }, 0);
    var ready = PROJECTS.reduce(function (sum, p) { return sum + (missing(p) === 0 ? p.amount : 0); }, 0);
    var miss = PROJECTS.reduce(function (sum, p) { return sum + missing(p); }, 0);
    var oldest = open_.reduce(function (max, p) { return Math.max(max, p.days); }, 0);
    root.appendChild(h('div', { class: 'tiles' },
      h('div', { class: 'tile tile-main' }, h('span', { text: 'Geliefert, aber noch nicht fällig' }), h('strong', { class: 'num', text: eur(blocked) })),
      h('div', { class: 'tile' }, h('span', { text: 'Jetzt fakturierbar' }), h('strong', { class: 'num', text: eur(ready) })),
      h('div', { class: 'tile' }, h('span', { text: 'Fehlende Nachweise' }), h('strong', { class: 'num', text: String(miss) })),
      h('div', { class: 'tile' }, h('span', { text: 'Ältester offener Fall' }), h('strong', { class: 'num', text: oldest ? oldest + ' Tage' : 'keiner' }))
    ));
    var body = h('tbody');
    PROJECTS.forEach(function (p) {
      var total = p.proofs.length, have = total - missing(p);
      var row = h('tr', { tabindex: '0', role: 'button', 'aria-label': p.name + ' öffnen', onclick: function () { open(p.id); }, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(p.id); } } },
        h('td', null, h('strong', { text: p.name }), h('small', { text: p.customer })),
        h('td', { class: 'right num' }, h('strong', { text: eur(p.amount) }), h('small', { text: 'netto' })),
        h('td', { class: 'num', text: 'seit ' + p.days + ' Tagen' }),
        h('td', { class: 'num', text: have + ' von ' + total }),
        h('td', null, statusPill(p)),
        h('td', { class: 'go', text: 'Ansehen →' })
      );
      body.appendChild(row);
    });
    root.appendChild(h('div', { class: 'table-wrap' }, h('table', { class: 'list' },
      h('thead', null, h('tr', null,
        h('th', { text: 'Projekt' }), h('th', { class: 'right', text: 'Schlussrate' }), h('th', { text: 'Geliefert' }),
        h('th', { text: 'Nachweise' }), h('th', { text: 'Status' }), h('th', null, h('span', { class: 'sr-only', text: 'Aktion' })))),
      body)));
    root.appendChild(h('p', { class: 'hint', text: 'Klicken Sie auf ein Projekt. Sie sehen dann die Vertragsklausel und daneben jeden Nachweis, den sie verlangt.' }));
  }

  function projectChips() {
    var nav = h('div', { class: 'detail-nav', role: 'group', 'aria-label': 'Projekt wählen' });
    PROJECTS.forEach(function (p) {
      nav.appendChild(h('button', { class: 'chip', type: 'button', 'aria-pressed': p.id === state.pid ? 'true' : 'false', text: p.name, onclick: function () { state.pid = p.id; render(); } }));
    });
    return nav;
  }

  function renderDetail() {
    var root = $('view-detail');
    clear(root);
    var p = project();
    var m = missing(p), total = p.proofs.length;
    root.appendChild(projectChips());

    var clause = h('p', { class: 'clause' });
    var marks = {};
    p.clause.forEach(function (part) {
      if (typeof part === 'string') { clause.appendChild(document.createTextNode(part)); return; }
      var mark = h('mark', { class: isOk(p, part[1]) ? 'is-ok' : 'is-miss', text: part[0] });
      marks[part[1]] = mark;
      clause.appendChild(mark);
    });

    var checks = h('div', { class: 'checks' });
    p.proofs.forEach(function (proof, i) {
      var ok = isOk(p, i), simulated = !proof.ok && ok;
      var hot = function (on) { if (marks[i]) marks[i].classList.toggle('is-hot', on); };
      var row = h('div', { class: 'check' + (ok ? '' : ' is-miss'), onmouseenter: function () { hot(true); }, onmouseleave: function () { hot(false); } },
        h('span', { class: 'dot', 'aria-hidden': 'true' }),
        h('div', null,
          h('strong', { text: proof.label }),
          h('small', { text: (ok ? (simulated ? 'liegt jetzt vor (in der Demo nachgetragen)' : proof.detail) : 'fehlt: ' + proof.detail) + ' · ' + (ok ? proof.owner : 'zuständig: ' + proof.owner) }),
          ok ? null : h('div', { class: 'check-action' }, h('button', { class: 'linkbtn', type: 'button', text: 'In der Demo als erledigt markieren', onclick: function () { state.done[p.id + ':' + i] = true; render(); } }))
        ));
      checks.appendChild(row);
    });

    var screen = h('div', { class: 'screen' },
      h('div', { class: 'screen-head' }, h('strong', { text: p.name + ' · ' + p.customer }), m === 0 ? h('span', { class: 'pill pill-ok', text: 'Schlussrate fakturierbar' }) : h('span', { class: 'pill pill-miss', text: 'Schlussrate blockiert' })),
      h('div', { class: 'screen-body' },
        h('div', { class: 'kpis' },
          h('div', { class: 'kpi' }, h('span', { text: 'Offene Schlussrate' }), h('strong', { class: 'num', text: eur(p.amount) })),
          h('div', { class: 'kpi' }, h('span', { text: 'Geliefert seit' }), h('strong', { class: 'num', text: p.days + ' Tagen' })),
          h('div', { class: 'kpi' }, h('span', { text: 'Nachweise' }), h('strong', { class: 'num', text: (total - m) + ' von ' + total + ' vorhanden' }))),
        h('div', { class: 'split' },
          h('div', { class: 'panel' }, h('h4', { text: 'Vertrag ' + p.ref }), clause, h('p', { class: 'clause-source', text: 'Quelle: ' + p.source })),
          h('div', { class: 'panel' }, h('h4', { text: 'Was der Vertrag verlangt' }), checks)),
        p.note && m > 0 ? h('p', { class: 'notice', text: p.note }) : null,
        m === 0 ? h('div', { class: 'done-banner' }, h('span', { text: 'Alle Nachweise liegen vor. Die Schlussrechnung über ' + eur(p.amount) + ' netto kann gestellt werden.' })) : null
      ));
    root.appendChild(screen);
    root.appendChild(h('div', { class: 'detail-foot' },
      h('p', { class: 'hint', text: 'Fahren Sie über einen Nachweis: Die Stelle im Vertrag, aus der er stammt, wird markiert.' }),
      h('button', { class: 'button button-primary button-small', type: 'button', text: 'Weiter: nächster Schritt →', onclick: function () { show('next'); window.scrollTo({ top: 0, behavior: 'smooth' }); } })));
  }

  function mailText(p) {
    var asks = [], tasks = [];
    p.proofs.forEach(function (proof, i) {
      if (isOk(p, i)) return;
      if (proof.side === 'kunde') asks.push(proof.ask); else tasks.push(proof.task);
    });
    var lines = ['Betreff: ' + p.name + ': Abschluss der Endabnahme', '', 'Guten Tag,', ''];
    if (!asks.length && !tasks.length) {
      lines.push('für die Anlage ' + p.name + ' liegen alle im Vertrag (' + p.ref + ') genannten Nachweise vor.', '',
        'Sie erhalten in den nächsten Tagen unsere Schlussrechnung über ' + eur(p.amount) + ' netto. Das unterzeichnete Abnahmeprotokoll ist der Rechnung beigefügt.');
    } else {
      lines.push('die Anlage ' + p.name + ' wurde vor ' + p.days + ' Tagen an Sie geliefert. Für den Abschluss nach ' + p.ref + ' unseres Vertrags sind noch folgende Punkte offen.', '');
      if (asks.length) {
        lines.push('Dafür brauchen wir Ihre Unterstützung:');
        asks.forEach(function (a, i) { lines.push('  ' + (i + 1) + '. ' + a.charAt(0).toUpperCase() + a.slice(1)); });
        lines.push('');
      }
      if (tasks.length) {
        lines.push('Von unserer Seite liefern wir bis zum ' + dateInDays(10) + ':');
        tasks.forEach(function (t, i) { lines.push('  ' + (i + 1) + '. ' + t.charAt(0).toUpperCase() + t.slice(1)); });
        lines.push('');
      }
      lines.push(asks.length ? 'Können Sie uns bis zum ' + dateInDays(5) + ' einen Termin dafür nennen?' : 'Bitte geben Sie uns kurz Bescheid, falls aus Ihrer Sicht weitere Punkte offen sind.',
        'Sobald alles vorliegt, stellen wir die Schlussrechnung über ' + eur(p.amount) + ' netto.');
    }
    lines.push('', 'Mit freundlichen Grüßen');
    return lines.join('\n');
  }

  function sheet(p) {
    var m = missing(p);
    var rows = h('tbody');
    p.proofs.forEach(function (proof, i) {
      var ok = isOk(p, i);
      rows.appendChild(h('tr', null,
        h('td', { text: proof.label }),
        h('td', { class: ok ? 'st-ok' : 'st-miss', text: ok ? 'liegt vor' : 'fehlt' }),
        h('td', { text: ok ? (proof.ok ? proof.detail : 'nachgetragen') : proof.detail }),
        h('td', { text: proof.owner })));
    });
    var clauseText = p.clause.map(function (part) { return typeof part === 'string' ? part : part[0]; }).join('');
    return h('div', { class: 'sheet' },
      h('h4', { text: 'Nachweisübersicht: ' + p.name }),
      h('div', { class: 'sheet-meta' },
        h('div', null, h('span', { text: 'Kunde' }), h('b', { text: p.customer })),
        h('div', null, h('span', { text: 'Offene Schlussrate' }), h('b', { text: eur(p.amount) + ' netto' })),
        h('div', null, h('span', { text: 'Stand' }), h('b', { text: dateInDays(0) + ' · ' + (m === 0 ? 'vollständig' : m + ' offen') }))),
      h('p', null, h('b', { text: 'Vertrag ' + p.ref + ': ' }), clauseText),
      h('table', null,
        h('thead', null, h('tr', null, h('th', { text: 'Nachweis' }), h('th', { text: 'Status' }), h('th', { text: 'Details' }), h('th', { text: 'Zuständig' }))),
        rows),
      h('p', { class: 'sheet-foot', text: 'Beispieldaten. Die Übersicht zeigt, welche Nachweise der Vertrag nennt und ob sie vorliegen. Sie bewertet keine Rechtsansprüche.' }));
  }

  function renderNext() {
    var root = $('view-next');
    clear(root);
    var p = project();
    var m = missing(p);
    root.appendChild(projectChips());

    var mail = h('textarea', { class: 'mail', readonly: true, 'aria-label': 'Entwurf der E-Mail' });
    mail.value = mailText(p);
    var copied = h('span', { class: 'copied', 'aria-live': 'polite' });
    var copy = function () {
      var done = function () { copied.textContent = 'Kopiert'; setTimeout(function () { copied.textContent = ''; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail.value).then(done, function () { mail.select(); });
      else { mail.select(); try { document.execCommand('copy'); done(); } catch (e) { /* selection stays for manual copy */ } }
    };
    var print = function () {
      var pr = $('print-root');
      clear(pr);
      pr.appendChild(sheet(p));
      document.body.classList.add('printing-sheet');
      window.print();
      setTimeout(function () { document.body.classList.remove('printing-sheet'); }, 300);
    };

    var net = p.amount * 10, vat = net * 0.19, gross = net + vat;
    var invoice = h('div', { class: 'next-card invoice' },
      h('h3', null, 'Schlussrechnung als E-Rechnung ', h('span', { class: 'pill pill-neutral pill-plain', text: 'Vorschau' })),
      h('p', { text: 'Ab dem 1. Januar 2027 müssen Unternehmen mit mehr als 800.000 € Vorjahresumsatz Rechnungen an inländische Geschäftskunden als E-Rechnung stellen. In der Schlussrechnung müssen alle Anzahlungen korrekt abgesetzt sein.' }),
      m > 0
        ? h('div', { class: 'locked', text: 'Noch gesperrt: ' + (m === 1 ? 'Ein Nachweis fehlt.' : m + ' Nachweise fehlen.') + ' Sobald alle Nachweise vorliegen, steht die Schlussrechnung hier bereit.' })
        : h('div', { class: 'invoice-grid' },
          h('table', { class: 'inv-table' }, h('tbody', null,
            h('tr', null, h('td', { text: 'Auftragswert netto' }), h('td', { text: eur(net) })),
            h('tr', null, h('td', { text: 'Umsatzsteuer 19 %' }), h('td', { text: eur(vat) })),
            h('tr', null, h('td', { text: 'Gesamtbetrag brutto' }), h('td', { text: eur(gross) })),
            h('tr', null, h('td', { text: 'abzüglich Anzahlung 30 %, erhalten' }), h('td', { text: '− ' + eur(gross * 0.3) })),
            h('tr', null, h('td', { text: 'abzüglich Rate 60 %, erhalten' }), h('td', { text: '− ' + eur(gross * 0.6) })),
            h('tr', { class: 'total' }, h('td', { text: 'Zahlbetrag' }), h('td', { text: eur(gross * 0.1) })))),
          h('ul', { class: 'inv-facts' },
            h('li', null, h('span', { text: 'Format' }), 'XRechnung oder ZUGFeRD (EN 16931)'),
            h('li', null, h('span', { text: 'Anzahlungen' }), 'einzeln aufgeführt und abgesetzt'),
            h('li', null, h('span', { text: 'Anhang' }), 'Abnahmeprotokoll, in die Rechnung eingebettet'),
            h('li', null, h('span', { text: 'Hinweis' }), 'Vorschau mit Beispieldaten, keine echte Rechnung'))));

    root.appendChild(h('div', { class: 'next-grid' },
      h('div', { class: 'next-card' },
        h('h3', { text: 'Nachweisübersicht, eine Seite' }),
        h('p', { text: 'Für die Geschäftsführung, die Projektleitung oder den Kunden.' }),
        sheet(p),
        h('div', { class: 'card-actions' }, h('button', { class: 'button button-ghost button-small', type: 'button', text: 'Drucken oder als PDF speichern', onclick: print }))),
      h('div', { class: 'next-card' },
        h('h3', { text: m === 0 ? 'E-Mail zur Schlussrechnung' : 'E-Mail an den Kunden' }),
        h('p', { text: 'Ein Entwurf aus den offenen Punkten. Sie passen ihn an und senden ihn selbst.' }),
        mail,
        h('div', { class: 'card-actions' }, h('button', { class: 'button button-ghost button-small', type: 'button', text: 'Text kopieren', onclick: copy }), copied)),
      invoice));
    if (m > 0) {
      root.appendChild(h('div', { class: 'detail-foot' },
        h('p', { class: 'hint', text: 'Tipp: Markieren Sie unter „Nachweise“ die fehlenden Punkte als erledigt. Dann wird die Schlussrechnung freigegeben.' }),
        h('button', { class: 'button button-ghost button-small', type: 'button', text: '← Zurück zu den Nachweisen', onclick: function () { show('detail'); } })));
    }
  }

  /* ---------- clause reader (German and English payment terms) ---------- */
  var TRIGGERS = [
    { id: 'fat', label: 'Vorabnahme im Werk (FAT)', re: /vorabnahme|werksabnahme|\bfat\b|factory acceptance|in-works acceptance/i,
      proofs: [{ l: 'Protokoll der Vorabnahme, unterzeichnet', re: /protokoll|protocol/i }, { l: 'Abweichungen aus der Vorabnahme geschlossen oder schriftlich akzeptiert', re: /abweichung|m[äa]ngel|deviation/i }] },
    { id: 'warranty', label: 'Gewährleistung oder Einbehalt', re: /gew[äa]hrleistung|sicherheitseinbehalt|einbehalt|warranty|retention/i,
      proofs: [{ l: 'Ablauf der Gewährleistungsfrist oder Gewährleistungsbürgschaft', re: /b[üu]rgschaft|guarantee|ablauf|expiry|monate|months/i }] },
    { id: 'order', label: 'Auftrag oder Anzahlung', re: /anzahlung|auftragserteilung|auftragsbest[äa]tigung|auftragseingang|vertragsabschluss|vertragsschluss|vertragsunterzeichnung|bestellung|bei auftrag(?!geber|nehmer)|down ?payment|advance payment|in advance|upon order|with order|on order|receipt of order|order confirmation|signature|signing/i,
      proofs: [{ l: 'Auftragsbestätigung oder unterzeichneter Vertrag', re: /auftragsbest|vertrag|order confirmation|contract/i }] },
    { id: 'sat', label: 'Endabnahme beim Kunden', re: /endabnahme|schlussabnahme|abnahme|\bsat\b|site acceptance|final acceptance|acceptance/i,
      proofs: [{ l: 'Abnahmeprotokoll, vom Kunden unterzeichnet', re: /protokoll|protocol|certificate/i }, { l: 'Restpunkte erledigt oder schriftlich akzeptiert', re: /restpunkt|m[äa]ngel|punch|defect/i }] },
    { id: 'commission', label: 'Montage oder Inbetriebnahme', re: /inbetriebnahme|inbetriebsetzung|montage|installation|commissioning|start-up/i,
      proofs: [{ l: 'Inbetriebnahmeprotokoll', re: /protokoll|protocol|report/i }] },
    { id: 'ship', label: 'Versand, Lieferung oder Gefahrübergang', re: /versandbereit|lieferbereit|versand|auslieferung|anlieferung|lieferung|gefahr[üu]bergang|ready for dispatch|ready for shipment|shipment|dispatch|delivery|transfer of risk/i,
      proofs: [{ l: 'Meldung der Versandbereitschaft oder quittierter Lieferschein', re: /versandbereit|lieferschein|ready for dispatch|ready for shipment|notification|cmr/i }] }
  ];
  var EXTRAS = [
    { re: /b[üu]rgschaft|bankgarantie|guarantee|\bbond\b/i, l: function () { return 'Bankbürgschaft liegt vor'; } },
    { re: /dokumentation|documentation|handb[üu]ch|manual|betriebsanleitung/i, l: function (s) { return /deutsch|german/i.test(s) ? 'Technische Dokumentation übergeben, auf Deutsch' : 'Technische Dokumentation übergeben'; } },
    { re: /schulung|einweisung|unterweisung|training/i, l: function () { return 'Schulungsnachweis mit Unterschriften'; } },
    { re: /\bce[- ]|konformit[äa]t|conformity/i, l: function () { return 'CE-Konformitätserklärung'; } },
    { re: /leistungsnachweis|leistungstest|ausbringung|taktzeit|performance test/i, l: function () { return 'Leistungsnachweis laut Vertrag'; } },
    { re: /lieferschein|\bcmr\b|frachtbrief|consignment note/i, l: function () { return 'Lieferschein oder Frachtbrief, quittiert'; } },
    { re: /inbetriebnahme|commissioning/i, l: function () { return 'Inbetriebnahmeprotokoll'; } }
  ];
  var NOT_A_RATE = /skonto|verzugszins|zinsen|zinssatz|basiszinssatz|umsatzsteuer|mehrwertsteuer|\bust\b|\bmwst|\bvat\b|interest|arrears|discount|vertragsstrafe|p[öo]nale|penalty|per annum|per year|pro jahr|j[äa]hrlich|p\. ?a\./i;
  var ABBR = /\b(z\. ?B|d\. ?h|u\. ?a|i\. ?d\. ?R|ggf|bzw|inkl|zzgl|Nr|Abs|Ziff|ca|max|min|evtl|gem|vgl|lit|No|approx|incl|e\.g|i\.e)\./gi;
  var TOKEN = /(\d{1,3}(?:[.,]\d+)?)\s?(?:%|prozent|percent)|(1\/3|ein(?:em)? drittel|one third)|(restbetrag|restzahlung|restsumme|restkaufpreis|restliche[rn]? (?:betrag|kaufpreis|summe)|\brest\b|remaining (?:balance|amount)|remainder|\bbalance\b)/gi;

  function pickTrigger(segment) {
    var best = null, bestAt = Infinity;
    TRIGGERS.forEach(function (t) {
      var m = t.re.exec(segment);
      if (m && m.index < bestAt) { best = t; bestAt = m.index; }
    });
    return best;
  }
  function hasTrigger(text) { return TRIGGERS.some(function (t) { return t.re.test(text); }); }

  function parseClause(text) {
    var protectedText = text.replace(/\r/g, '\n').replace(ABBR, function (m) { return m.replace(/\./g, '∙'); });
    var sentences = protectedText.replace(/([.;])\s+(?=[A-ZÄÖÜ0-9„"(§])/g, '$1\n').split(/\n+/)
      .map(function (s) { return s.replace(/∙/g, '.').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var rates = [], rules = [], lastRateOfPreviousSentence = null;

    sentences.forEach(function (sentence) {
      var tokens = [], m;
      TOKEN.lastIndex = 0;
      while ((m = TOKEN.exec(sentence))) tokens.push({ index: m.index, end: m.index + m[0].length, text: m[0], pct: m[1], third: !!m[2], rest: !!m[3] });

      if (/portal/i.test(sentence)) rules.push('Rechnung über das Lieferantenportal des Kunden einreichen');
      if (/bestellnummer|purchase order|po[- ]number|po no/i.test(sentence)) rules.push('Bestellnummer auf der Rechnung angeben');
      var term = /(?:innerhalb|binnen|within)\s+(?:von\s+)?(\d{1,3})\s*(?:tage|days)/i.exec(sentence) || /(\d{1,3})\s*(?:tage|days)\s+(?:netto|net)/i.exec(sentence);
      if (term) rules.push('Zahlungsziel: ' + term[1] + ' Tage');
      if (!tokens.length) {
        // A sentence without its own rate that follows a rate usually adds conditions to it.
        var last = lastRateOfPreviousSentence;
        if (last && !NOT_A_RATE.test(sentence)) {
          if (last.trigger) last.trigger.proofs.forEach(function (p) { if (p.re.test(sentence)) last.proofs.forEach(function (x) { if (x.label === p.l) x.explicit = true; }); });
          EXTRAS.forEach(function (x) {
            if (!x.re.test(sentence)) return;
            var label = x.l(sentence);
            if (!last.proofs.some(function (p) { return p.label === label; })) last.proofs.push({ label: label, explicit: true });
          });
        }
        return;
      }
      lastRateOfPreviousSentence = null;

      var tail = sentence.slice(tokens[tokens.length - 1].end);
      var before = sentence.slice(0, tokens[0].index);
      var triggerFirst = !hasTrigger(tail) && hasTrigger(before);
      tokens.forEach(function (tok, i) {
        var segment = triggerFirst
          ? sentence.slice(i === 0 ? 0 : tokens[i - 1].end, tok.end) + (i === tokens.length - 1 ? tail : '')
          : sentence.slice(tok.index, i < tokens.length - 1 ? tokens[i + 1].index : sentence.length);
        segment = segment.replace(/^[\s,;:]+|[\s,;:]+$/g, '').replace(/^(\d[\d.,]*\s?(?:%|prozent|percent))\)/i, '$1');
        if (NOT_A_RATE.test(segment) || NOT_A_RATE.test(sentence.slice(Math.max(0, tok.index - 45), tok.index))) return;
        var share = tok.pct ? parseFloat(tok.pct.replace(',', '.')) : (tok.third ? 100 / 3 : null);
        if (share !== null && (share <= 0 || share > 100)) return;
        var trigger = pickTrigger(segment);
        var proofs = [], seen = {};
        var add = function (label, explicit) { if (!seen[label]) { seen[label] = true; proofs.push({ label: label, explicit: explicit }); } };
        if (trigger) trigger.proofs.forEach(function (p) { add(p.l, p.re.test(segment)); });
        EXTRAS.forEach(function (x) { if (x.re.test(segment)) add(x.l(segment), true); });
        if (!proofs.length) add('Nachweis für den Zahlungsauslöser, bitte festlegen', false);
        var amount = /(?:€|EUR)\s?\d[\d.,]*|\d[\d.,]*\s?(?:€|EUR)/i.exec(segment);
        rates.push({ share: share, rest: tok.rest, third: tok.third, trigger: trigger, quote: segment.replace(/^(?:fällig|zahlbar|due|payable)?[\s,;:]+/i, '').replace(/[\s,;]+(?:und|and|sowie|der|die|das|den|the)$/i, '').trim(), proofs: proofs, amount: amount ? amount[0] : '' });
        lastRateOfPreviousSentence = rates[rates.length - 1];
      });
    });

    var known = rates.reduce(function (sum, r) { return sum + (r.share || 0); }, 0);
    rates.forEach(function (r) { if (r.rest && r.share === null && known < 100) r.share = 100 - known; });
    var sum = rates.reduce(function (total, r) { return total + (r.share || 0); }, 0);
    var finalIndex = -1;
    rates.forEach(function (r, i) { if (r.trigger && r.trigger.id === 'sat') finalIndex = i; });
    if (finalIndex < 0) {
      for (var i = rates.length - 1; i >= 0; i--) { if (!rates[i].trigger || rates[i].trigger.id !== 'warranty') { finalIndex = i; break; } }
    }
    return { rates: rates, rules: rules.filter(function (r, i, all) { return all.indexOf(r) === i; }), sum: sum, finalIndex: finalIndex };
  }

  function shareText(r) {
    if (r.third) return '1/3';
    if (r.share === null) return 'Rest';
    var value = Math.round(r.share * 10) / 10;
    return (r.rest ? 'Rest, ' : '') + String(value).replace('.', ',') + ' %';
  }

  function renderResult(result) {
    var root = $('try-result');
    clear(root);
    if (!result.rates.length) {
      root.appendChild(h('div', { class: 'empty', text: 'Keine Zahlungsrate erkannt. Fügen Sie den Absatz mit den Zahlungsbedingungen ein, zum Beispiel: „30 % bei Auftragserteilung, 60 % bei Versandbereitschaft, 10 % nach Abnahme.“' }));
      return;
    }
    var proofCount = result.rates.reduce(function (n, r) { return n + r.proofs.length; }, 0);
    root.appendChild(h('h3', { text: result.rates.length + (result.rates.length === 1 ? ' Zahlung' : ' Zahlungen') + ' erkannt, ' + proofCount + ' Nachweise abgeleitet' }));
    result.rates.forEach(function (r, i) {
      var list = h('ul');
      r.proofs.forEach(function (p) {
        list.appendChild(h('li', null, h('span', { text: p.label }), h('span', { class: 'tag ' + (p.explicit ? 'tag-text' : 'tag-usual'), text: p.explicit ? 'im Text genannt' : 'üblich, bitte prüfen' })));
      });
      root.appendChild(h('div', { class: 'rate' + (i === result.finalIndex ? ' is-final' : '') },
        h('div', { class: 'rate-head' },
          h('span', { class: 'rate-share', text: shareText(r) }),
          h('span', { class: 'rate-trigger', text: r.trigger ? r.trigger.label : 'Auslöser nicht erkannt' }),
          i === result.finalIndex ? h('span', { class: 'pill pill-ok pill-plain', text: 'Schlussrate' }) : null,
          r.amount ? h('span', { class: 'source', text: r.amount }) : null),
        h('blockquote', { text: '„' + r.quote + '“' }),
        list));
    });
    if (result.rules.length) {
      var rules = h('ul');
      result.rules.forEach(function (rule) { rules.appendChild(h('li', null, h('span', { text: rule }), h('span', { class: 'tag tag-text', text: 'im Text genannt' }))); });
      root.appendChild(h('div', { class: 'rate' }, h('div', { class: 'rate-head' }, h('span', { class: 'rate-trigger', text: 'Anforderungen an jede Rechnung' })), rules));
    }
    var rounded = Math.round(result.sum);
    if (rounded !== 100) root.appendChild(h('p', { class: 'notice', text: 'Die erkannten Raten ergeben zusammen ' + rounded + ' %. Bitte prüfen Sie, ob eine Rate fehlt oder doppelt erkannt wurde.' }));
    root.appendChild(h('p', { class: 'hint', text: 'Automatisch aus dem Text abgeleitet. In einem Pilotprojekt gleichen wir diese Liste mit Ihren Projektunterlagen ab und zeigen, was davon vorliegt. Keine Rechtsberatung.' }));
  }

  var SAMPLE = '§ 5 Zahlungsbedingungen\nDer Gesamtpreis beträgt 1.950.000,00 € netto.\n30 % Anzahlung bei Auftragserteilung gegen Bankbürgschaft.\n60 % nach erfolgreicher Vorabnahme (FAT) im Werk des Auftragnehmers und Meldung der Versandbereitschaft.\n10 % nach Endabnahme beim Auftraggeber, unterzeichnetem Abnahmeprotokoll und Übergabe der vollständigen Dokumentation in deutscher Sprache.\nRechnungen sind innerhalb von 30 Tagen netto zahlbar und über das Lieferantenportal unter Angabe der Bestellnummer einzureichen.';
  var SAMPLE_THIRDS = 'Mangels besonderer Vereinbarung ist die Zahlung ohne jeden Abzug zu leisten, und zwar: 1/3 Anzahlung nach Eingang der Auftragsbestätigung, 1/3 sobald dem Besteller mitgeteilt ist, dass die Hauptteile versandbereit sind, der Restbetrag innerhalb eines Monats nach Gefahrübergang.';

  function runClause() { renderResult(parseClause($('clause-input').value.slice(0, 4000))); }

  /* ---------- personal link: #firma=Name&k=base64url(clause) ----------
     The data sits in the URL fragment, which browsers never send to the server. */
  function decodeClause(value) {
    try {
      var b64 = value.replace(/-/g, '+').replace(/_/g, '/');
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes).slice(0, 4000);
    } catch (e) { return ''; }
  }
  function personalise() {
    var params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    var firma = (params.get('firma') || '').replace(/[<>]/g, '').trim().slice(0, 80);
    var clause = params.get('k') ? decodeClause(params.get('k')) : '';
    if (!firma) return false;
    $('personal').hidden = false;
    $('personal-text').textContent = '';
    $('personal-text').appendChild(h('span', null, h('b', { text: 'Vorbereitet für ein Gespräch mit ' + firma + '. ' }),
      clause ? 'Die Zahlungsbedingungen unten stammen aus öffentlich zugänglichen Lieferbedingungen. ' : '',
      'Alle Projektdaten in dieser Demo sind erfunden. ' + firma + ' ist kein Kunde von ClearMilestone.'));
    document.title = 'Schlussraten-Check für ' + firma + ' | ClearMilestone';
    var robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex';
    document.head.appendChild(robots);
    if (clause) {
      $('try-title').textContent = 'Zahlungsbedingungen von ' + firma + ' als Nachweisliste';
      $('clause-input').value = clause;
      state.view = 'try';
    }
    return !!clause;
  }

  function render() {
    if (state.view === 'list') renderList();
    else if (state.view === 'detail') renderDetail();
    else if (state.view === 'next') renderNext();
  }

  document.addEventListener('DOMContentLoaded', function () {
    VIEWS.forEach(function (v) { $('tab-' + v).addEventListener('click', function () { show(v); }); });
    $('reset').addEventListener('click', function () { state.done = {}; render(); });
    $('clause-run').addEventListener('click', runClause);
    $('clause-sample').addEventListener('click', function () { $('clause-input').value = SAMPLE; runClause(); });
    $('clause-vdma').addEventListener('click', function () { $('clause-input').value = SAMPLE_THIRDS; runClause(); });
    $('clause-input').value = SAMPLE;
    var personal = personalise();
    runClause();
    show(personal ? 'try' : 'list');
  });

  // Exposed for the automated check in scripts/check-site.mjs; not used by the page itself.
  window.__cmParseClause = parseClause;
})();
