# ClearMilestone

ClearMilestone is a working validation prototype for pre-invoice payment readiness in project-based B2B contracts.

The public site (`site/`, German) is a focused landing page plus a working demo for one problem: stuck final payments at special machine builders. See "Public site" below. `/simulation` is an older public, no-login walkthrough of the whole contract-to-cash story on fictional data (nine chapters: today's problem, contract extraction, obligation graph, execution timeline, readiness check, billing readiness and the existing finance workflow, CFO portfolio, positioning, vision) — it is the target the prototype is built towards. The signed-in workspace follows one complete product workflow:

1. Create a project and upload a PDF, DOCX, or text contract.
2. Extract milestone payment clauses in the browser.
3. Convert candidate clauses into milestones and evidence requirements.
4. Upload real acceptance, delivery, test, or approval evidence.
5. Require a person to review each evidence item.
6. Calculate milestone and project readiness.
7. Download a source-linked invoice-readiness manifest.

The prototype assesses evidence completeness. It does not provide legal advice, certify compliance, or guarantee that a customer will pay.

## Product boundary

### Included now

- Public research landing page and durable lead capture
- Public `/simulation` walkthrough (`app/simulation/`: markup + scoped styles in `simulation-markup.ts`, interactions in `simulation-engine.js`; the standalone HTML preview is the source it was generated from)
- Sign in with ChatGPT for pilot workspaces
- User-isolated projects and files
- PDF, DOCX, Markdown, CSV, and text ingestion
- Deterministic milestone and evidence suggestion
- Human evidence review and readiness scoring
- Stored evidence downloads
- JSON invoice-readiness manifest export
- Guided sample project for demonstrations

### Planned phases

1. Team workflow: assignments, reminders, approvals, and audit events
2. AI extraction: structured model output, citations, confidence, and evaluation datasets
3. Integrations: ERP, DMS, CLM, email, and customer portals
4. Assurance intelligence: blocker analytics, cash forecasting, and partner integrations

## Public site (Netlify)

`site/` is the public, static site served by Netlify (`netlify.toml` points at it, no build step). It is aimed at one buyer: the commercial manager or CFO of a special machine or plant builder whose final payment (Schlussrate) is stuck after delivery. Every page is available in German and English.

- `site/index.html` + `site/assets/home.js` — landing page with little text and live previews: an animated case (contract read, proofs checked, payment released), a live reader for the visitor's own payment terms, a cash calculator, and the contact form (Netlify form name `design-partner`)
- `site/demo/index.html` + `site/assets/demo.js` — the simulated platform: no login, invented data, runs entirely in the browser. Five screens with the same key numbers on each: today's problem, setup (contracts, where proofs live, open items from an ERP export; all simulated), daily work (contract clause next to its proofs, simulated requests and tasks), billing release (a note that tells accounting what to bill; the invoice itself stays in the customer's own system, no invoice is created here), and outcome (start against now, activity log, "exactly this, for my setup" request that prefills the contact form via `/?setup=…#kontakt`)
- `site/assets/clause.js` — rule-based reader for German and English payment clauses, shared by the landing page and the demo
- `site/assets/core.js` — language switch and small helpers. Language comes from `?lang=de|en`, then the stored choice, then the browser language. Short strings carry their English text in `data-en`; long text uses `data-lang="de"` and `data-lang="en"` blocks
- `site/demo/link/index.html` — internal, unlinked, `noindex` helper that builds a personal demo link (`/demo/#firma=…&k=…`). The company name and clause sit in the URL fragment, so they are never sent to the server
- `site/details/index.html` — what a customer needs, who it fits, and questions
- `site/vision/index.html` — market, technology and scalability page for incubators, funding programmes and investors
- `site/impressum/` and `site/datenschutz/` — legal notice and privacy notice. The privacy notice still has one marked passage to check before going live
- `site/thanks/index.html` — confirmation page after the contact form
- `site/simulation/index.html` — the older nine-chapter English simulation. Kept but no longer linked from the site (also the source of `app/simulation/simulation-markup.ts`)
- `/workspace` on the public site redirects to the contact form (`site/_redirects`)

The app source at the repository root is the ChatGPT Sites / Cloudflare Workers build (D1, R2, ChatGPT identity headers) and is not deployed by Netlify. It is frozen while the focus is the first paid pilot. Edit the public site directly in `site/`.

To preview the public site without installing dependencies:

```bash
npm run preview:site
```

Open `http://127.0.0.1:4173`. The local server is read-only; it does not save or forward lead submissions. The same form posts natively to Netlify Forms when published, retaining the `design-partner` form name and `website` honeypot. No production deployment is needed for local review.

To check the demo's payment-clause reader against known German and English clauses:

```bash
npm run check:site
```

All example companies, people, amounts and statuses on the public site are invented. The demo's clause reader is rule-based and runs in the browser; it does not match real project documents, connect to an ERP, or give legal advice.

## Technology

- Vinext and React 19 for a Next.js-compatible application on Cloudflare Workers
- TypeScript and Tailwind CSS for maintainable product UI
- Cloudflare D1 for leads, projects, milestones, requirements, and evidence metadata
- Cloudflare R2 for contracts and evidence files
- Platform-provided ChatGPT identity headers for user isolation
- PDF.js and Mammoth for browser-side PDF and DOCX text extraction
- Drizzle Kit for reviewed, append-only database migrations

The first extractor intentionally uses deterministic rules plus human review. This keeps the workflow testable without an external AI key. A model-backed extractor can replace the suggestion layer after pilot documents establish an evaluation set.

## Local development

```bash
npm install
npm run db:generate
npm run dev
```

The generated SQL files in `drizzle/` are the source of truth for database changes. Apply them to the local D1 database before testing write operations.

## Verification

```bash
npx tsc --noEmit
npx oxlint app lib db types
npm run build
```
