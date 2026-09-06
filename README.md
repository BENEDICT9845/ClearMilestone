# ClearMilestone

ClearMilestone is a working validation prototype for pre-invoice payment readiness in project-based B2B contracts.

The public landing page collects design-partner leads. `/simulation` is a public, no-login walkthrough of the whole contract-to-cash story on fictional data (nine chapters: today's problem, contract extraction, obligation graph, execution timeline, readiness check, portal submission and payment, CFO portfolio, positioning, vision) — it is the target the prototype is built towards. The signed-in workspace follows one complete product workflow:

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

- `site/index.html` — the landing page, rendered from `app/page.tsx` with hydration scripts removed
- `site/simulation/index.html` — the end-to-end simulation (also the source of `app/simulation/simulation-markup.ts`)
- `site/thanks/index.html` — confirmation page after the design-partner form
- The design-partner form posts to Netlify Forms (form name `design-partner`, honeypot field `website`); leads arrive in the Netlify dashboard and by email notification
- The public site has no link to the prototype; `/workspace` on the public site redirects to the design-partner form (`site/_redirects`). The prototype stays on the ChatGPT Sites platform for design partners only

The app source at the repository root is the ChatGPT Sites / Cloudflare Workers build (D1, R2, ChatGPT identity headers) and is not deployed by Netlify. When the landing page changes, rebuild the app, render `/` and `/thanks` from the production server, and refresh `site/`.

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
