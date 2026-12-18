import type { IResult } from "@fundusstack/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { ListCustomerServicesQuery } from "../interfaces/ListCustomerServicesQuery.ts";
import { customerServiceSortValueOf } from "./customerServiceSortValueOf.ts";
import { listCustomerServiceRows } from "../repositories/listCustomerServiceRows.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Lists the organization's customer services, filtered by status, sorted
 * and paged; by default by slug. Needs `platform.manage_services` (else `403`).
 *
 * @param context - The request context.
 * @param query - The filters, the sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listCustomerServices(
  context: RequestContext,
  query: ListCustomerServicesQuery,
): Promise<IResult<IListPage<CustomerService>, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_services" });
  if (!tenantId.isOk) return tenantId;
  const statuses = parseFilters(query)["status"] ?? [];
  return withTenantTransaction(context, {
    tenantId: tenantId.value,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["slug", "createdAt"],
        defaultSort: [{ field: "slug", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) => listCustomerServiceRows(transaction, { statuses, ...request }),
        valueOf: customerServiceSortValueOf,
      }),
  });
}
