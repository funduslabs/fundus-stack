import type { ListApplicationsQueryParameters } from "../../../generated/interfaces/ListApplicationsQueryParameters.ts";
import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Application } from "../interfaces/Application.ts";
import { applicationSortValueOf } from "../mappers/applicationSortValueOf.ts";
import { listApplicationRows } from "../repositories/listApplicationRows.ts";
import { canManageApplications } from "./canManageApplications.ts";

/**
 * Lists the organization's applications, filtered by status and name,
 * sorted and paged; by default in the order they registered. Without
 * `platform.manage_applications` the list is empty.
 */
export async function listApplications(
  context: RequestContext,
  query: ListApplicationsQueryParameters,
): Promise<ListPage<Application>> {
  const permitted = await canManageApplications(context);
  const statuses = parseFilters(query)["status"] ?? [];
  const search = query["filter[search]"];
  return withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["clientName", "registeredAt", "lastUsedAt"],
        defaultSort: [{ field: "registeredAt", direction: "ascending" }],
        timestampFields: ["registeredAt", "lastUsedAt"],
        readRows: async (request) =>
          permitted
            ? listApplicationRows(transaction, {
                statuses,
                ...(search === undefined ? {} : { search }),
                ...request,
              })
            : [],
        valueOf: applicationSortValueOf,
      }),
  });
}
