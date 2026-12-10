import type { Queryable } from '../db/index.js';

export async function audit(
  db: Queryable,
  adminId: number | null,
  action: string,
  entityType: string,
  entityId: string | number | null,
  details?: Record<string, unknown>,
) {
  await db.query(
    'INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, details) VALUES ($1, $2, $3, $4, $5)',
    [adminId, action, entityType, entityId === null ? null : String(entityId), details ? JSON.stringify(details) : null],
  );
}
