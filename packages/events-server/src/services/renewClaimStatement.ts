import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";
import type { IClaimReference } from "../interfaces/IClaimReference.ts";

/**
 * Confirms right before a delivery that the claim is still the latest and
 * its lease has not run out, and extends the lease. Returns a row only
 * then; without it the replica must not deliver, since another one may
 * already have claimed the message again.
 *
 * @param table - The name of the outbox table.
 * @param claim - The message and the claim token the replica holds.
 * @param leaseMs - The new lease length, in milliseconds from now.
 * @returns The SQL statement with its values.
 */
export function renewClaimStatement(
  table: string,
  claim: IClaimReference,
  leaseMs: number,
): IOutboxStatement {
  return {
    text: `update ${table}
set locked_until = now() + $4::double precision * interval '1 millisecond'
where tenant_id = $1 and id = $2 and attempts = $3::integer and status = 'pending' and locked_until > now()
returning id`,
    values: [claim.tenantId, claim.id, claim.attempts, leaseMs],
  };
}
