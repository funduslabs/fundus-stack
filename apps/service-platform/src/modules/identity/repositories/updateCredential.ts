import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import type { UpdateCredentialInput } from "../interfaces/UpdateCredentialInput.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Changes a credential of the transaction's tenant and returns it as stored.
 */
export async function updateCredential(
  transaction: TenantTransaction,
  input: UpdateCredentialInput,
): Promise<ServiceAccountCredential> {
  const [credential] = await transaction.database
    .update(identityServiceAccountCredential)
    .set(input.changes)
    .where(
      and(
        eq(identityServiceAccountCredential.tenantId, transaction.tenantId),
        eq(identityServiceAccountCredential.id, input.credentialId),
      ),
    )
    .returning();
  if (credential === undefined) throw new Error(`Credential ${input.credentialId} was not found.`);
  return credential;
}
