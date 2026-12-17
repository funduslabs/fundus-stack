import { and, asc, desc, eq, isNull, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CredentialSortField } from "../interfaces/CredentialSortField.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import type { SubjectListQuery } from "../interfaces/SubjectListQuery.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";
import { credentialSortColumns } from "./credentialSortColumns.ts";

/**
 * Reads the credentials of a service account that are not revoked, in the
 * sort order, starting after the cursor (keyset pagination).
 */
export async function listOpenCredentialRows(
  transaction: TenantTransaction,
  input: SubjectListQuery,
): Promise<ServiceAccountCredential[]> {
  const columns = input.sort.map((field) => credentialSortColumns[field.field as CredentialSortField]);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value: field.field === "id" ? input.cursor?.[index] : sql`${input.cursor?.[index]}::timestamptz`,
          })),
        );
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
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}
