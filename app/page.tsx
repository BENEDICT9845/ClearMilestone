import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CircleDollarSign,
  FileCheck2,
  FileText,
  Gauge,
  Globe2,
  Layers3,
  Link2,
  ShieldCheck,
} from 'lucide-react';

import { DesignPartnerForm } from '@/app/design-partner-form';

const workflow = [
  { number: '01', icon: FileText, title: 'Understand the agreement', body: 'Turn contracts, purchase orders and change orders into structured milestones, conditions and deadlines.' },
  { number: '02', icon: Link2, title: 'Connect proof to payment', body: 'Map acceptance records, delivery evidence and approvals to the exact condition they satisfy.' },
  { number: '03', icon: FileCheck2, title: 'Invoice with confidence', body: 'Flag missing evidence early and assemble a source-linked, audit-ready invoice package.' },
];

const differentiators = [
  { title: 'Before the invoice is late', body: 'Collections tools act after an invoice exists. ClearMilestone is designed to catch blockers before finance submits it.' },
  { title: 'Built around evidence', body: 'Every extracted condition links back to its source and forward to the person, document and milestone responsible for it.' },
  { title: 'A layer, not a replacement', body: 'Designed to sit above existing ERP, CRM and document systems without requiring a multi-year transformation.' },
];

const sectors = ['Special machinery & automation', 'Renewable-energy equipment', 'Engineering & technical services', 'Enterprise implementations'];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <header className="relative z-20 border-b border-white/10 bg-[#071513]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-3" aria-label="ClearMilestone home">
            <span className="grid size-9 place-items-center rounded-xl border border-[#6ef2bd]/30 bg-[#6ef2bd]/10 text-[#6ef2bd]"><Layers3 className="size-4.5" aria-hidden="true" /></span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-white">ClearMilestone</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm text-white/62 md:flex" aria-label="Primary navigation">
            <a className="transition hover:text-white" href="#product">Product</a>
            <a className="transition hover:text-white" href="#difference">Why us</a>
            <a className="transition hover:text-white" href="#vision">Vision</a>
            <a className="transition hover:text-white" href="#design-partner">Design partners</a>
          </nav>
          <a href="/simulation" className="rounded-lg bg-[#6ef2bd] px-4 py-2 text-sm font-semibold text-[#061411] transition hover:bg-[#8bffcf]">See the simulation</a>
        </div>
      </header>

      <section id="top" className="hero-grid relative bg-[#071513] px-5 pb-24 pt-20 text-white sm:px-8 sm:pt-28">
        <div className="glow-orb" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-16 lg:grid-cols-[1.02fr_.98fr] lg:items-center">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#6ef2bd]/25 bg-[#6ef2bd]/8 px-3 py-1.5 text-xs font-medium text-[#9dffd9]"><span className="size-1.5 rounded-full bg-[#6ef2bd] shadow-[0_0_14px_#6ef2bd]" />Early-stage research · Germany</div>
            <h1 className="max-w-3xl text-balance text-[clamp(3.1rem,7.2vw,6.6rem)] font-semibold leading-[.9] tracking-[-0.065em]">Make every milestone invoice provably ready.</h1>
            <p className="mt-7 max-w-xl text-pretty text-lg leading-8 text-white/66 sm:text-xl">ClearMilestone converts complex B2B contracts and project evidence into a live payment-readiness workflow—before missing proof becomes a delayed invoice.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="/simulation" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#6ef2bd] px-6 text-sm font-semibold text-[#061411] transition hover:-translate-y-0.5 hover:bg-[#8bffcf]">Walk through the simulation <ArrowRight className="size-4" /></a>
              <a href="#design-partner" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/14 bg-white/5 px-6 text-sm font-medium text-white transition hover:bg-white/9">Become a design partner</a>
            </div>
            <p className="mt-5 text-xs leading-5 text-white/42">The simulation walks one contract from signature to cash in nine chapters — no login, fictional data. Design partners get the first working version.</p>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] bg-[#6ef2bd]/8 blur-3xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[1.5rem] border border-white/12 bg-[#0b201c]/92 shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-white/8 px-5 py-4"><div><p className="text-xs text-white/42">Project portfolio</p><p className="mt-1 text-sm font-medium">Payment readiness</p></div><span className="rounded-full border border-[#6ef2bd]/20 bg-[#6ef2bd]/8 px-2.5 py-1 text-[10px] font-medium text-[#9dffd9]">Live evidence map</span></div>
              <p className="px-5 pt-3 text-[10px] uppercase tracking-[.12em] text-white/35">Illustrative product concept · not customer data · <a href="/simulation#ch-7" className="text-[#9dffd9] underline decoration-dotted underline-offset-2">see it in the simulation</a></p>
              <div className="grid grid-cols-3 gap-px bg-white/8">
                {[["€2.4M", "Contracted"], ["€1.68M", "Payment-ready"], ["€310K", "Blocked"]].map(([value, label], index) => <div className="bg-[#0b201c] px-4 py-5" key={label}><p className={index === 2 ? 'text-lg font-semibold text-[#ffb66e]' : 'text-lg font-semibold text-white'}>{value}</p><p className="mt-1 text-[10px] text-white/42">{label}</p></div>)}
              </div>
              <div className="space-y-3 p-4 sm:p-5">
                <div className="grid grid-cols-[1.45fr_.75fr_.65fr] px-3 text-[10px] font-medium uppercase tracking-[.12em] text-white/32"><span>Milestone</span><span>Value</span><span>Status</span></div>
                {[["Factory acceptance", "€480K", "Ready", "ready"], ["Shipment release", "€250K", "At risk", "risk"], ["Site acceptance", "€160K", "Blocked", "blocked"]].map(([name, value, status, state]) => <div key={name} className="grid grid-cols-[1.45fr_.75fr_.65fr] items-center rounded-xl border border-white/8 bg-white/[.035] px-3 py-3.5 text-xs"><span className="font-medium text-white/82">{name}</span><span className="text-white/56">{value}</span><span className={state === 'ready' ? 'text-[#6ef2bd]' : state === 'risk' ? 'text-[#ffd36e]' : 'text-[#ff8e7a]'}>{status}</span></div>)}
              </div>
              <div className="m-5 mt-1 rounded-xl border border-[#ffb66e]/18 bg-[#ffb66e]/7 p-4"><div className="flex gap-3"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#ffb66e]" /><div><p className="text-xs font-medium text-white/84">Acceptance evidence missing</p><p className="mt-1 text-[11px] leading-5 text-white/46">Site acceptance requires a customer signature before €160K can be invoiced.</p></div></div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#122a25]/10 bg-[#f5f3ec] px-5 py-8 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-[1fr_auto_auto] md:items-center md:gap-12">
          <p className="max-w-xl text-sm leading-6 text-[#243c36]/72">The operational gap between <strong className="font-semibold text-[#102d26]">work completed</strong> and <strong className="font-semibold text-[#102d26]">cash collected</strong> is still managed through inboxes, folders and spreadsheets.</p>
          <div className="flex items-baseline gap-2"><span className="text-3xl font-semibold tracking-[-.04em] text-[#102d26]">52%</span><span className="max-w-25 text-xs leading-4 text-[#526660]">of EU firms faced late payments</span></div>
          <div className="flex items-baseline gap-2"><span className="text-3xl font-semibold tracking-[-.04em] text-[#102d26]">9.85h</span><span className="max-w-27 text-xs leading-4 text-[#526660]">spent weekly chasing them</span></div>
        </div>
      </section>

      <section id="product" className="bg-[#fbfaf6] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-7 lg:grid-cols-[.75fr_1.25fr] lg:items-end"><div><p className="eyebrow">The product</p><h2 className="mt-4 max-w-md text-4xl font-semibold tracking-[-.045em] text-[#102d26] sm:text-5xl">A contract that can execute.</h2></div><p className="max-w-2xl text-lg leading-8 text-[#526660] lg:justify-self-end">ClearMilestone turns static agreements into an evidence graph: each source clause connects to a milestone, an owner, the required proof and the invoice it unlocks.</p></div>
          <div className="mt-16 grid gap-4 lg:grid-cols-3">
            {workflow.map(({ number, icon: Icon, title, body }) => <article key={title} className="group rounded-[1.35rem] border border-[#183c32]/10 bg-white p-7 shadow-[0_18px_50px_rgba(21,49,42,.05)] transition hover:-translate-y-1 hover:border-[#1ba674]/25"><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-[#e3f7ed] text-[#137955]"><Icon className="size-5" /></span><span className="font-mono text-xs text-[#9aaaa5]">{number}</span></div><h3 className="mt-9 text-xl font-semibold tracking-[-.025em] text-[#102d26]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#61736e]">{body}</p></article>)}
          </div>
          <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[#183c32]/10 bg-[#102d26] text-white"><div className="grid lg:grid-cols-[.72fr_1.28fr]"><div className="border-b border-white/10 p-7 sm:p-10 lg:border-b-0 lg:border-r"><p className="text-xs font-semibold uppercase tracking-[.16em] text-[#6ef2bd]">The evidence graph</p><h3 className="mt-4 text-3xl font-semibold tracking-[-.04em]">One traceable chain from promise to payment.</h3><p className="mt-4 text-sm leading-6 text-white/57">Users review every important extraction. Uncertainty stays visible. The original source is always one click away.</p></div><div className="p-6 sm:p-10"><div className="flex flex-wrap items-center gap-2 text-xs">{['Clause 8.2', 'Factory acceptance', 'Signed FAT', 'Invoice €480K'].map((item, index) => <div className="contents" key={item}><span className={index === 3 ? 'rounded-lg border border-[#6ef2bd]/25 bg-[#6ef2bd]/10 px-3 py-2.5 text-[#9dffd9]' : 'rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-white/72'}>{item}</span>{index < 3 && <ArrowRight className="size-3.5 text-white/24" />}</div>)}</div><div className="mt-8 grid gap-3 sm:grid-cols-3">{[[ShieldCheck, 'Source-linked'], [Gauge, 'Confidence-scored'], [Check, 'Human-reviewable']].map(([Icon, label]) => { const ItemIcon = Icon as typeof ShieldCheck; return <div className="flex items-center gap-2 rounded-lg bg-white/4 px-3 py-3 text-xs text-white/58" key={label as string}><ItemIcon className="size-4 text-[#6ef2bd]" />{label as string}</div>; })}</div></div></div></div>
        </div>
      </section>

      <section id="difference" className="bg-[#eaf0ea] px-5 py-24 sm:px-8 sm:py-32"><div className="mx-auto max-w-7xl"><div className="max-w-2xl"><p className="eyebrow">Where we fit</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.045em] text-[#102d26] sm:text-5xl">Not another ERP. Not another collections bot.</h2><p className="mt-5 text-lg leading-8 text-[#526660]">The initial wedge is deliberately narrow: payment readiness before invoicing for complex, milestone-based projects.</p></div><div className="mt-14 grid gap-4 lg:grid-cols-3">{differentiators.map((item, index) => <article key={item.title} className="rounded-[1.25rem] border border-[#173a31]/10 bg-[#f7f8f4]/70 p-7"><span className="font-mono text-xs text-[#218663]">0{index + 1}</span><h3 className="mt-8 text-xl font-semibold tracking-[-.025em] text-[#102d26]">{item.title}</h3><p className="mt-3 text-sm leading-6 text-[#5a6f68]">{item.body}</p></article>)}</div></div></section>

      <section className="bg-[#fbfaf6] px-5 py-24 sm:px-8 sm:py-32"><div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[.9fr_1.1fr] lg:items-center"><div><p className="eyebrow">Starting focused</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.045em] text-[#102d26] sm:text-5xl">Built first for project-based exporters.</h2><p className="mt-5 max-w-xl text-lg leading-8 text-[#526660]">We are validating the problem with finance and commercial project teams managing €100K–€5M contracts and milestone-based invoicing.</p><div className="mt-8 grid gap-3 sm:grid-cols-2">{sectors.map((sector) => <div key={sector} className="flex items-center gap-3 rounded-xl border border-[#173a31]/10 bg-white px-4 py-4 text-sm font-medium text-[#25483f]"><Check className="size-4 text-[#1b9a6f]" />{sector}</div>)}</div></div><div className="rounded-[1.5rem] bg-[#f0ede3] p-5 sm:p-8"><div className="rounded-[1.1rem] border border-[#173a31]/10 bg-[#fbfaf6] p-6 shadow-sm"><div className="flex items-center gap-3 border-b border-[#173a31]/8 pb-5"><span className="grid size-10 place-items-center rounded-xl bg-[#dff4e9] text-[#177a58]"><Building2 className="size-5" /></span><div><p className="text-sm font-semibold text-[#17362e]">Ideal design partner</p><p className="text-xs text-[#6d7e79]">Initial research profile</p></div></div><dl className="mt-2 divide-y divide-[#173a31]/8">{[['Team size', '50–500 employees'], ['Commercial model', 'Milestone-based projects'], ['Core pain', 'Evidence delays invoicing'], ['Primary users', 'Finance + project teams'], ['Geography', 'DACH exporters first']].map(([term, detail]) => <div className="grid grid-cols-2 gap-4 py-4 text-sm" key={term}><dt className="text-[#72817d]">{term}</dt><dd className="font-medium text-[#193a31]">{detail}</dd></div>)}</dl></div></div></div></section>

      <section id="vision" className="relative bg-[#102d26] px-5 py-24 text-white sm:px-8 sm:py-32"><div className="mx-auto max-w-7xl"><div className="grid gap-12 lg:grid-cols-[.88fr_1.12fr]"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-[#6ef2bd]">The broader vision</p><h2 className="mt-5 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">The assurance layer for contract-to-cash.</h2><a href="/simulation#ch-9" className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl border border-[#6ef2bd]/30 bg-[#6ef2bd]/10 px-5 text-sm font-semibold text-[#9dffd9] transition hover:bg-[#6ef2bd]/16">See the roadmap in the simulation <ArrowRight className="size-4" /></a></div><div><p className="text-xl leading-8 text-white/66">Today, we begin with technical payment milestones. Over time, ClearMilestone can make every complex B2B contract an executable financial workflow.</p><div className="mt-10 grid gap-4 sm:grid-cols-2">{[[CircleDollarSign, 'Cash visibility', 'See contracted value that is ready, at risk or blocked.'], [Globe2, 'Cross-border by design', 'Reconcile multilingual contracts and evidence across markets.'], [Layers3, 'Sector intelligence', 'Build repeatable obligation templates for project industries.'], [ShieldCheck, 'Trusted downstream data', 'Support future insurance, factoring and payment partnerships.']].map(([Icon, title, body]) => { const VisionIcon = Icon as typeof ShieldCheck; return <article className="rounded-xl border border-white/10 bg-white/4 p-5" key={title as string}><VisionIcon className="size-5 text-[#6ef2bd]" /><h3 className="mt-5 text-sm font-semibold">{title as string}</h3><p className="mt-2 text-xs leading-5 text-white/46">{body as string}</p></article>; })}</div></div></div></div></section>

      <section id="design-partner" className="bg-[#f5f3ec] px-5 py-24 sm:px-8 sm:py-32"><div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[.8fr_1.2fr]"><div><p className="eyebrow">Help shape the product</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.045em] text-[#102d26] sm:text-5xl">Does payment evidence slow your projects down?</h2><p className="mt-5 text-lg leading-8 text-[#526660]">We are looking for CFOs, finance leaders, project controllers and commercial project managers for 20-minute research conversations.</p><div className="mt-8 space-y-3">{['Share one real workflow—no sales pitch', 'Influence the first product scope', 'Option to join a document-based pilot'].map((item) => <div className="flex items-center gap-3 text-sm text-[#38564e]" key={item}><span className="grid size-6 place-items-center rounded-full bg-[#dcefe6] text-[#157654]"><Check className="size-3.5" /></span>{item}</div>)}</div></div>
          <DesignPartnerForm />
        </div></section>

      <footer className="border-t border-white/8 bg-[#071513] px-5 py-10 text-white sm:px-8"><div className="mx-auto flex max-w-7xl flex-col gap-5 text-xs text-white/42 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2.5 text-white/74"><Layers3 className="size-4 text-[#6ef2bd]" /><span className="font-semibold">ClearMilestone</span></div><p>Making milestone invoices provably ready.</p><p>Karlsruhe, Germany · 2026</p></div></footer>
    </main>
  );
}
