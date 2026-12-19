import { and, eq, isNull, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IOpenOfTenant } from "../interfaces/IOpenOfTenant.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds the credentials of the transaction's tenant that are not revoked
 * and were created up to a moment, and locks them until the transaction
 * ends.
 *
 * @param transaction - The transaction of the tenant that holds the locks.
 * @param input - The latest creation time to match.
 * @returns The open credentials, empty when there are none.
 */
export function lockOpenCredentialsOfTenant(
  transaction: ITenantTransaction,
  input: IOpenOfTenant,
): Promise<IServiceAccountCredential[]> {
  return transaction.database
    .select()
    .from(identityServiceAccountCredential)
    .where(
      and(
        eq(identityServiceAccountCredential.tenantId, transaction.tenantId),
        isNull(identityServiceAccountCredential.revokedAt),
        lte(identityServiceAccountCredential.createdAt, input.createdUntil),
      ),
    )
    .for("update");
}
