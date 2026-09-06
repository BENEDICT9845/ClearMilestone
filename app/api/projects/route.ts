import { getDatabase } from '@/db';
import { cleanString, requireApiUser } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const result = await getDatabase().prepare(`
    SELECT p.*,
      COUNT(DISTINCT m.id) AS milestone_count,
      COUNT(DISTINCT r.id) AS requirement_count,
      SUM(CASE WHEN r.status = 'reviewed' THEN 1 ELSE 0 END) AS reviewed_count
    FROM projects p
    LEFT JOIN milestones m ON m.project_id = p.id
    LEFT JOIN requirements r ON r.project_id = p.id
    WHERE p.user_id = ?
    GROUP BY p.id
    ORDER BY p.updated_at DESC
  `).bind(auth.user.userId).all();
  return Response.json({ projects: result.results });
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const now = Date.now();
  const id = crypto.randomUUID();
  const name = cleanString(body.name) || (body.mode === 'demo' ? 'Packaging line export' : 'Untitled project');
  const counterparty = cleanString(body.counterparty) || (body.mode === 'demo' ? 'NordWerk Foods BV' : '');
  const contractValue = cleanString(body.contractValue, 80) || (body.mode === 'demo' ? '€1,000,000' : '');
  const db = getDatabase();
  await db.prepare(`INSERT INTO projects
    (id, user_id, name, counterparty, contract_value, currency, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'EUR', 'draft', ?, ?)`)
    .bind(id, auth.user.userId, name, counterparty, contractValue, now, now).run();

  if (body.mode === 'demo') {
    const milestoneData = [
      ['Contract signing / advance', '20%', 'Payment: 20% after contract signature.', ['Executed contract or purchase order']],
      ['Factory acceptance', '30%', '30% becomes invoiceable after a successful FAT and customer-signed acceptance protocol.', ['Signed factory acceptance protocol', 'Approved test results']],
      ['Site acceptance', '40%', '40% becomes invoiceable after installation and signed site acceptance.', ['Signed site acceptance protocol', 'Installation completion record']],
      ['Warranty / retention release', '10%', 'The final 10% is released after the warranty period.', ['Warranty expiry confirmation']],
    ] as const;
    const statements: D1PreparedStatement[] = [];
    milestoneData.forEach(([title, amount, quote, requirements], position) => {
      const milestoneId = crypto.randomUUID();
      statements.push(db.prepare(`INSERT INTO milestones
        (id, project_id, title, amount, due_date, source_quote, position, created_at)
        VALUES (?, ?, ?, ?, '', ?, ?, ?)`)
        .bind(milestoneId, id, title, amount, quote, position, now));
      requirements.forEach((label) => statements.push(db.prepare(`INSERT INTO requirements
        (id, project_id, milestone_id, label, owner, status, source_quote, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'Unassigned', 'missing', ?, ?, ?)`)
        .bind(crypto.randomUUID(), id, milestoneId, label, quote, now, now)));
    });
    await db.batch(statements);
  }

  return Response.json({ id }, { status: 201 });
}
