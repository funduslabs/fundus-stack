import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, type IRequestError } from "@fundusstack/server-sdk/http";
import { lookupListVisibility } from "../../../services/lookupListVisibility.ts";
import { readVisibleListPage } from "../../../services/readVisibleListPage.ts";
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
 * (`service_account#view`, by `lookupListVisibility` and `readVisibleListPage`,
 * then SQL with the filters), sorted and paged like every list; by default
 * oldest first.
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
  const permission = { resourceType: "service_account", permission: "view" } as const;
  const visibility = await lookupListVisibility(context, permission);
  if (!visibility.isOk) return visibility;
  const filters = parseFilters(query);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readVisibleListPage(context, {
        ...permission,
        visibility: visibility.value,
        query,
        sortable: ["name", "createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (rowsRequest, visibleIds) =>
          listServiceAccountRows(transaction, {
            ...serviceAccountFiltersOf(filters, visibleIds),
            ...rowsRequest,
          }),
        valueOf: serviceAccountSortValueOf,
      }),
  });
}
