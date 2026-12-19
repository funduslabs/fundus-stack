import type { IResult } from "@fundusstack/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server";
import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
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
 * Lists the users of the organization the principal may see (SpiceDB
 * `LookupResources` on `user#view`, then SQL with the filters;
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
  const visibleIds = await lookupPermittedIds(context, { resourceType: "user", permission: "view" });
  if (!visibleIds.isOk) return visibleIds;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const roleIds = filters["role"];
      const holders =
        roleIds === undefined ? undefined : new Set(await findUserIdsWithRoles(transaction, { roleIds }));
      const userFilters = userFiltersOf(
        filters,
        holders === undefined ? visibleIds.value : visibleIds.value.filter((id) => holders.has(id)),
      );
      return readListPage({
        query,
        sortable: ["displayName", "email", "createdAt", "lastSignInAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastSignInAt"],
        readRows: (request) => listUserRows(transaction, { ...userFilters, ...request }),
        valueOf: userSortValueOf,
      });
    },
  });
}
