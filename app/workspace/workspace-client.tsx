'use client';

import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDashed,
  Download,
  FileArchive,
  FileCheck2,
  FileText,
  FolderKanban,
  Layers3,
  Loader2,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';

type ProjectSummary = {
  id: string;
  name: string;
  counterparty: string;
  contract_value: string;
  status: string;
  milestone_count: number;
  requirement_count: number;
  reviewed_count: number;
};

type Milestone = {
  id: string;
  title: string;
  amount: string;
  due_date: string;
  source_quote: string;
};

type Requirement = {
  id: string;
  milestone_id: string;
  label: string;
  owner: string;
  status: 'missing' | 'uploaded' | 'reviewed' | 'blocked';
  source_quote: string;
};

type Evidence = {
  id: string;
  requirement_id: string;
  name: string;
  size: number;
  note: string;
};

type ProjectDetail = {
  project: ProjectSummary;
  documents: Array<{ id: string; name: string; kind: string; size: number }>;
  milestones: Milestone[];
  requirements: Requirement[];
  evidence: Evidence[];
};

type WorkspaceClientProps = { user: { displayName: string; email: string } };

declare global {
  interface Document {
    modelContext?: {
      registerTool: (tool: Record<string, unknown>, options?: { signal?: AbortSignal }) => void | Promise<void>;
    };
  }
}

const phases = [
  ['Now', 'Milestone readiness', 'Contract, evidence, review and export'],
  ['Next', 'Team workflow', 'Assignments, reminders and approvals'],
  ['Later', 'System integrations', 'ERP, DMS and contract repositories'],
  ['Vision', 'Contract-to-cash assurance', 'Risk intelligence and financing partners'],
] as const;

