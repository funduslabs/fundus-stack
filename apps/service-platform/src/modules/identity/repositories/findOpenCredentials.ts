import { and, eq, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import type { IFindOpenCredentialsArgs } from "../interfaces/IFindOpenCredentialsArgs.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds the credentials of a service account that are not revoked.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The service account whose credentials are read.
 * @returns The open credentials, empty when there are none.
 */
export function findOpenCredentials(
  transaction: ITenantTransaction,
  input: IFindOpenCredentialsArgs,
): Promise<IServiceAccountCredential[]> {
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
