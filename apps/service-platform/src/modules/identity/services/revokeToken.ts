import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { RevokeTokenInput } from "../interfaces/RevokeTokenInput.ts";
import { lockOpenToken } from "../repositories/lockOpenToken.ts";
import { updateToken } from "../repositories/updateToken.ts";
import { holderAllows } from "./holderAllows.ts";

/**
 * Revokes one token of a user or service account at once and emits
 * `platform.token.revoked` (reason `revoked`). A token of someone else, one already
 * revoked, and a holder the caller may not manage are `404`.
 */
export async function revokeToken(context: RequestContext, input: RevokeTokenInput): Promise<void> {
  if (!(await holderAllows(context, { holder: input.holder, action: "manage" }))) {
    throw notFoundError("The token");
  }
  await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const token = await lockOpenToken(transaction, { subjectId: input.holder.id, tokenId: input.tokenId });
      if (token === undefined) throw notFoundError("The token");
      await updateToken(transaction, { tokenId: token.id, changes: { revokedAt: new Date() } });
      await emitEvent(transaction, {
        type: "platform.token.revoked",
        actor: principalActorOf(context),
        data: { tokenId: token.id, principalType: input.holder.type, reason: "revoked" },
      });
    },
  });
}
