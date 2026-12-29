/* ClearMilestone payment-clause reader (German and English payment terms).
   Rule-based, runs entirely in the browser, no network calls. Used by the landing page and the demo.
   parse() is language-neutral: it returns keys, and render() shows them in the page language. */
(function () {
  'use strict';
  var CM = window.CM = window.CM || {};

  var LABELS = {
    fat: { de: 'Vorabnahme im Werk (FAT)', en: 'Factory acceptance (FAT)' },
    warranty: { de: 'Gewährleistung oder Einbehalt', en: 'Warranty or retention' },
    order: { de: 'Auftrag oder Anzahlung', en: 'Order or down payment' },
    sat: { de: 'Endabnahme beim Kunden', en: 'Final acceptance at the customer' },
    commission: { de: 'Montage oder Inbetriebnahme', en: 'Installation or commissioning' },
    ship: { de: 'Versand oder Lieferung', en: 'Shipment or delivery' },
    none: { de: 'Auslöser nicht erkannt', en: 'Trigger not recognised' },
    fatProtocol: { de: 'Protokoll der Vorabnahme, unterzeichnet', en: 'Signed factory acceptance protocol' },
    fatDeviations: { de: 'Abweichungen geschlossen oder akzeptiert', en: 'Deviations closed or accepted' },
    warrantyEnd: { de: 'Ablauf der Gewährleistung oder Bürgschaft', en: 'Warranty expiry or guarantee' },
    orderDoc: { de: 'Auftragsbestätigung oder Vertrag', en: 'Order confirmation or contract' },
    satProtocol: { de: 'Abnahmeprotokoll, vom Kunden unterzeichnet', en: 'Acceptance protocol signed by the customer' },
    punch: { de: 'Restpunkte erledigt oder akzeptiert', en: 'Punch list closed or accepted' },
    commProtocol: { de: 'Inbetriebnahmeprotokoll', en: 'Commissioning protocol' },
    shipNotice: { de: 'Versandbereitschaft oder Lieferschein', en: 'Readiness notice or delivery note' },
    guarantee: { de: 'Bankbürgschaft', en: 'Bank guarantee' },
    docs: { de: 'Dokumentation übergeben', en: 'Documentation handed over' },
    docsDe: { de: 'Dokumentation übergeben, auf Deutsch', en: 'Documentation handed over, in German' },
    training: { de: 'Schulungsnachweis', en: 'Training record' },
    ce: { de: 'CE-Konformitätserklärung', en: 'CE declaration of conformity' },
    performance: { de: 'Leistungsnachweis', en: 'Performance test record' },
    deliveryNote: { de: 'Lieferschein, quittiert', en: 'Signed delivery note' },
    generic: { de: 'Nachweis festlegen', en: 'Proof to be defined' },
    portal: { de: 'Über Lieferantenportal einreichen', en: 'Submit via supplier portal' },
    po: { de: 'Bestellnummer angeben', en: 'State the PO number' }
  };

  var TRIGGERS = [
    { id: 'fat', re: /vorabnahme|werksabnahme|\bfat\b|factory acceptance|in-works acceptance/i,
      proofs: [{ key: 'fatProtocol', re: /protokoll|protocol/i }, { key: 'fatDeviations', re: /abweichung|m[äa]ngel|deviation/i }] },
    { id: 'warranty', re: /gew[äa]hrleistung|sicherheitseinbehalt|einbehalt|warranty|retention/i,
      proofs: [{ key: 'warrantyEnd', re: /b[üu]rgschaft|guarantee|ablauf|expiry|monate|months/i }] },
    { id: 'order', re: /anzahlung|auftragserteilung|auftragsbest[äa]tigung|auftragseingang|vertragsabschluss|vertragsschluss|vertragsunterzeichnung|bestellung|bei auftrag(?!geber|nehmer)|down ?payment|advance payment|in advance|upon order|with order|on order|receipt of order|order confirmation|signature|signing/i,
      proofs: [{ key: 'orderDoc', re: /auftragsbest|vertrag|order confirmation|contract/i }] },
    { id: 'sat', re: /endabnahme|schlussabnahme|abnahme|\bsat\b|site acceptance|final acceptance|acceptance/i,
      proofs: [{ key: 'satProtocol', re: /protokoll|protocol|certificate/i }, { key: 'punch', re: /restpunkt|m[äa]ngel|punch|defect/i }] },
    { id: 'commission', re: /inbetriebnahme|inbetriebsetzung|montage|installation|commissioning|start-up/i,
      proofs: [{ key: 'commProtocol', re: /protokoll|protocol|report/i }] },
    { id: 'ship', re: /versandbereit|lieferbereit|versand|auslieferung|anlieferung|lieferung|gefahr[üu]bergang|ready for dispatch|ready for shipment|shipment|dispatch|delivery|transfer of risk/i,
      proofs: [{ key: 'shipNotice', re: /versandbereit|lieferschein|ready for dispatch|ready for shipment|notification|cmr/i }] }
  ];
  var EXTRAS = [
    { re: /b[üu]rgschaft|bankgarantie|guarantee|\bbond\b/i, key: function () { return 'guarantee'; } },
    { re: /dokumentation|documentation|handb[üu]ch|manual|betriebsanleitung/i, key: function (s) { return /deutsch|german/i.test(s) ? 'docsDe' : 'docs'; } },
    { re: /schulung|einweisung|unterweisung|training/i, key: function () { return 'training'; } },
    { re: /\bce[- ]|konformit[äa]t|conformity/i, key: function () { return 'ce'; } },
    { re: /leistungsnachweis|leistungstest|ausbringung|taktzeit|performance test/i, key: function () { return 'performance'; } },
    { re: /lieferschein|\bcmr\b|frachtbrief|consignment note/i, key: function () { return 'deliveryNote'; } },
    { re: /inbetriebnahme|commissioning/i, key: function () { return 'commProtocol'; } }
  ];
  var NOT_A_RATE = /skonto|verzugszins|zinsen|zinssatz|basiszinssatz|umsatzsteuer|mehrwertsteuer|\bust\b|\bmwst|\bvat\b|interest|arrears|discount|vertragsstrafe|p[öo]nale|penalty|per annum|per year|pro jahr|j[äa]hrlich|p\. ?a\./i;
  var ABBR = /\b(z\. ?B|d\. ?h|u\. ?a|i\. ?d\. ?R|ggf|bzw|inkl|zzgl|Nr|Abs|Ziff|ca|max|min|evtl|gem|vgl|lit|No|approx|incl|e\.g|i\.e)\./gi;
  var TOKEN = /(\d{1,3}(?:[.,]\d+)?)\s?(?:%|prozent|percent)|(1\/3|ein(?:em)? drittel|one third)|(restbetrag|restzahlung|restsumme|restkaufpreis|restliche[rn]? (?:betrag|kaufpreis|summe)|\brest\b|remaining (?:balance|amount)|remainder|\bbalance\b)/gi;

  function pickTrigger(segment) {
    var best = null, bestAt = Infinity;
    TRIGGERS.forEach(function (trigger) {
      var m = trigger.re.exec(segment);
      if (m && m.index < bestAt) { best = trigger; bestAt = m.index; }
    });
    return best;
  }
  function hasTrigger(text) { return TRIGGERS.some(function (trigger) { return trigger.re.test(text); }); }

  function parse(text) {
    var protectedText = String(text || '').slice(0, 4000).replace(/\r/g, '\n').replace(ABBR, function (m) { return m.replace(/\./g, '∙'); });
    var sentences = protectedText.replace(/([.;])\s+(?=[A-ZÄÖÜ0-9„"(§])/g, '$1\n').split(/\n+/)
      .map(function (s) { return s.replace(/∙/g, '.').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var rates = [], rules = [], seenRules = {}, lastRate = null;
    function rule(key, days) { if (!seenRules[key + days]) { seenRules[key + days] = true; rules.push({ key: key, days: days }); } }

    sentences.forEach(function (sentence) {
      var tokens = [], m;
      TOKEN.lastIndex = 0;
      while ((m = TOKEN.exec(sentence))) tokens.push({ index: m.index, end: m.index + m[0].length, pct: m[1], third: !!m[2], rest: !!m[3] });

      if (/portal/i.test(sentence)) rule('portal', '');
      if (/bestellnummer|purchase order|po[- ]number|po no/i.test(sentence)) rule('po', '');
      var term = /(?:innerhalb|binnen|within)\s+(?:von\s+)?(\d{1,3})\s*(?:tage|days)/i.exec(sentence) || /(\d{1,3})\s*(?:tage|days)\s+(?:netto|net)/i.exec(sentence);
      if (term) rule('term', term[1]);

      if (!tokens.length) {
        // A sentence without its own rate that follows a rate usually adds conditions to it.
        if (lastRate && !NOT_A_RATE.test(sentence)) {
          if (lastRate.trigger) lastRate.trigger.proofs.forEach(function (p) { if (p.re.test(sentence)) lastRate.proofs.forEach(function (x) { if (x.key === p.key) x.explicit = true; }); });
          EXTRAS.forEach(function (extra) {
            if (!extra.re.test(sentence)) return;
            var key = extra.key(sentence);
            if (!lastRate.proofs.some(function (p) { return p.key === key; })) lastRate.proofs.push({ key: key, explicit: true });
          });
        }
        return;
      }
      lastRate = null;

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
        var add = function (key, explicit) { if (!seen[key]) { seen[key] = true; proofs.push({ key: key, explicit: explicit }); } };
        if (trigger) trigger.proofs.forEach(function (p) { add(p.key, p.re.test(segment)); });
        EXTRAS.forEach(function (extra) { if (extra.re.test(segment)) add(extra.key(segment), true); });
        if (!proofs.length) add('generic', false);
        rates.push({
          share: share, rest: tok.rest, third: tok.third, trigger: trigger,
          quote: segment.replace(/^(?:fällig|zahlbar|due|payable)?[\s,;:]+/i, '').replace(/[\s,;]+(?:und|and|sowie|der|die|das|den|the)$/i, '').trim(),
          proofs: proofs
        });
        lastRate = rates[rates.length - 1];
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
    return { rates: rates, rules: rules, sum: sum, finalIndex: finalIndex };
  }

  function shareText(rate) {
    if (rate.third) return '1/3';
    if (rate.share === null) return CM.t('Rest', 'Rest');
    return CM.pct(Math.round(rate.share * 10) / 10);
  }

  /* Draws the result: a payment bar, one card per payment with its proofs, and invoice rules. */
  function render(root, result) {
    var h = CM.h, t = CM.t;
    CM.clear(root);
    if (!result.rates.length) {
      root.appendChild(h('div', { class: 'live-empty' },
        h('strong', { text: t('Noch keine Zahlungsrate erkannt', 'No payment found yet') }),
        h('span', { text: t('Beispiel: 30 % bei Auftrag, 60 % bei Lieferung, 10 % nach Abnahme.', 'Example: 30% with order, 60% on delivery, 10% after acceptance.') })));
      return;
    }
    var proofCount = result.rates.reduce(function (n, r) { return n + r.proofs.length; }, 0);
    root.appendChild(h('p', { class: 'live-count' },
      h('b', { text: String(result.rates.length) }), ' ' + (result.rates.length === 1 ? t('Zahlung', 'payment') : t('Zahlungen', 'payments')) + ' · ',
      h('b', { text: String(proofCount) }), ' ' + t('Nachweise', 'proofs')));

    var bar = h('div', { class: 'paybar', role: 'img', 'aria-label': t('Zahlungsplan', 'Payment plan') });
    var segments = [];
    result.rates.forEach(function (rate, i) {
      var segment = h('div', { class: 'paybar-seg' + (i === result.finalIndex ? ' is-final' : '') }, h('span', { text: shareText(rate) }));
      segment.style.flexGrow = '0';
      segments.push([segment, Math.max(rate.share || 10, 9)]);
      bar.appendChild(segment);
    });
    root.appendChild(bar);
    window.requestAnimationFrame(function () { segments.forEach(function (pair) { pair[0].style.flexGrow = String(pair[1]); }); });

    var cards = h('div', { class: 'rates' });
    result.rates.forEach(function (rate, i) {
      var chips = h('div', { class: 'chips' });
      rate.proofs.forEach(function (proof) {
        chips.appendChild(h('span', { class: 'proofchip' + (proof.explicit ? ' is-text' : ''), title: proof.explicit ? t('im Text genannt', 'named in the text') : t('üblich, bitte prüfen', 'typical, please check'), text: t(LABELS[proof.key]) }));
      });
      cards.appendChild(h('div', { class: 'rate' + (i === result.finalIndex ? ' is-final' : ''), style: 'animation-delay:' + (i * 70) + 'ms' },
        h('div', { class: 'rate-head' },
          h('span', { class: 'rate-share', text: shareText(rate) }),
          h('span', { class: 'rate-trigger', text: t(LABELS[rate.trigger ? rate.trigger.id : 'none']) }),
          i === result.finalIndex ? h('span', { class: 'pill pill-ok pill-plain', text: t('Schlussrate', 'Final payment') }) : null),
        chips));
    });
    root.appendChild(cards);

    if (result.rules.length) {
      var rules = h('div', { class: 'chips rules' }, h('span', { class: 'rules-label', text: t('Jede Rechnung:', 'Every invoice:') }));
      result.rules.forEach(function (rule) {
        rules.appendChild(h('span', { class: 'proofchip is-text', text: rule.key === 'term' ? t('Zahlungsziel ' + rule.days + ' Tage', 'Payment term ' + rule.days + ' days') : t(LABELS[rule.key]) }));
      });
      root.appendChild(rules);
    }
    var rounded = Math.round(result.sum);
    if (rounded !== 100) root.appendChild(h('p', { class: 'notice', text: t('Die Raten ergeben ' + rounded + ' %. Fehlt eine Rate?', 'The payments add up to ' + rounded + '%. Is one missing?') }));
    root.appendChild(h('p', { class: 'legend' },
      h('span', { class: 'proofchip is-text', text: t('im Text genannt', 'named in the text') }),
      h('span', { class: 'proofchip', text: t('üblich, bitte prüfen', 'typical, please check') })));
  }

  var SAMPLES = {
    de: '30 % Anzahlung bei Auftragserteilung gegen Bankbürgschaft.\n60 % nach erfolgreicher Vorabnahme (FAT) im Werk und Meldung der Versandbereitschaft.\n10 % nach Endabnahme beim Auftraggeber, unterzeichnetem Abnahmeprotokoll und Übergabe der vollständigen Dokumentation in deutscher Sprache.\nRechnungen sind innerhalb von 30 Tagen netto zahlbar und über das Lieferantenportal unter Angabe der Bestellnummer einzureichen.',
    thirds: 'Zahlung ohne jeden Abzug: 1/3 Anzahlung nach Eingang der Auftragsbestätigung, 1/3 sobald dem Besteller mitgeteilt ist, dass die Hauptteile versandbereit sind, der Restbetrag innerhalb eines Monats nach Gefahrübergang.',
    en: '30% down payment with order against a bank guarantee.\n60% after successful factory acceptance test (FAT) and notification of readiness for shipment.\n10% after final acceptance at the customer site, signed acceptance protocol and handover of the complete documentation. Open punch list items must be closed.\nInvoices are payable within 30 days net.'
  };

  /* Wires a textarea to a result element: parses while typing. */
  function live(input, output) {
    var timer = null;
    function run() { render(output, parse(input.value)); }
    input.addEventListener('input', function () { window.clearTimeout(timer); timer = window.setTimeout(run, 140); });
    document.addEventListener('cm:lang', run);
    run();
    return run;
  }

  CM.clause = { parse: parse, render: render, live: live, samples: SAMPLES, labels: LABELS };
})();
