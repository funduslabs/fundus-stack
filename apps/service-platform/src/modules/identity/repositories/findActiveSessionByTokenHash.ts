import { and, eq, gt, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { IFindActiveSessionByTokenHashArgs } from "../interfaces/IFindActiveSessionByTokenHashArgs.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds the session of a cookie token, unless it was revoked or expired.
 *
 * @param transaction - The transaction of the tenant or operator partition the cookie was issued in.
 * @param input - The hash of the cookie token and the time it must not have expired by.
 * @returns The session, or `undefined` when none is active.
 */
export async function findActiveSessionByTokenHash(
  transaction: ITenantTransaction,
  input: IFindActiveSessionByTokenHashArgs,
): Promise<ISession | undefined> {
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
