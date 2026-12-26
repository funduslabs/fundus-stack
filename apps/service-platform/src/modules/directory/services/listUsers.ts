import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { lookupListVisibility } from "../../../services/lookupListVisibility.ts";
import { readVisibleRows } from "../../../services/readVisibleRows.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserIdsWithRoles } from "../../../repositories/findUserIdsWithRoles.ts";
import type { IListUsersInput } from "../interfaces/IListUsersInput.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { userSortValueOf } from "./userSortValueOf.ts";
import { listUserRows } from "../repositories/listUserRows.ts";
import { userFiltersOf } from "./userFiltersOf.ts";

/**
 * Lists the users of the organization the principal may see (`user#view`,
 * by `lookupListVisibility` and `readVisibleRows`, then SQL with the filters;
 * `filter[role]` keeps users holding one of the roles directly), sorted
 * and paged like every list; by default oldest first.
 *
 * @param context - The context of the request.
 * @param query - The validated query.
 * @returns The page, or why it cannot be read.
 */
export async function listUsers(
  context: IRequestContext,
  query: IListUsersInput,
): Promise<IResult<IListPage<IUser>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const filters = parseFilters(query);
  const permission = { resourceType: "user", permission: "view" } as const;
  const visibility = await lookupListVisibility(context, permission);
  if (!visibility.isOk) return visibility;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const roleIds = filters["role"];
      const holders =
        roleIds === undefined ? undefined : new Set(await findUserIdsWithRoles(transaction, { roleIds }));
      // Without a list of visible ids, the holders are the ids to read; the bulk check filters them.
      const narrowed = (visibleIds: readonly string[] | undefined) =>
        holders === undefined ? visibleIds : (visibleIds ?? [...holders]).filter((id) => holders.has(id));
      return readListPage({
        query,
        sortable: ["displayName", "email", "createdAt", "lastSignInAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastSignInAt"],
        readRows: (request) =>
          readVisibleRows(context, {
            ...permission,
            visibility: visibility.value,
            request,
            readRows: (rowsRequest, visibleIds) =>
              listUserRows(transaction, { ...userFiltersOf(filters, narrowed(visibleIds)), ...rowsRequest }),
            valueOf: userSortValueOf,
          }),
        valueOf: userSortValueOf,
      });
    },
  });
}
