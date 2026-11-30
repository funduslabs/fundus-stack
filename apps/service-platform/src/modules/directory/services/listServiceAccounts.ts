import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { lookupPermittedIds } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListServiceAccountsInput } from "../interfaces/ListServiceAccountsInput.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import { serviceAccountSortValueOf } from "../mappers/serviceAccountSortValueOf.ts";
import { listServiceAccountRows } from "../repositories/listServiceAccountRows.ts";
import { serviceAccountFiltersOf } from "./serviceAccountFiltersOf.ts";

/**
 * Lists the service accounts of the organization the principal may see
 * (SpiceDB `LookupResources` on `service_account#view`, then SQL with the
 * filters), sorted and paged like every list; by default oldest first.
 */
export async function listServiceAccounts(
  context: RequestContext,
  query: ListServiceAccountsInput,
): Promise<ListPage<ServiceAccount>> {
  const tenantId = requestTenantOf(context).id;
  const filters = serviceAccountFiltersOf(
    parseFilters(query),
    await lookupPermittedIds(context, { resourceType: "service_account", permission: "view" }),
  );
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) => listServiceAccountRows(transaction, { ...filters, ...request }),
        valueOf: serviceAccountSortValueOf,
      }),
  });
}
