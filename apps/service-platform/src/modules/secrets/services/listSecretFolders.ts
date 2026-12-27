import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, type IRequestError, parseFilters, readListPage } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { lookupListVisibility } from "../../../services/lookupListVisibility.ts";
import { readVisibleRows } from "../../../services/readVisibleRows.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { RIGHT_PERMISSIONS } from "../constants/RIGHT_PERMISSIONS.ts";
import type { IListSecretFoldersRequest } from "../interfaces/IListSecretFoldersRequest.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { listSecretFolderRows } from "../repositories/listSecretFolderRows.ts";
import { ensureRootFolder } from "./ensureRootFolder.ts";
import { searchOf } from "./searchOf.ts";
import { secretFolderSortValueOf } from "./secretFolderSortValueOf.ts";

/**
 * Lists the folders of the whole tree on which the caller holds a right,
 * `list` unless `filter[right]` names another.
 *
 * @param context - The context of the request.
 * @param query - The validated query.
 * @returns A page of folders.
 */
export async function listSecretFolders(
  context: IRequestContext,
  query: IListSecretFoldersRequest["query"],
): Promise<IResult<IListPage<ISecretFolder>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const root = await ensureRootFolder(context, tenantId);
  if (!root.isOk) return root;
  const permission = RIGHT_PERMISSIONS[query["filter[right]"]];
  const checked = { resourceType: "secrets/folder", permission } as const;
  const visibility = await lookupListVisibility(context, checked);
  if (!visibility.isOk) return visibility;
  const filters = parseFilters(query);
  const search = searchOf(filters);
  const conditions = {
    ...(filters["path"] === undefined ? {} : { paths: filters["path"] }),
    ...(search === undefined ? {} : { search }),
  };
  return runTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["path", "createdAt"],
        defaultSort: [{ field: "path", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) =>
          readVisibleRows(context, {
            ...checked,
            visibility: visibility.value,
            request,
            readRows: (rowsRequest, visibleIds) =>
              listSecretFolderRows(transaction, { ...conditions, visibleIds, ...rowsRequest }),
            valueOf: secretFolderSortValueOf,
          }),
        valueOf: secretFolderSortValueOf,
      }),
  });
}
