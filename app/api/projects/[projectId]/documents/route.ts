import { getDatabase, getFileStore } from '@/db';
import { ownedProject, requireApiUser, safeFilename } from '@/lib/api-utils';
import { extractMilestones } from '@/lib/milestone-extractor';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ projectId: string }> };

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const { projectId } = await context.params;
  if (!(await ownedProject(projectId, auth.user.userId))) return Response.json({ error: 'Project not found' }, { status: 404 });

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const file = parseEncodedFile(body.file);
  const extractedText = String(body.extractedText ?? '').trim().slice(0, 250_000);
  if (!file) return Response.json({ error: 'Choose a contract document' }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return Response.json({ error: 'The prototype accepts files up to 8 MB' }, { status: 400 });
  if (!extractedText) return Response.json({ error: 'No readable contract text was found. Paste the relevant payment clause and try again.' }, { status: 400 });

  const now = Date.now();
  const documentId = crypto.randomUUID();
  const objectKey = `users/${safeFilename(auth.user.userId)}/${projectId}/contracts/${documentId}-${safeFilename(file.name)}`;
  await getFileStore().put(objectKey, file.bytes, { httpMetadata: { contentType: file.type || 'application/octet-stream' } });

  const db = getDatabase();
  await db.prepare(`INSERT INTO documents
    (id, project_id, user_id, kind, name, object_key, mime_type, size, extracted_text, created_at)
    VALUES (?, ?, ?, 'contract', ?, ?, ?, ?, ?, ?)`)
    .bind(documentId, projectId, auth.user.userId, file.name, objectKey, file.type || 'application/octet-stream', file.size, extractedText, now).run();

  const extracted = extractMilestones(extractedText);
  const statements: D1PreparedStatement[] = [];
  extracted.forEach((milestone, position) => {
    const milestoneId = crypto.randomUUID();
    statements.push(db.prepare(`INSERT INTO milestones
      (id, project_id, title, amount, due_date, source_quote, source_document_id, position, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(milestoneId, projectId, milestone.title, milestone.amount, milestone.dueDate, milestone.sourceQuote, documentId, position, now));
    milestone.requirements.forEach((label) => statements.push(db.prepare(`INSERT INTO requirements
      (id, project_id, milestone_id, label, owner, status, source_quote, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'Unassigned', 'missing', ?, ?, ?)`)
      .bind(crypto.randomUUID(), projectId, milestoneId, label, milestone.sourceQuote, now, now)));
  });
  statements.push(db.prepare('UPDATE projects SET status = ?, updated_at = ? WHERE id = ?').bind('in_review', now, projectId));
  await db.batch(statements);
  return Response.json({ documentId, milestonesCreated: extracted.length }, { status: 201 });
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
