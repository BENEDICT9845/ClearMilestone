// Checks the public demo's payment-clause reader (site/assets/demo.js) against known clauses.
// Run: npm run check:site
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const code = readFileSync(fileURLToPath(new URL('../site/assets/demo.js', import.meta.url)), 'utf8');
const window = { location: { search: '', hash: '' } };
const context = { window, document: { addEventListener() {} }, Intl, URLSearchParams, console, setTimeout };
vm.createContext(context);
vm.runInContext(code, context);
const parse = window.__cmParseClause;

// [name, clause, expected "share:trigger" per payment, index of the final payment]
const cases = [
  ['German 30/60/10', '30 % Anzahlung bei Auftragserteilung gegen Bankbürgschaft.\n60 % nach erfolgreicher Vorabnahme (FAT) im Werk des Auftragnehmers und Meldung der Versandbereitschaft.\n10 % nach Endabnahme beim Auftraggeber, unterzeichnetem Abnahmeprotokoll und Übergabe der vollständigen Dokumentation in deutscher Sprache.', ['30:order', '60:fat', '10:sat'], 2],
  ['German thirds with Restbetrag', 'Mangels besonderer Vereinbarung ist die Zahlung ohne jeden Abzug zu leisten, und zwar: 1/3 Anzahlung nach Eingang der Auftragsbestätigung, 1/3 sobald dem Besteller mitgeteilt ist, dass die Hauptteile versandbereit sind, der Restbetrag innerhalb eines Monats nach Gefahrübergang.', ['33:order', '33:ship', '33:ship'], 2],
  ['German thirds with Rest', 'Zahlung: 1/3 bei Auftragseingang, 1/3 bei Meldung der Versandbereitschaft, Rest innerhalb von 30 Tagen nach Abnahme, spätestens 60 Tage nach Lieferung.', ['33:order', '33:ship', '33:sat'], 2],
  ['German, trigger before share', 'Bei Auftragserteilung sind 30 % fällig, bei Lieferung 60 %, nach Abnahme 10 %.', ['30:order', '60:ship', '10:sat'], 2],
  ['German with cash discount', 'Die Zahlung erfolgt wie folgt: 40 % bei Auftragsbestätigung, 50 % bei Lieferung, 10 % nach Inbetriebnahme, spätestens 30 Tage nach Lieferung. Bei Zahlung innerhalb von 10 Tagen 2 % Skonto.', ['40:order', '50:ship', '10:commission'], 2],
  ['English 30/60/10', '30% with order, 60% upon notification that the machinery is ready for dispatch, 10% after installation, within 30 days. All payments strictly net.', ['30:order', '60:ship', '10:commission'], 2],
  ['English with interest clause', 'For orders over EUR 100,000 net: 30% on receipt of order, 60% on shipment and 10% on acceptance of delivery (at most 2 weeks after shipment). Interest on arrears is 12% per year.', ['30:order', '60:ship', '10:sat'], 2],
  ['English with rest', 'Payment: 30% down payment with order, 60% prior to shipment, the rest after final acceptance at the customer site. Open punch list items must be closed.', ['30:order', '60:ship', '10:sat'], 2],
  ['No payment plan', 'Es gelten unsere allgemeinen Lieferbedingungen.', [], -1]
];

let failed = 0;
for (const [name, clause, expected, finalIndex] of cases) {
  const result = parse(clause);
  const got = result.rates.map((rate) => `${Math.round(rate.share)}:${rate.trigger ? rate.trigger.id : 'none'}`);
  const ok = JSON.stringify(got) === JSON.stringify(expected) && result.finalIndex === finalIndex && (expected.length === 0 || Math.round(result.sum) === 100);
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `\n     expected ${expected.join(', ')} (final ${finalIndex})\n     got      ${got.join(', ')} (final ${result.finalIndex}, sum ${Math.round(result.sum)})`}`);
}
if (failed) { console.error(`${failed} of ${cases.length} clause checks failed.`); process.exit(1); }
console.log(`All ${cases.length} clause checks passed.`);
