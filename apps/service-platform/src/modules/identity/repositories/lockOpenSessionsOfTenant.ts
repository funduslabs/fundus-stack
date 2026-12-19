import { and, eq, isNull, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IOpenOfTenant } from "../interfaces/IOpenOfTenant.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds the sessions of the transaction's tenant that are not revoked and
 * were created up to a moment, and locks them until the transaction ends.
 *
 * @param transaction - The transaction of the tenant that holds the locks.
 * @param input - The latest creation time to match.
 * @returns The open sessions, expired ones included, empty when there are none.
 */
export async function lockOpenSessionsOfTenant(
  transaction: ITenantTransaction,
  input: IOpenOfTenant,
): Promise<ISession[]> {
  return transaction.database
    .select()
    .from(identitySession)
    .where(
      and(
        eq(identitySession.tenantId, transaction.tenantId),
        isNull(identitySession.revokedAt),
        lte(identitySession.createdAt, input.createdUntil),
      ),
    )
    .for("update");
}
