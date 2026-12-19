import { and, eq, isNull, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILockOpenCredentialsOfServiceAccountArgs } from "../interfaces/ILockOpenCredentialsOfServiceAccountArgs.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Finds the credentials of a service account that are not revoked and were
 * created up to a moment, and locks them until the transaction ends.
 *
 * @param transaction - The transaction of the tenant that holds the locks.
 * @param input - The service account and the latest creation time to match.
 * @returns The open credentials, empty when there are none.
 */
export function lockOpenCredentialsOfServiceAccount(
  transaction: ITenantTransaction,
  input: ILockOpenCredentialsOfServiceAccountArgs,
): Promise<IServiceAccountCredential[]> {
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
