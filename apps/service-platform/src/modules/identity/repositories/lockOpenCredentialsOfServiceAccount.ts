import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenCredentialsInput } from "../interfaces/OpenCredentialsInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds the credentials of a service account that are not revoked and were
 * created up to a moment, and locks them until the transaction ends.
 */
export function lockOpenCredentialsOfServiceAccount(
  transaction: TenantTransaction,
  input: OpenCredentialsInput,
): Promise<ServiceAccountCredential[]> {
  return transaction.database
    .select()
    .from(identityServiceAccountCredential)
    .where(
      and(
        eq(identityServiceAccountCredential.tenantId, transaction.tenantId),
        eq(identityServiceAccountCredential.serviceAccountId, input.serviceAccountId),
        isNull(identityServiceAccountCredential.revokedAt),
        lte(identityServiceAccountCredential.createdAt, input.createdUntil),
      ),
    )
    .for("update");
}
