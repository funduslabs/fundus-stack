import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenOfTenantInput } from "../interfaces/OpenOfTenantInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds the credentials of the transaction's tenant that are not revoked
 * and were created up to a moment, and locks them until the transaction
 * ends.
 */
export function lockOpenCredentialsOfTenant(
  transaction: TenantTransaction,
  input: OpenOfTenantInput,
): Promise<ServiceAccountCredential[]> {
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
