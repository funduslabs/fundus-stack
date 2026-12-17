import { and, eq, gt, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Session } from "../interfaces/Session.ts";
import type { SessionTokenHashInput } from "../interfaces/SessionTokenHashInput.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds the session of a cookie token, unless it was revoked or expired.
 */
export async function findActiveSessionByTokenHash(
  transaction: TenantTransaction,
  input: SessionTokenHashInput,
): Promise<Session | undefined> {
  const [session] = await transaction.database
    .select()
    .from(identitySession)
    .where(
      and(
        eq(identitySession.tenantId, transaction.tenantId),
        eq(identitySession.tokenHash, input.tokenHash),
        isNull(identitySession.revokedAt),
        gt(identitySession.expiresAt, input.at),
      ),
    )
    .limit(1);
  return session;
}