export function WorkspaceClient({ user }: WorkspaceClientProps) {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [detail, setDetail] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [counterparty, setCounterparty] = useState('');
  const [contractValue, setContractValue] = useState('');
  const [contractFile, setContractFile] = useState<File | null>(null);
  const [contractText, setContractText] = useState('');
  const mounted = useRef(true);

  const loadProjects = useCallback(async (preferredId?: string) => {
    const response = await fetch('/api/projects', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load your projects.');
    const payload = await response.json() as { projects: ProjectSummary[] };
    if (!mounted.current) return;
    setProjects(payload.projects);
    setSelectedId((current) => preferredId || current || payload.projects[0]?.id || '');
  }, []);

  const loadDetail = useCallback(async (projectId: string) => {
    if (!projectId) {
      setDetail(null);
      return;
    }
    const response = await fetch(`/api/projects/${projectId}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load this project.');
    const payload = await response.json() as ProjectDetail;
    if (mounted.current) setDetail(payload);
  }, []);

  useEffect(() => {
    mounted.current = true;
    void loadProjects().catch((reason) => setError(reason.message)).finally(() => setLoading(false));
    return () => { mounted.current = false; };
  }, [loadProjects]);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    void loadDetail(selectedId).catch((reason) => setError(reason.message)).finally(() => setLoading(false));
  }, [loadDetail, selectedId]);

  const createDemo = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'demo' }) });
      if (!response.ok) throw new Error('Could not create the guided demo.');
      const payload = await response.json() as { id: string };
      await loadProjects(payload.id);
      await loadDetail(payload.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }, [loadDetail, loadProjects]);

  useEffect(() => {
    const context = document.modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    try {
      void Promise.resolve(context.registerTool({
        name: 'create_guided_milestone_demo',
        title: 'Create guided milestone demo',
        description: 'Create and open a sample milestone-payment project in the visible ClearMilestone workspace.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: false, untrustedContentHint: false },
        execute: async () => {
          await createDemo();
          return { status: 'created', view: 'milestone-readiness-workspace' };
        },
      }, { signal: lifecycle.signal })).catch(() => undefined);
    } catch {
      // WebMCP is optional in browsers that do not support the proposed API.
    }
    return () => lifecycle.abort();
  }, [createDemo]);

  const readiness = useMemo(() => {
    const requirements = detail?.requirements ?? [];
    const reviewed = requirements.filter((item) => item.status === 'reviewed').length;
    return { reviewed, total: requirements.length, percent: requirements.length ? Math.round((reviewed / requirements.length) * 100) : 0 };
  }, [detail]);

  async function createProject(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      let extractedText = contractText.trim();
      if (contractFile && !extractedText) extractedText = await extractFileText(contractFile);
      if (!contractFile && !extractedText) throw new Error('Choose a contract or paste the relevant payment clause.');
      if (!extractedText) throw new Error('No readable text was found. Paste the relevant milestone clause below the upload field.');

      const createResponse = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, counterparty, contractValue }),
      });
      if (!createResponse.ok) throw new Error('Could not create the project.');
      const created = await createResponse.json() as { id: string };

      const uploadFile = contractFile ?? new File([extractedText], 'pasted-payment-clause.txt', { type: 'text/plain' });
      const uploadResponse = await fetch(`/api/projects/${created.id}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: await serializeFile(uploadFile), extractedText }),
      });
      if (!uploadResponse.ok) {
        const payload = await uploadResponse.json().catch(() => ({})) as { error?: string };
        throw new Error(payload.error || 'The contract could not be processed.');
      }
      setName(''); setCounterparty(''); setContractValue(''); setContractFile(null); setContractText(''); setShowNew(false);
      await loadProjects(created.id);
      await loadDetail(created.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  async function updateRequirement(requirement: Requirement, status: Requirement['status']) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/requirements/${requirement.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Could not update the review status.');
      await Promise.all([loadDetail(selectedId), loadProjects(selectedId)]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  async function uploadEvidence(requirement: Requirement, file: File | null) {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/requirements/${requirement.id}/evidence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: await serializeFile(file) }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(payload.error || 'Could not upload this evidence.');
      }
      await Promise.all([loadDetail(selectedId), loadProjects(selectedId)]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#eef1eb] text-[#102d26]">
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#071513]/95 text-white backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-4 px-4 sm:px-6">
          <a href="/" className="flex items-center gap-3" aria-label="Back to ClearMilestone home">
            <span className="grid size-9 place-items-center rounded-xl border border-[#6ef2bd]/25 bg-[#6ef2bd]/10 text-[#6ef2bd]"><Layers3 className="size-4" /></span>
            <span className="font-semibold tracking-[-.02em]">ClearMilestone</span>
          </a>
          <Badge className="border-[#6ef2bd]/20 bg-[#6ef2bd]/10 text-[#9dffd9] hover:bg-[#6ef2bd]/10">Working prototype</Badge>
          <div className="ml-auto hidden text-right sm:block"><p className="text-xs font-medium text-white/80">{user.displayName}</p><p className="text-[10px] text-white/40">{user.email}</p></div>
          <a href="/signout-with-chatgpt?return_to=/" className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/62 transition hover:bg-white/5 hover:text-white">Sign out</a>
        </div>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1500px] lg:grid-cols-[260px_minmax(0,1fr)_280px]">
        <aside className="border-b border-[#173a31]/10 bg-[#f7f8f4] p-4 lg:border-b-0 lg:border-r lg:p-5">
          <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#6b7d77]">Projects</p><Button size="icon-sm" variant="ghost" onClick={() => setShowNew(true)} aria-label="New project"><Plus /></Button></div>
          <div className="mt-3 flex gap-2 overflow-x-auto lg:block lg:space-y-2">
            {projects.map((project) => {
              const percent = project.requirement_count ? Math.round((project.reviewed_count / project.requirement_count) * 100) : 0;
              return <button key={project.id} onClick={() => setSelectedId(project.id)} className={`min-w-56 rounded-xl border p-3 text-left transition lg:w-full ${selectedId === project.id ? 'border-[#1b8d67]/25 bg-[#e4f4eb] shadow-sm' : 'border-transparent hover:border-[#173a31]/8 hover:bg-white'}`}><div className="flex items-start gap-3"><span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-white text-[#177a58] shadow-sm"><FolderKanban className="size-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{project.name}</span><span className="mt-1 block truncate text-[11px] text-[#71827d]">{project.counterparty || 'No counterparty set'}</span><span className="mt-2 flex items-center gap-2 text-[10px] text-[#71827d]"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#d5ddd8]"><span className="block h-full bg-[#1a976c]" style={{ width: `${percent}%` }} /></span>{percent}%</span></span></div></button>;
            })}
          </div>
          <Button variant="outline" className="mt-4 w-full border-dashed bg-transparent" onClick={() => setShowNew(true)}><Plus /> New contract</Button>
          <div className="mt-6 rounded-xl border border-[#173a31]/10 bg-white/65 p-3 text-[11px] leading-5 text-[#5f726b]"><div className="flex items-center gap-2 font-semibold text-[#294b41]"><LockKeyhole className="size-3.5 text-[#16825e]" /> Private pilot workspace</div><p className="mt-1.5">Each signed-in tester sees only their own projects and files.</p></div>
        </aside>

        <section className="min-w-0 p-4 sm:p-6 lg:p-8">
          {error && <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-[#c6523d]/20 bg-[#fff3ef] p-4 text-sm text-[#8c3626]"><AlertCircle className="mt-0.5 size-4 shrink-0" />{error}<button className="ml-auto text-xs underline" onClick={() => setError('')}>Dismiss</button></div>}
          {(showNew || (!loading && projects.length === 0)) ? (
            <NewProjectForm
              busy={busy}
              name={name}
              counterparty={counterparty}
              contractValue={contractValue}
              contractText={contractText}
              contractFile={contractFile}
              setName={setName}
              setCounterparty={setCounterparty}
              setContractValue={setContractValue}
              setContractText={setContractText}
              setContractFile={setContractFile}
              onSubmit={createProject}
              onCancel={projects.length ? () => setShowNew(false) : undefined}
              onDemo={createDemo}
            />
          ) : loading && !detail ? (
            <div className="grid min-h-[60vh] place-items-center"><Loader2 className="size-6 animate-spin text-[#19825f]" /></div>
          ) : detail ? (
            <ProjectWorkspace detail={detail} readiness={readiness} busy={busy} onStatus={updateRequirement} onUpload={uploadEvidence} />
          ) : null}
        </section>

        <aside className="border-t border-[#173a31]/10 bg-[#f7f8f4] p-5 lg:border-l lg:border-t-0 lg:p-6">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#6b7d77]">Product roadmap</p>
          <div className="mt-5 space-y-0">
            {phases.map(([label, title, body], index) => <div key={label} className="relative grid grid-cols-[28px_1fr] gap-3 pb-7 last:pb-0"><div className="relative flex justify-center"><span className={`relative z-10 mt-0.5 grid size-6 place-items-center rounded-full ${index === 0 ? 'bg-[#153b31] text-[#6ef2bd]' : 'border border-[#bfcac5] bg-[#f7f8f4] text-[#879791]'}`}>{index === 0 ? <Check className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}</span>{index < phases.length - 1 && <span className="absolute bottom-0 top-6 w-px bg-[#d4ddd8]" />}</div><div><p className={`text-[10px] font-semibold uppercase tracking-[.12em] ${index === 0 ? 'text-[#16825e]' : 'text-[#8a9894]'}`}>{label}</p><h3 className="mt-1 text-sm font-semibold">{title}</h3><p className="mt-1 text-xs leading-5 text-[#6b7d77]">{body}</p></div></div>)}
          </div>
          <div className="mt-8 rounded-xl bg-[#102d26] p-4 text-white"><ShieldCheck className="size-5 text-[#6ef2bd]" /><p className="mt-4 text-sm font-semibold">Prototype boundary</p><p className="mt-2 text-xs leading-5 text-white/55">ClearMilestone assesses evidence completeness. A human must verify each item. It does not provide legal advice or guarantee payment.</p></div>
        </aside>
      </div>
    </main>
  );
}

function NewProjectForm(props: {
  busy: boolean;
  name: string; counterparty: string; contractValue: string; contractText: string; contractFile: File | null;
  setName: (value: string) => void; setCounterparty: (value: string) => void; setContractValue: (value: string) => void; setContractText: (value: string) => void; setContractFile: (value: File | null) => void;
  onSubmit: (event: React.FormEvent) => void; onCancel?: () => void; onDemo: () => void;
}) {
  return <div className="mx-auto max-w-3xl py-4 sm:py-10"><a href="/" className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-[#597068] hover:text-[#153b31]"><ArrowLeft className="size-3.5" /> Back to the website</a><div className="rounded-[1.4rem] border border-[#173a31]/10 bg-white p-6 shadow-[0_22px_70px_rgba(25,54,46,.07)] sm:p-9"><div className="flex items-start gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e3f7ed] text-[#167957]"><FileText className="size-5" /></span><div><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#17805d]">New readiness review</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Start with one real contract</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#61736e]">Upload a PDF, DOCX or text file. The prototype reads its payment clauses, proposes milestones and creates the evidence checklist for human review.</p></div></div>
    <form className="mt-8 space-y-6" onSubmit={props.onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2"><label className="workspace-label sm:col-span-2">Project name<Input required value={props.name} onChange={(event) => props.setName(event.target.value)} placeholder="e.g. Packaging line — Rotterdam" className="workspace-input" /></label><label className="workspace-label">Customer / counterparty<Input value={props.counterparty} onChange={(event) => props.setCounterparty(event.target.value)} placeholder="Customer company" className="workspace-input" /></label><label className="workspace-label">Contract value<Input value={props.contractValue} onChange={(event) => props.setContractValue(event.target.value)} placeholder="e.g. €1,000,000" className="workspace-input" /></label></div>
      <label className="block rounded-xl border border-dashed border-[#1d795d]/30 bg-[#f3faf6] p-5 text-center transition hover:border-[#1d795d]/50"><Upload className="mx-auto size-5 text-[#16825e]" /><span className="mt-2 block text-sm font-semibold">{props.contractFile ? props.contractFile.name : 'Choose the contract document'}</span><span className="mt-1 block text-xs text-[#72837d]">PDF, DOCX or text · up to 8 MB</span><input className="sr-only" type="file" accept=".pdf,.docx,.txt,.md,.csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={(event) => props.setContractFile(event.target.files?.[0] ?? null)} /></label>
      <div className="relative"><div className="absolute inset-x-0 top-3 border-t border-[#173a31]/8" /><span className="relative mx-auto block w-fit bg-white px-3 text-[10px] font-semibold uppercase tracking-[.12em] text-[#8a9994]">or paste the payment clause</span></div>
      <label className="workspace-label">Contract text<Textarea value={props.contractText} onChange={(event) => props.setContractText(event.target.value)} className="mt-2 min-h-36 bg-[#fbfaf6]" placeholder="Example: 30% of the contract value becomes invoiceable after successful factory acceptance and receipt of a customer-signed FAT protocol…" /></label>
      <div className="rounded-xl border border-[#d8b35b]/20 bg-[#fff9e9] p-4 text-xs leading-5 text-[#72571b]"><strong>Before uploading:</strong> Use documents you are authorized to share. This prototype stores files in your signed-in workspace and does not use them to train a shared model.</div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">{props.onCancel ? <Button type="button" variant="ghost" onClick={props.onCancel}>Cancel</Button> : <Button type="button" variant="ghost" onClick={props.onDemo} disabled={props.busy}>Use guided demo</Button>}<Button type="submit" disabled={props.busy} className="bg-[#153b31] text-white hover:bg-[#1d5546]">{props.busy ? <Loader2 className="animate-spin" /> : <FileCheck2 />} Extract milestones <ChevronRight /></Button></div>
    </form></div></div>;
}

function ProjectWorkspace({ detail, readiness, busy, onStatus, onUpload }: {
  detail: ProjectDetail;
  readiness: { reviewed: number; total: number; percent: number };
  busy: boolean;
  onStatus: (requirement: Requirement, status: Requirement['status']) => void;
  onUpload: (requirement: Requirement, file: File | null) => void;
}) {
  const readyMilestones = detail.milestones.filter((milestone) => {
    const requirements = detail.requirements.filter((item) => item.milestone_id === milestone.id);
    return requirements.length > 0 && requirements.every((item) => item.status === 'reviewed');
  }).length;
  return <div className="space-y-6"><div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#16825e]">Payment-readiness workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">{detail.project.name}</h1><p className="mt-2 text-sm text-[#687b74]">{detail.project.counterparty || 'Counterparty not set'} {detail.project.contract_value ? `· ${detail.project.contract_value}` : ''}</p></div><div className="flex flex-wrap gap-2"><a href={`/api/projects/${detail.project.id}/export`} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#173a31]/12 bg-white px-4 text-sm font-medium shadow-xs transition hover:bg-[#f5f7f3]"><Download className="size-4" /> Export readiness manifest</a></div></div>
    <div className="grid gap-3 sm:grid-cols-3"><Metric label="Overall readiness" value={`${readiness.percent}%`} supporting={`${readiness.reviewed} of ${readiness.total} checks verified`} accent /><Metric label="Payment milestones" value={String(detail.milestones.length)} supporting={`${readyMilestones} ready to invoice`} /><Metric label="Documents stored" value={String(detail.documents.length + detail.evidence.length)} supporting={`${detail.evidence.length} evidence files`} /></div>
    <section className="rounded-[1.25rem] border border-[#173a31]/10 bg-white p-5 shadow-[0_16px_45px_rgba(25,54,46,.05)] sm:p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.12em] text-[#72827d]">Readiness decision</p><h2 className="mt-1 text-lg font-semibold">{readiness.percent === 100 ? 'All evidence has been reviewed' : readiness.percent >= 60 ? 'Review is progressing' : 'Evidence is still incomplete'}</h2></div><span className={`grid size-11 place-items-center rounded-full ${readiness.percent === 100 ? 'bg-[#dff6e9] text-[#137a55]' : 'bg-[#fff3df] text-[#b26a1c]'}`}>{readiness.percent === 100 ? <CheckCircle2 className="size-5" /> : <CircleDashed className="size-5" />}</span></div><Progress value={readiness.percent} className="mt-5 h-2 bg-[#e3e9e5] [&_[data-slot=progress-indicator]]:bg-[#1a9168]" /><p className="mt-3 text-xs leading-5 text-[#6b7c76]">Uploaded evidence remains pending until a person marks it reviewed. The export records every current status and source clause.</p></section>
    <div className="space-y-5">{detail.milestones.map((milestone, milestoneIndex) => {
      const requirements = detail.requirements.filter((item) => item.milestone_id === milestone.id);
      const milestoneReady = requirements.length > 0 && requirements.every((item) => item.status === 'reviewed');
      return <section key={milestone.id} className="overflow-hidden rounded-[1.25rem] border border-[#173a31]/10 bg-white shadow-[0_16px_45px_rgba(25,54,46,.04)]"><header className="flex flex-col gap-4 border-b border-[#173a31]/8 bg-[#fbfcf8] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div className="flex items-start gap-3"><span className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold ${milestoneReady ? 'bg-[#dcf3e7] text-[#137a55]' : 'bg-[#edf0ec] text-[#70817b]'}`}>{milestoneReady ? <Check className="size-4" /> : milestoneIndex + 1}</span><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{milestone.title}</h2>{milestone.amount && <Badge variant="outline" className="border-[#177d5c]/20 bg-[#e8f6ef] text-[#176d52]">{milestone.amount}</Badge>}</div>{milestone.due_date && <p className="mt-1 text-xs text-[#71827c]">Due: {milestone.due_date}</p>}</div></div><Badge variant="outline" className={milestoneReady ? 'border-[#1d8d65]/20 bg-[#e7f6ee] text-[#177454]' : 'border-[#c37d24]/20 bg-[#fff5e6] text-[#9b5e17]'}>{milestoneReady ? 'Invoice-ready' : `${requirements.filter((item) => item.status === 'reviewed').length}/${requirements.length} verified`}</Badge></header>
        <div className="p-5 sm:p-6"><details className="mb-5 rounded-lg border border-[#173a31]/8 bg-[#f7f8f4] p-3 text-xs text-[#5f716b]"><summary className="cursor-pointer font-semibold text-[#294a40]">Source clause</summary><p className="mt-2 whitespace-pre-wrap leading-5">{milestone.source_quote || 'No source quote available.'}</p></details><div className="space-y-3">{requirements.map((requirement) => { const files = detail.evidence.filter((item) => item.requirement_id === requirement.id); return <article key={requirement.id} className="rounded-xl border border-[#173a31]/10 p-4"><div className="flex flex-col gap-4 lg:flex-row lg:items-start"><StatusIcon status={requirement.status} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{requirement.label}</h3><StatusBadge status={requirement.status} /></div><p className="mt-1 text-xs text-[#71817c]">Owner: {requirement.owner}</p>{files.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{files.map((file) => <a key={file.id} href={`/api/evidence/${file.id}/download`} className="inline-flex items-center gap-2 rounded-lg bg-[#eef4f0] px-3 py-2 text-xs font-medium text-[#31574b] hover:bg-[#e4efe9]"><FileArchive className="size-3.5" />{file.name}</a>)}</div>}</div><div className="flex shrink-0 flex-wrap gap-2"><label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#173a31]/12 bg-white px-3 text-xs font-medium transition hover:bg-[#f5f7f3]"><Upload className="size-3.5" /> Upload evidence<input type="file" className="sr-only" disabled={busy} onChange={(event) => { void onUpload(requirement, event.target.files?.[0] ?? null); event.target.value = ''; }} /></label>{requirement.status !== 'reviewed' ? <Button size="sm" disabled={busy || files.length === 0} onClick={() => onStatus(requirement, 'reviewed')} className="bg-[#153b31] text-white hover:bg-[#1d5546]"><Check /> Mark reviewed</Button> : <Button size="sm" variant="outline" disabled={busy} onClick={() => onStatus(requirement, 'uploaded')}>Reopen</Button>}</div></div></article>; })}</div></div></section>;
    })}</div>
  </div>;
}

function Metric({ label, value, supporting, accent = false }: { label: string; value: string; supporting: string; accent?: boolean }) {
  return <div className={`rounded-xl border p-4 ${accent ? 'border-[#17815e]/15 bg-[#e4f3eb]' : 'border-[#173a31]/10 bg-white'}`}><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#71817c]">{label}</p><p className="mt-2 text-2xl font-semibold tracking-[-.04em]">{value}</p><p className="mt-1 text-xs text-[#6b7c76]">{supporting}</p></div>;
}

function StatusIcon({ status }: { status: Requirement['status'] }) {
  const classes = status === 'reviewed' ? 'bg-[#ddf5e8] text-[#137a55]' : status === 'uploaded' ? 'bg-[#e7efff] text-[#355fa8]' : status === 'blocked' ? 'bg-[#ffe9e3] text-[#aa4734]' : 'bg-[#f0f1ed] text-[#7b8984]';
  return <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${classes}`}>{status === 'reviewed' ? <CheckCircle2 className="size-4" /> : status === 'uploaded' ? <FileCheck2 className="size-4" /> : status === 'blocked' ? <AlertCircle className="size-4" /> : <CircleDashed className="size-4" />}</span>;
}

function StatusBadge({ status }: { status: Requirement['status'] }) {
  const label = status === 'reviewed' ? 'Reviewed' : status === 'uploaded' ? 'Pending review' : status === 'blocked' ? 'Blocked' : 'Missing';
  return <Badge variant="outline" className="text-[10px] font-medium capitalize">{label}</Badge>;
}

async function extractFileText(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension === 'pdf' || file.type === 'application/pdf') {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages: string[] = [];
    for (let index = 1; index <= pdf.numPages; index += 1) {
      const page = await pdf.getPage(index);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => 'str' in item ? item.str : '').join(' '));
    }
    return pages.join('\n');
  }
  if (extension === 'docx' || file.type.includes('wordprocessingml')) {
    const mammoth = await import('mammoth/mammoth.browser');
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value;
  }
  return file.text();
}

async function serializeFile(file: File): Promise<{ name: string; type: string; base64: string }> {
  if (file.size > 8 * 1024 * 1024) throw new Error('The prototype accepts files up to 8 MB.');
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read this file.'));
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.readAsDataURL(file);
  });
  return { name: file.name, type: file.type || 'application/octet-stream', base64 };
}
