import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { ListCustomerModulesQuery } from "../interfaces/ListCustomerModulesQuery.ts";
import { customerModuleSortValueOf } from "../mappers/customerModuleSortValueOf.ts";
import { listCustomerModuleRows } from "../repositories/listCustomerModuleRows.ts";

/**
 * Lists the organization's customer modules, filtered by status, sorted
 * and paged; by default in the order of registration. Needs `platform.manage_modules` (else `403`).
 */
export async function listCustomerModules(
  context: RequestContext,
  query: ListCustomerModulesQuery,
): Promise<ListPage<CustomerModule>> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_modules" });
  const statuses = parseFilters(query)["status"] ?? [];
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["slug", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) => listCustomerModuleRows(transaction, { statuses, ...request }),
        valueOf: customerModuleSortValueOf,
      }),
  });
}
