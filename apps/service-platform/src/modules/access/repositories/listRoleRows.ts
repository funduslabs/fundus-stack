import { and, eq, exists, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleListQuery } from "../interfaces/IRoleListQuery.ts";
import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import { accessRole } from "../../../tables/accessRole.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";
import { roleSortColumns } from "./roleSortColumns.ts";
import { isBuiltInRoleName } from "./isBuiltInRoleName.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt"] as const;

/**
 * Reads the roles of the transaction's tenant that match the filters, in
 * the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the tenant to read.
 * @param input - The filters, the sort order, the cursor and the page size.
 * @returns At most one page of roles.
 */
export async function listRoleRows(
  transaction: ITenantTransaction,
  input: IRoleListQuery,
): Promise<IRoleRow[]> {
  const { after, orderBy } = sortConditionsOf(input, roleSortColumns(), TIMESTAMP_FIELDS);
  return transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), ...filterConditions(transaction, input), after))
    .orderBy(...orderBy)
    .limit(input.limit);
}

/** The conditions of the `filter[…]` parameters. */
function filterConditions(transaction: ITenantTransaction, input: IRoleListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  const builtIn = input.builtIn.filter(isBuiltInRoleName);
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
