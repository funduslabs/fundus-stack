import { and, eq, gt } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { PendingAuthorization } from "../interfaces/PendingAuthorization.ts";
import type { SessionAuthorizationInput } from "../interfaces/SessionAuthorizationInput.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Reads an unexpired authorization the session made and locks it until
 * the end of the transaction.
 */
export async function lockSessionAuthorization(
  transaction: TenantTransaction,
  input: SessionAuthorizationInput,
): Promise<PendingAuthorization | undefined> {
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
