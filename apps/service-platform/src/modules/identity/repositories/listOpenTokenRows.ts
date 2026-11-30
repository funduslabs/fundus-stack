import { and, asc, desc, eq, isNull, sql, type SQL } from "drizzle-orm";
import { keysetCondition, type TenantTransaction } from "../../../shared/database/index.ts";
import type { SubjectListQuery } from "../interfaces/SubjectListQuery.ts";
import type { Token } from "../interfaces/Token.ts";
import type { TokenSortField } from "../interfaces/TokenSortField.ts";
import { identityToken } from "../tables/identityToken.ts";
import { tokenSortColumns } from "./tokenSortColumns.ts";

/**
 * Reads the tokens of a user or service account that are not revoked
 * (expired ones included), in the sort order, starting after the cursor
 * (keyset pagination).
 */
export async function listOpenTokenRows(
  transaction: TenantTransaction,
  input: SubjectListQuery,
): Promise<Token[]> {
  const columns = input.sort.map((field) => tokenSortColumns[field.field as TokenSortField]);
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
    .from(identityToken)
    .where(
      and(
        eq(identityToken.tenantId, transaction.tenantId),
        eq(identityToken.subjectId, input.subjectId),
        isNull(identityToken.revokedAt),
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
