import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListServiceAccountsInput } from "../interfaces/ListServiceAccountsInput.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import { serviceAccountSortValueOf } from "./serviceAccountSortValueOf.ts";
import { listServiceAccountRows } from "../repositories/listServiceAccountRows.ts";
import { serviceAccountFiltersOf } from "./serviceAccountFiltersOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the service accounts of the organization the principal may see
 * (SpiceDB `LookupResources` on `service_account#view`, then SQL with the
 * filters), sorted and paged like every list; by default oldest first.
 */
export async function listServiceAccounts(
  context: RequestContext,
  query: ListServiceAccountsInput,
): Promise<ListPage<ServiceAccount>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const filters = serviceAccountFiltersOf(
    parseFilters(query),
    orThrowHttpError(
      await lookupPermittedIds(context, { resourceType: "service_account", permission: "view" }),
    ),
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
