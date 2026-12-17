import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewServiceAccountCredential } from "../interfaces/NewServiceAccountCredential.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Inserts a credential into the transaction's tenant; `undefined` when
 * another credential of the account that is not revoked has its name.
 */
export async function insertCredential(
  transaction: TenantTransaction,
  input: NewServiceAccountCredential,
): Promise<ServiceAccountCredential | undefined> {
  const [credential] = await transaction.database
    .insert(identityServiceAccountCredential)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return credential;
}
