import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { ListCustomerServicesQuery } from "../interfaces/ListCustomerServicesQuery.ts";
import { customerServiceSortValueOf } from "./customerServiceSortValueOf.ts";
import { listCustomerServiceRows } from "../repositories/listCustomerServiceRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the organization's customer services, filtered by status, sorted
 * and paged; by default by slug. Needs `platform.manage_services` (else `403`).
 */
export async function listCustomerServices(
  context: RequestContext,
  query: ListCustomerServicesQuery,
): Promise<ListPage<CustomerService>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_services" }));
  const statuses = parseFilters(query)["status"] ?? [];
  return withTenantTransaction(context, {
    tenantId,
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
