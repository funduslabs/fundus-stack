import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { parseFilters, toHttpError } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import type { ListApplicationsQuery } from "../interfaces/ListApplicationsQuery.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Application } from "../interfaces/Application.ts";
import { applicationSortValueOf } from "./applicationSortValueOf.ts";
import { listApplicationRows } from "../repositories/listApplicationRows.ts";
import { canManageApplications } from "./canManageApplications.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the organization's applications, filtered by status and name,
 * sorted and paged; by default in the order they registered. Needs
 * `platform.manage_applications` (`403`).
 */
export async function listApplications(
  context: RequestContext,
  query: ListApplicationsQuery,
): Promise<ListPage<Application>> {
  if (!(await canManageApplications(context))) throw toHttpError(permissionMissingError());
  const statuses = parseFilters(query)["status"] ?? [];
  const search = query["filter[search]"];
  return withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["clientName", "registeredAt", "lastUsedAt"],
        defaultSort: [{ field: "registeredAt", direction: "ascending" }],
        timestampFields: ["registeredAt", "lastUsedAt"],
        readRows: async (request) =>
          listApplicationRows(transaction, {
            statuses,
            ...(search === undefined ? {} : { search }),
            ...request,
          }),
        valueOf: applicationSortValueOf,
      }),
  });
}
