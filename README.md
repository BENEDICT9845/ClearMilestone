# ClearMilestone

ClearMilestone is a working validation prototype for pre-invoice payment readiness in project-based B2B contracts.

The public landing page collects design-partner leads. `/simulation` is a public, no-login walkthrough of the whole contract-to-cash story on fictional data (nine chapters: today's problem, contract extraction, obligation graph, execution timeline, readiness check, billing readiness and the existing finance workflow, CFO portfolio, positioning, vision) — it is the target the prototype is built towards. The signed-in workspace follows one complete product workflow:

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

`site/` is the public, static export served by Netlify (`netlify.toml` points at it, no build step):

- `site/index.html` — the standalone public landing page; its source of truth is this HTML, with `site/assets/landing.css` and `site/assets/landing.js`
- `site/simulation/index.html` — the end-to-end simulation (also the source of `app/simulation/simulation-markup.ts`)
- `site/thanks/index.html` — confirmation page after the design-partner form
- The design-partner form posts to Netlify Forms (form name `design-partner`, honeypot field `website`); leads arrive in the Netlify dashboard and by email notification
- The public site has no link to the prototype; `/workspace` on the public site redirects to the design-partner form (`site/_redirects`). The prototype stays on the ChatGPT Sites platform for design partners only

The app source at the repository root is the ChatGPT Sites / Cloudflare Workers build (D1, R2, ChatGPT identity headers) and is not deployed by Netlify. Edit the public landing page directly in `site/`; do not overwrite it with an export of the older `app/page.tsx`. The existing simulation and thank-you page retain their own styling.

To preview the public site without installing dependencies:

```bash
npm run preview:site
```

Open `http://127.0.0.1:4173`. The local server is read-only; it does not save or forward lead submissions. The same form posts natively to Netlify Forms when published, retaining the `design-partner` form name and `website` honeypot. No production deployment is needed for local review.

The landing page contains an illustrative contract-to-milestone animation and keyboard-accessible role views. Playback pauses when hidden or off-screen, supports a pause button, and starts paused for reduced-motion preferences. All example companies, people, amounts and status changes are fictional. The illustrations demonstrate the intended product; they do not implement production role-based authorization, ERP connectors, or customer-contained data processing. These deployment boundaries are explained in the page's product details.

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
