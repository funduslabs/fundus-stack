import { and, asc, desc, eq, exists, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleListQuery } from "../interfaces/IRoleListQuery.ts";
import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import type { IRoleSortField } from "../interfaces/IRoleSortField.ts";
import { accessRole } from "../../../tables/accessRole.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";
import { roleSortColumns } from "./roleSortColumns.ts";

/**
 * Reads the roles of the transaction's tenant that match the filters, in
 * the sort order, starting after the cursor (keyset pagination).
 */
export async function listRoleRows(
  transaction: ITenantTransaction,
  input: IRoleListQuery,
): Promise<IRoleRow[]> {
  const columns = input.sort.map((field) => roleSortColumns()[field.field as IRoleSortField]);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value:
              field.field === "createdAt"
                ? sql`${input.cursor?.[index]}::timestamptz`
                : input.cursor?.[index],
          })),
        );
  return transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), ...filterConditions(transaction, input), after))
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}

/** The conditions of the `filter[…]` parameters. */
function filterConditions(transaction: ITenantTransaction, input: IRoleListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  const builtIn = input.builtIn.filter((value) => value !== "none") as ("owner" | "admin" | "member")[];
  return [
    input.builtIn.length === 0
      ? undefined
      : (or(
          input.builtIn.includes("none") ? isNull(accessRole.builtIn) : undefined,
          builtIn.length > 0 ? inArray(accessRole.builtIn, builtIn) : undefined,
        ) ?? sql`false`),
    input.permissions.length === 0
      ? undefined
      : or(
          eq(accessRole.builtIn, "owner"),
          exists(
            transaction.database
              .select({ roleId: accessRolePermission.roleId })
              .from(accessRolePermission)
              .where(
                and(
                  eq(accessRolePermission.tenantId, accessRole.tenantId),
                  eq(accessRolePermission.roleId, accessRole.id),
                  inArray(accessRolePermission.permissionId, [...input.permissions]),
                ),
              ),
          ),
        ),
    pattern === undefined ? undefined : ilike(accessRole.name, pattern),
  ];
}
