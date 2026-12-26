import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IOperationResult, type IRequestError, readListPage } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IListSecretFolderSubfoldersRequest } from "../interfaces/IListSecretFolderSubfoldersRequest.ts";
import { listSecretFolderRows } from "../repositories/listSecretFolderRows.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { secretFolderSortValueOf } from "./secretFolderSortValueOf.ts";
import { toSecretFolderResource } from "./toSecretFolderResource.ts";

/**
 * `listSecretFolderSubfolders`: the folders directly in a folder. Whoever
 * may see the folder may see them all, since rights inherit.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns A page of `secret-folders`.
 */
export async function listSecretFolderSubfoldersHandler(
  context: IRequestContext,
  input: IListSecretFolderSubfoldersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { query } = input;
  const folder = await readPermittedFolder(context, {
    folderId: input.path.secretFolderId,
    permission: "view",
  });
  if (!folder.isOk) return folder;
  const { tenantId, id: parentId } = folder.value;
  const page = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["path", "createdAt"],
        defaultSort: [{ field: "path", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) => listSecretFolderRows(transaction, { parentId, ...request }),
        valueOf: secretFolderSortValueOf,
      }),
  });
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { query, page: page.value, toResource: toSecretFolderResource }));
}
