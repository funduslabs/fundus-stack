import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";

/**
 * Reserves the relationship writes and deletes of one tenant that no
 * replica has claimed yet, for `reservationMs` from now: no batch of the
 * dispatcher claims them meanwhile, but `claimTenantRelationshipsStatement`
 * with `reserved` does. A reserved message keeps `attempts` at 0, which
 * tells it apart from a claimed one; once the reservation ends, it is due
 * like any other.
 *
 * @param table - The name of the outbox table.
 * @param tenantId - The tenant whose relationship messages are reserved.
 * @param reservationMs - How long the reservation lasts, in milliseconds.
 * @returns The SQL statement with its values.
 */
export function reserveTenantRelationshipsStatement(
  table: string,
  tenantId: string,
  reservationMs: number,
): IOutboxStatement {
  return {
    text: `update ${table}
set locked_until = now() + $2::double precision * interval '1 millisecond'
where tenant_id = $1 and status = 'pending' and attempts = 0
  and payload->>'kind' in ('relationshipWrite', 'relationshipDelete')
  and (locked_until is null or locked_until < now())`,
    values: [tenantId, reservationMs],
  };
}
