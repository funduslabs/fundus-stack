import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import { lookupPermittedIds } from "../../../shared/authorization/lookupPermittedIds.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { findUserIdsWithRoles } from "../../../repositories/findUserIdsWithRoles.ts";
import type { ListUsersInput } from "../interfaces/ListUsersInput.ts";
import type { User } from "../../../interfaces/User.ts";
import { userSortValueOf } from "../mappers/userSortValueOf.ts";
import { listUserRows } from "../repositories/listUserRows.ts";
import { userFiltersOf } from "./userFiltersOf.ts";

/**
 * Lists the users of the organization the principal may see (SpiceDB
 * `LookupResources` on `user#view`, then SQL with the filters;
 * `filter[role]` keeps users holding one of the roles directly), sorted
 * and paged like every list; by default oldest first.
 */
export async function listUsers(context: RequestContext, query: ListUsersInput): Promise<ListPage<User>> {
  const tenantId = requestTenantOf(context).id;
  const filters = parseFilters(query);
  const visibleIds = await lookupPermittedIds(context, { resourceType: "user", permission: "view" });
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
