import { getDatabase } from '@/db';
import { ownedProject, requireApiUser } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ projectId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const { projectId } = await context.params;
  const project = await ownedProject(projectId, auth.user.userId);
  if (!project) return Response.json({ error: 'Project not found' }, { status: 404 });

  const db = getDatabase();
  const [documents, milestones, requirements, evidence] = await Promise.all([
    db.prepare('SELECT id, kind, name, mime_type, size, created_at FROM documents WHERE project_id = ? ORDER BY created_at DESC').bind(projectId).all(),
    db.prepare('SELECT * FROM milestones WHERE project_id = ? ORDER BY position, created_at').bind(projectId).all(),
    db.prepare('SELECT * FROM requirements WHERE project_id = ? ORDER BY created_at').bind(projectId).all(),
    db.prepare('SELECT id, project_id, requirement_id, name, mime_type, size, note, created_at FROM evidence WHERE project_id = ? ORDER BY created_at DESC').bind(projectId).all(),
  ]);
  return Response.json({ project, documents: documents.results, milestones: milestones.results, requirements: requirements.results, evidence: evidence.results });
}
