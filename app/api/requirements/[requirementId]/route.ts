import { getDatabase } from '@/db';
import { cleanString, requireApiUser } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';
type RouteContext = { params: Promise<{ requirementId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const { requirementId } = await context.params;
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const db = getDatabase();
  const owned = await db.prepare(`SELECT r.id FROM requirements r
    JOIN projects p ON p.id = r.project_id WHERE r.id = ? AND p.user_id = ?`)
    .bind(requirementId, auth.user.userId).first();
  if (!owned) return Response.json({ error: 'Requirement not found' }, { status: 404 });

  const current = await db.prepare('SELECT label, owner, status FROM requirements WHERE id = ?').bind(requirementId).first<Record<string, string>>();
  const allowed = new Set(['missing', 'uploaded', 'reviewed', 'blocked']);
  const requestedStatus = typeof body.status === 'string' ? body.status : '';
  const status = allowed.has(requestedStatus) ? requestedStatus : current?.status ?? 'missing';
  const label = cleanString(body.label, 300) || current?.label || 'Evidence requirement';
  const owner = cleanString(body.owner, 120) || current?.owner || 'Unassigned';
  await db.prepare('UPDATE requirements SET label = ?, owner = ?, status = ?, updated_at = ? WHERE id = ?')
    .bind(label, owner, status, Date.now(), requirementId).run();
  return Response.json({ ok: true });
}
