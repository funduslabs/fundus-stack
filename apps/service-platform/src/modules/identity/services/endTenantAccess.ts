import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IEndTenantAccessArgs } from "../../../interfaces/IEndTenantAccessArgs.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { databaseClock } from "../../../repositories/databaseClock.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { deleteDelegationRows } from "../repositories/deleteDelegationRows.ts";
import { lockOpenCredentialsOfTenant } from "../repositories/lockOpenCredentialsOfTenant.ts";
import { lockOpenSessionsOfTenant } from "../repositories/lockOpenSessionsOfTenant.ts";
import { revokeServiceAccountTokensOfTenant } from "../repositories/revokeServiceAccountTokensOfTenant.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { endAuthorizations } from "./endAuthorizations.ts";
import { endDelegation } from "./endDelegation.ts";
import { endServiceAccountCredentials } from "./endServiceAccountCredentials.ts";

/**
 * Ends in one transaction everything somebody could still use in the
 * transaction's tenant, each with its `revoked` event and the reason: the
 * browser sessions, the consents, OAuth grants and their tokens, the
 * delegations, and the credentials of the service accounts with their access
 * tokens. What the gateway keeps of them is forgotten before the commit.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The actor and the reason of the events.
 * @returns Nothing, or why something could not be ended.
 */
export async function endTenantAccess(
  transaction: ITenantTransaction,
  input: IEndTenantAccessArgs,
): Promise<IResult<void, IRequestError>> {
  const { actor, reason } = input;
  const open = { createdUntil: databaseClock() };
  for (const session of await lockOpenSessionsOfTenant(transaction, open)) {
    const revoked = await updateSession(transaction, {
      sessionId: session.id,
      changes: { revokedAt: new Date() },
    });
    if (!revoked.isOk) return revoked;
    await emitEvent(transaction, {
      type: "platform.session.revoked",
      actor,
      data: { sessionId: session.id, reason },
    });
  }
  await endAuthorizations({ transaction, reason, actor });
  for (const delegation of await deleteDelegationRows(transaction, {})) {
    await endDelegation(transaction, { delegation, reason, actor });
  }
  const credentials = await lockOpenCredentialsOfTenant(transaction, open);
  const ended = await endServiceAccountCredentials({ transaction, credentials, actor, reason });
  if (!ended.isOk) return ended;
  await revokeServiceAccountTokensOfTenant(transaction, open);
  return ok(undefined);
}
