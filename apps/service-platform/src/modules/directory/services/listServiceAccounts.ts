import type { IResult } from "@fundusstack/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server";
import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListServiceAccountsInput } from "../interfaces/IListServiceAccountsInput.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import { serviceAccountSortValueOf } from "./serviceAccountSortValueOf.ts";
import { listServiceAccountRows } from "../repositories/listServiceAccountRows.ts";
import { serviceAccountFiltersOf } from "./serviceAccountFiltersOf.ts";

/**
 * Lists the service accounts of the organization the principal may see
 * (SpiceDB `LookupResources` on `service_account#view`, then SQL with the
 * filters), sorted and paged like every list; by default oldest first.
 *
 * @param context - The context of the request.
 * @param query - The validated query.
 * @returns The page, or why it cannot be read.
 */
export async function listServiceAccounts(
  context: IRequestContext,
  query: IListServiceAccountsInput,
): Promise<IResult<IListPage<IServiceAccount>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const visibleIds = await lookupPermittedIds(context, {
    resourceType: "service_account",
    permission: "view",
  });
  if (!visibleIds.isOk) return visibleIds;
  const filters = serviceAccountFiltersOf(parseFilters(query), visibleIds.value);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
