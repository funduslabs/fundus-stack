import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenOfTenantInput } from "../interfaces/OpenOfTenantInput.ts";
import type { Session } from "../interfaces/Session.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds the sessions of the transaction's tenant that are not revoked and
 * were created up to a moment, and locks them until the transaction ends.
 */
export async function lockOpenSessionsOfTenant(
  transaction: TenantTransaction,
  input: OpenOfTenantInput,
): Promise<Session[]> {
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
