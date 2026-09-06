import { getChatGPTUser } from '@/app/chatgpt-auth';

export async function requireApiUser() {
  const user = await getChatGPTUser();
  if (!user) return { user: null, response: Response.json({ error: 'Authentication required' }, { status: 401 }) };
  return { user, response: null };
}

export function cleanString(value: unknown, max = 240): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function safeFilename(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'document';
}

export async function ownedProject(projectId: string, userId: string) {
  const { getDatabase } = await import('@/db');
  const row = await getDatabase()
    .prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?')
    .bind(projectId, userId)
    .first<Record<string, unknown>>();
  return row;
}
