import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";
import type { IClaimReference } from "../interfaces/IClaimReference.ts";

/**
 * Records that a claimed message was delivered, only while the claim is
 * the latest (`attempts` unchanged, still `pending`): a replica whose
 * lease ran out never overwrites the outcome of a newer claim.
 */
export function markProcessedStatement(table: string, claim: IClaimReference): IOutboxStatement {
  return {
    text: `update ${table}
set status = 'processed', processed_at = now(), locked_until = null, last_error = null
where tenant_id = $1 and id = $2 and attempts = $3::integer and status = 'pending'`,
    values: [claim.tenantId, claim.id, claim.attempts],
  };
}
