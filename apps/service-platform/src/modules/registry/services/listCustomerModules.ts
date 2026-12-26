import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { IListCustomerModulesQuery } from "../interfaces/IListCustomerModulesQuery.ts";
import { customerModuleSortValueOf } from "./customerModuleSortValueOf.ts";
import { listCustomerModuleRows } from "../repositories/listCustomerModuleRows.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Lists the organization's customer modules, filtered by status, sorted
 * and paged; by default in the order of registration. Needs `platform.manage_modules` (else `403`).
 *
 * @param context - The request context.
 * @param query - The filters, the sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listCustomerModules(
  context: IRequestContext,
  query: IListCustomerModulesQuery,
): Promise<IResult<IListPage<ICustomerModule>, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_modules" });
  if (!tenantId.isOk) return tenantId;
  const statuses = parseFilters(query)["status"] ?? [];
  return withTenantTransaction(context, {
    tenantId: tenantId.value,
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
