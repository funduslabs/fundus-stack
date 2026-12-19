import { and, eq, gt } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IPendingAuthorization } from "../interfaces/IPendingAuthorization.ts";
import type { ILockSessionAuthorizationArgs } from "../interfaces/ILockSessionAuthorizationArgs.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Reads an unexpired authorization the session made and locks it until
 * the end of the transaction.
 *
 * @param transaction - The transaction of the tenant that holds the lock.
 * @param input - The id of the authorization and the session that must have made it.
 * @returns The authorization, or `undefined` when it expired or the session did not make it.
 */
export async function lockSessionAuthorization(
  transaction: ITenantTransaction,
  input: ILockSessionAuthorizationArgs,
): Promise<IPendingAuthorization | undefined> {
  const [authorization] = await transaction.database
    .select()
    .from(oauthAuthorization)
    .where(
      and(
        eq(oauthAuthorization.tenantId, transaction.tenantId),
        eq(oauthAuthorization.id, input.authorizationId),
        eq(oauthAuthorization.sessionId, input.sessionId),
        gt(oauthAuthorization.expiresAt, new Date()),
      ),
    )
    .for("update")
    .limit(1);
  return authorization;
}
