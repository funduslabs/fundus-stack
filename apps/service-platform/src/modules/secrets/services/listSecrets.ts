import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, type IRequestError, parseFilters, readListPage } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { lookupListVisibility } from "../../../services/lookupListVisibility.ts";
import { readVisibleRows } from "../../../services/readVisibleRows.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { RIGHT_PERMISSIONS } from "../constants/RIGHT_PERMISSIONS.ts";
import type { IListSecretsRequest } from "../interfaces/IListSecretsRequest.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import { listSecretRows } from "../repositories/listSecretRows.ts";
import { searchOf } from "./searchOf.ts";
import { secretSortValueOf } from "./secretSortValueOf.ts";

/**
 * Lists the secrets of the whole tree on which the caller holds a right,
 * `list` unless `filter[right]` names another.
 *
 * @param context - The context of the request.
 * @param query - The validated query.
 * @returns A page of secrets without their values.
 */
export async function listSecrets(
  context: IRequestContext,
  query: IListSecretsRequest["query"],
): Promise<IResult<IListPage<ISecret>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permission = RIGHT_PERMISSIONS[query["filter[right]"]];
  const checked = { resourceType: "secrets/secret", permission } as const;
  const visibility = await lookupListVisibility(context, checked);
  if (!visibility.isOk) return visibility;
  const filters = parseFilters(query);
  const search = searchOf(filters);
  const conditions = {
    ...(filters["path"] === undefined ? {} : { paths: filters["path"] }),
    ...(filters["name"] === undefined ? {} : { names: filters["name"] }),
    ...(search === undefined ? {} : { search }),
  };
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["name", "createdAt", "updatedAt"],
        defaultSort: [{ field: "name", direction: "ascending" }],
        timestampFields: ["createdAt", "updatedAt"],
        readRows: (request) =>
          readVisibleRows(context, {
            ...checked,
            visibility: visibility.value,
            request,
            readRows: (rowsRequest, visibleIds) =>
              listSecretRows(transaction, { ...conditions, visibleIds, ...rowsRequest }),
            valueOf: secretSortValueOf,
          }),
        valueOf: secretSortValueOf,
      }),
  });
}
