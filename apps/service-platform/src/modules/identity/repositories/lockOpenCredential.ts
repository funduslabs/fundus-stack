import { and, eq, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRevokeCredential } from "../interfaces/IRevokeCredential.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds a credential of a service account that is not revoked and locks it
 * until the transaction ends.
 */
export async function lockOpenCredential(
  transaction: ITenantTransaction,
  input: IRevokeCredential,
): Promise<IServiceAccountCredential | undefined> {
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
