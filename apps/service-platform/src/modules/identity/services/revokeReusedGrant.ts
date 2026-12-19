import type { IRevokeReusedGrantArgs } from "../interfaces/IRevokeReusedGrantArgs.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { revokeGrantRows } from "../repositories/revokeGrantRows.ts";
import { revokeTokensOfGrants } from "../repositories/revokeTokensOfGrants.ts";

/**
 * Revokes a grant whose code or refresh token was presented a second time,
 * with every token issued from it, and emits `platform.token.revoked` with
 * `reason: reuse_detected` (RFC 9700 §4.14).
 *
 * @param input - The transaction, the grant, the id of the reused code or token and the actor of the event.
 */
export async function revokeReusedGrant(input: IRevokeReusedGrantArgs): Promise<void> {
  const { transaction, grant } = input;
  const at = new Date();
  const revoked = await revokeGrantRows(transaction, { grantId: grant.id, reason: "reuse_detected", at });
  await revokeTokensOfGrants(transaction, { grantIds: [grant.id], at });
  if (revoked.length === 0) return;
  await emitEvent(transaction, {
    type: "platform.token.revoked",
    actor: input.actor,
    data: {
      tokenId: input.reusedId,
      grantId: grant.id,
      applicationId: grant.applicationId,
      principalType: "user",
      principalId: grant.userId,
      reason: "reuse_detected",
    },
  });
}
