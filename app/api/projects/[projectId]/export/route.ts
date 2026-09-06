import { getDatabase } from '@/db';
import { ownedProject, requireApiUser, safeFilename } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';
type RouteContext = { params: Promise<{ projectId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const { projectId } = await context.params;
  const project = await ownedProject(projectId, auth.user.userId);
  if (!project) return Response.json({ error: 'Project not found' }, { status: 404 });
  const db = getDatabase();
  const [milestones, requirements, evidence] = await Promise.all([
    db.prepare('SELECT id, title, amount, due_date, source_quote FROM milestones WHERE project_id = ? ORDER BY position').bind(projectId).all(),
    db.prepare('SELECT id, milestone_id, label, owner, status, source_quote FROM requirements WHERE project_id = ? ORDER BY created_at').bind(projectId).all(),
    db.prepare('SELECT id, requirement_id, name, mime_type, size, note, created_at FROM evidence WHERE project_id = ? ORDER BY created_at').bind(projectId).all(),
  ]);
  const reqs = requirements.results as Array<Record<string, unknown>>;
  const reviewed = reqs.filter((item) => item.status === 'reviewed').length;
  const manifest = {
    generatedAt: new Date().toISOString(),
    disclaimer: 'Prototype readiness assessment. Human review is required. This is not legal advice or a guarantee of payment.',
    project,
    readiness: { reviewed, total: reqs.length, percent: reqs.length ? Math.round((reviewed / reqs.length) * 100) : 0 },
    milestones: milestones.results,
    requirements: reqs,
    evidence: evidence.results,
  };
  const filename = safeFilename(String(project.name ?? 'project'));
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}-invoice-readiness-manifest.json"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
