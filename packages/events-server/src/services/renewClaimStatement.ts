import type { OutboxStatement } from "../interfaces/OutboxStatement.ts";
import type { ClaimReference } from "../interfaces/ClaimReference.ts";

/**
 * Confirms right before a delivery that the claim is still the latest and
 * its lease has not run out, and extends the lease. Returns a row only
 * then; without it the replica must not deliver, since another one may
 * already have claimed the message again.
 */
export function renewClaimStatement(table: string, claim: ClaimReference, leaseMs: number): OutboxStatement {
  return {
    text: `update ${table}
set locked_until = now() + $4::double precision * interval '1 millisecond'
where tenant_id = $1 and id = $2 and attempts = $3::integer and status = 'pending' and locked_until > now()
returning id`,
    values: [claim.tenantId, claim.id, claim.attempts, leaseMs],
  };
}
