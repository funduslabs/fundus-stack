import { and, eq, gt, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenSessionInput } from "../interfaces/OpenSessionInput.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Whether a session of the transaction's tenant exists and is neither
 * signed out, revoked nor expired at the given time.
 */
export async function isSessionOpen(
  transaction: TenantTransaction,
  input: OpenSessionInput,
): Promise<boolean> {
  const [session] = await transaction.database
    .select({ id: identitySession.id })
    .from(identitySession)
    .where(
      and(
        eq(identitySession.tenantId, transaction.tenantId),
        eq(identitySession.id, input.sessionId),
        isNull(identitySession.revokedAt),
        gt(identitySession.expiresAt, input.at),
      ),
    )
    .limit(1);
  return session !== undefined;
}
