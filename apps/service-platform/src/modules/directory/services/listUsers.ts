import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserIdsWithRoles } from "../../../repositories/findUserIdsWithRoles.ts";
import type { ListUsersInput } from "../interfaces/ListUsersInput.ts";
import type { User } from "../../../interfaces/User.ts";
import { userSortValueOf } from "./userSortValueOf.ts";
import { listUserRows } from "../repositories/listUserRows.ts";
import { userFiltersOf } from "./userFiltersOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the users of the organization the principal may see (SpiceDB
 * `LookupResources` on `user#view`, then SQL with the filters;
 * `filter[role]` keeps users holding one of the roles directly), sorted
 * and paged like every list; by default oldest first.
 */
export async function listUsers(context: RequestContext, query: ListUsersInput): Promise<ListPage<User>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const filters = parseFilters(query);
  const visibleIds = orThrowHttpError(
    await lookupPermittedIds(context, { resourceType: "user", permission: "view" }),
  );
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const holders =
        filters["role"] === undefined
          ? undefined
          : new Set(await findUserIdsWithRoles(transaction, { roleIds: filters["role"] }));
      const userFilters = userFiltersOf(
        filters,
        holders === undefined ? visibleIds : visibleIds.filter((id) => holders.has(id)),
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
