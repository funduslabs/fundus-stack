import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { lookupPermittedIds } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListUsersInput } from "../interfaces/ListUsersInput.ts";
import type { User } from "../interfaces/User.ts";
import { userSortValueOf } from "../mappers/userSortValueOf.ts";
import { listUserRows } from "../repositories/listUserRows.ts";
import { userFiltersOf } from "./userFiltersOf.ts";

/**
 * Lists the users of the organization the principal may see (SpiceDB
 * `LookupResources` on `user#view`, then SQL with the filters), sorted and
 * paged like every list; by default oldest first.
 */
export async function listUsers(context: RequestContext, query: ListUsersInput): Promise<ListPage<User>> {
  const tenantId = requestTenantOf(context).id;
  const filters = parseFilters(query);
  const visibleIds = await lookupPermittedIds(context, { resourceType: "user", permission: "view" });
  const userFilters = userFiltersOf(filters, visibleIds);
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["displayName", "email", "createdAt", "lastSignInAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt", "lastSignInAt"],
        readRows: (request) => listUserRows(transaction, { ...userFilters, ...request }),
        valueOf: userSortValueOf,
      }),
  });
}
