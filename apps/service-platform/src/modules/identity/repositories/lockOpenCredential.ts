import { and, eq, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RevokeCredentialInput } from "../interfaces/RevokeCredentialInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds a credential of a service account that is not revoked and locks it
 * until the transaction ends.
 */
export async function lockOpenCredential(
  transaction: TenantTransaction,
  input: RevokeCredentialInput,
): Promise<ServiceAccountCredential | undefined> {
  const [credential] = await transaction.database
    .select()
    .from(identityServiceAccountCredential)
    .where(
      and(
        eq(identityServiceAccountCredential.tenantId, transaction.tenantId),
        eq(identityServiceAccountCredential.id, input.credentialId),
        eq(identityServiceAccountCredential.serviceAccountId, input.serviceAccountId),
        isNull(identityServiceAccountCredential.revokedAt),
      ),
    )
    .limit(1)
    .for("update");
  return credential;
}
