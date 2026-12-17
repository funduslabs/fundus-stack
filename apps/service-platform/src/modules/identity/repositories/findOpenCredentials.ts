import { and, eq, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import type { ServiceAccountOfCredentialInput } from "../interfaces/ServiceAccountOfCredentialInput.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds the credentials of a service account that are not revoked.
 */
export function findOpenCredentials(
  transaction: TenantTransaction,
  input: ServiceAccountOfCredentialInput,
): Promise<ServiceAccountCredential[]> {
  return transaction.database
    .select()
    .from(identityServiceAccountCredential)
    .where(
      and(
        eq(identityServiceAccountCredential.tenantId, transaction.tenantId),
        eq(identityServiceAccountCredential.serviceAccountId, input.serviceAccountId),
        isNull(identityServiceAccountCredential.revokedAt),
      ),
    );
}
