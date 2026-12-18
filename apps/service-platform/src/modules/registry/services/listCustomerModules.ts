import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { ListCustomerModulesQuery } from "../interfaces/ListCustomerModulesQuery.ts";
import { customerModuleSortValueOf } from "./customerModuleSortValueOf.ts";
import { listCustomerModuleRows } from "../repositories/listCustomerModuleRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the organization's customer modules, filtered by status, sorted
 * and paged; by default in the order of registration. Needs `platform.manage_modules` (else `403`).
 */
export async function listCustomerModules(
  context: RequestContext,
  query: ListCustomerModulesQuery,
): Promise<ListPage<CustomerModule>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_modules" }));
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
