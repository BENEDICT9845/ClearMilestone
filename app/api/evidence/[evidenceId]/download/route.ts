import { getDatabase, getFileStore } from '@/db';
import { requireApiUser, safeFilename } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';
type RouteContext = { params: Promise<{ evidenceId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const { evidenceId } = await context.params;
  const row = await getDatabase().prepare(`SELECT e.object_key, e.name, e.mime_type FROM evidence e
    JOIN projects p ON p.id = e.project_id WHERE e.id = ? AND p.user_id = ?`)
    .bind(evidenceId, auth.user.userId).first<{ object_key: string; name: string; mime_type: string }>();
  if (!row) return Response.json({ error: 'Evidence not found' }, { status: 404 });
  const object = await getFileStore().get(row.object_key);
  if (!object) return Response.json({ error: 'Stored file not found' }, { status: 404 });
  return new Response(object.body, {
    headers: {
      'Content-Type': row.mime_type,
      'Content-Disposition': `attachment; filename="${safeFilename(row.name)}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
