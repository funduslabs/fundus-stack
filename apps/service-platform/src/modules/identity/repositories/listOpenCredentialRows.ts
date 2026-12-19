import { and, eq, isNull } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import type { ISubjectListQuery } from "../interfaces/ISubjectListQuery.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";
import { credentialSortColumns } from "./credentialSortColumns.ts";

/**
 * Reads the credentials of a service account that are not revoked, in the
 * sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The service account, the sort order, the cursor and the page size.
 * @returns At most one page of credentials.
 */
export async function listOpenCredentialRows(
  transaction: ITenantTransaction,
  input: ISubjectListQuery,
): Promise<IServiceAccountCredential[]> {
  const { after, orderBy } = sortConditionsOf(input, credentialSortColumns(), ["createdAt", "lastUsedAt"]);
  return transaction.database
    .select()
    .from(identityServiceAccountCredential)
    .where(
      and(
        eq(identityServiceAccountCredential.tenantId, transaction.tenantId),
        eq(identityServiceAccountCredential.serviceAccountId, input.subjectId),
        isNull(identityServiceAccountCredential.revokedAt),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
