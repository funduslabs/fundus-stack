import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { ListCustomerServicesQuery } from "../interfaces/ListCustomerServicesQuery.ts";
import { customerServiceSortValueOf } from "../mappers/customerServiceSortValueOf.ts";
import { listCustomerServiceRows } from "../repositories/listCustomerServiceRows.ts";

/**
 * Lists the organization's customer services, filtered by status, sorted
 * and paged; by default by slug. Needs `platform.manage_services` (else `403`).
 */
export async function listCustomerServices(
  context: RequestContext,
  query: ListCustomerServicesQuery,
): Promise<ListPage<CustomerService>> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_services" });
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
