import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IListIdentityProvidersQuery } from "../interfaces/IListIdentityProvidersQuery.ts";
import { listIdentityProviderRows } from "../repositories/listIdentityProviderRows.ts";
import { identityProviderSortValueOf } from "./identityProviderSortValueOf.ts";

/**
 * Lists the organization's identity providers, filtered by status, sorted
 * and paged; by default oldest first. Needs
 * `platform.manage_identity_providers` (`403`).
 *
 * @param context - The request.
 * @param query - The query of the request.
 * @returns The page, or why it was refused.
 */
export async function listIdentityProviders(
  context: IRequestContext,
  query: IListIdentityProvidersQuery,
): Promise<IResult<IListPage<IIdentityProvider>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, {
    permission: "platform.manage_identity_providers",
  });
  if (!permitted.isOk) return permitted;
  const statuses = parseFilters(query)["status"] ?? [];
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) => listIdentityProviderRows(transaction, { statuses, ...request }),
        valueOf: identityProviderSortValueOf,
      }),
  });
}
