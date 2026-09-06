import { getDatabase } from '@/db';
import { cleanString } from '@/lib/api-utils';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  if (cleanString(body.website)) return Response.json({ ok: true }, { status: 201 });

  const name = cleanString(body.name, 120);
  const email = cleanString(body.email, 180).toLowerCase();
  const company = cleanString(body.company, 180);
  const role = cleanString(body.role, 160);
  const industry = cleanString(body.industry, 120);
  const paymentBlocker = cleanString(body.paymentBlocker, 1500);
  if (!name || !email || !company || !role || !industry || body.consent !== true) {
    return Response.json({ error: 'Complete the required fields and confirm consent.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Enter a valid work email.' }, { status: 400 });
  }

  await getDatabase().prepare(`INSERT INTO leads
    (id, name, email, company, role, industry, payment_blocker, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(crypto.randomUUID(), name, email, company, role, industry, paymentBlocker, Date.now()).run();
  return Response.json({ ok: true }, { status: 201 });
}
