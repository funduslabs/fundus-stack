import type { IResult } from "@fundusstack/core";
import { parseFilters, readListPage, type IListPage, type IRequestError } from "@fundusstack/server";
import type { ListApplicationsQuery } from "../interfaces/ListApplicationsQuery.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Application } from "../interfaces/Application.ts";
import { applicationSortValueOf } from "./applicationSortValueOf.ts";
import { listApplicationRows } from "../repositories/listApplicationRows.ts";
import { applicationsTenantOf } from "./applicationsTenantOf.ts";

/**
 * Lists the organization's applications, filtered by status and name,
 * sorted and paged; by default in the order they registered. Needs
 * `platform.manage_applications` (`403`).
 *
 * @param context - The context of the request.
 * @param query - The query of the page.
 * @returns The page, or why it cannot be listed.
 */
export async function listApplications(
  context: RequestContext,
  query: ListApplicationsQuery,
): Promise<IResult<IListPage<Application>, IRequestError>> {
  const tenant = await applicationsTenantOf(context);
  if (!tenant.isOk) return tenant;
  const statuses = parseFilters(query)["status"] ?? [];
  const search = query["filter[search]"];
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
