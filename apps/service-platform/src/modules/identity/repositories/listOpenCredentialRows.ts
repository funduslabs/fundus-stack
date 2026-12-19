import { and, asc, desc, eq, isNull, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICredentialSortField } from "../interfaces/ICredentialSortField.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import type { ISubjectListQuery } from "../interfaces/ISubjectListQuery.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";
import { credentialSortColumns } from "./credentialSortColumns.ts";

/**
 * Reads the credentials of a service account that are not revoked, in the
 * sort order, starting after the cursor (keyset pagination).
 */
export async function listOpenCredentialRows(
  transaction: ITenantTransaction,
  input: ISubjectListQuery,
): Promise<IServiceAccountCredential[]> {
  const columns = input.sort.map((field) => credentialSortColumns()[field.field as ICredentialSortField]);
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
