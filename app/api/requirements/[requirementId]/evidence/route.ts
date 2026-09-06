import { getDatabase, getFileStore } from '@/db';
import { requireApiUser, safeFilename } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';
type RouteContext = { params: Promise<{ requirementId: string }> };

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const { requirementId } = await context.params;
  const db = getDatabase();
  const requirement = await db.prepare(`SELECT r.id, r.project_id FROM requirements r
    JOIN projects p ON p.id = r.project_id WHERE r.id = ? AND p.user_id = ?`)
    .bind(requirementId, auth.user.userId).first<{ id: string; project_id: string }>();
  if (!requirement) return Response.json({ error: 'Requirement not found' }, { status: 404 });

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const file = parseEncodedFile(body.file);
  const note = String(body.note ?? '').trim().slice(0, 500);
  if (!file) return Response.json({ error: 'Choose an evidence file' }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return Response.json({ error: 'The prototype accepts files up to 8 MB' }, { status: 400 });

  const evidenceId = crypto.randomUUID();
  const now = Date.now();
  const objectKey = `users/${safeFilename(auth.user.userId)}/${requirement.project_id}/evidence/${evidenceId}-${safeFilename(file.name)}`;
  await getFileStore().put(objectKey, file.bytes, { httpMetadata: { contentType: file.type || 'application/octet-stream' } });
  await db.batch([
    db.prepare(`INSERT INTO evidence
      (id, project_id, requirement_id, user_id, name, object_key, mime_type, size, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(evidenceId, requirement.project_id, requirementId, auth.user.userId, file.name, objectKey, file.type || 'application/octet-stream', file.size, note, now),
    db.prepare("UPDATE requirements SET status = 'uploaded', updated_at = ? WHERE id = ?").bind(now, requirementId),
    db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').bind(now, requirement.project_id),
  ]);
  return Response.json({ evidenceId }, { status: 201 });
}

function parseEncodedFile(value: unknown): { name: string; type: string; size: number; bytes: Uint8Array } | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (typeof record.name !== 'string' || typeof record.base64 !== 'string') return null;
  try {
    const binary = atob(record.base64);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return { name: record.name.slice(0, 240), type: typeof record.type === 'string' ? record.type.slice(0, 120) : '', size: bytes.byteLength, bytes };
  } catch {
    return null;
  }
}
