import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IOperationResult, type IRequestError, readListPage } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IListedGrant } from "../interfaces/IListedGrant.ts";
import type { IListSecretFolderGrantsRequest } from "../interfaces/IListSecretFolderGrantsRequest.ts";
import { listSecretFolderGrantRows } from "../repositories/listSecretFolderGrantRows.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { pathChainOf } from "./pathChainOf.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { toSecretFolderGrantResource } from "./toSecretFolderGrantResource.ts";

/**
 * `listSecretFolderGrants`: the rights that reach a folder, given on it or
 * on a folder above. Needs `manage` on it.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns A page of `secret-folder-grants`.
 */
export async function listSecretFolderGrantsHandler(
  context: IRequestContext,
  input: IListSecretFolderGrantsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { query } = input;
  const folderId = input.path.secretFolderId;
  const folder = await readPermittedFolder(context, { folderId, permission: "manage" });
  if (!folder.isOk) return folder;
  const { tenantId, path } = folder.value;
  const paths = query["filter[isInherited]"] === false ? [path] : pathChainOf(path);
  const inherited = query["filter[isInherited]"] === true ? paths.slice(0, -1) : paths;
  const page = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) => listSecretFolderGrantRows(transaction, { paths: inherited, ...request }),
        valueOf: grantSortValueOf,
      }),
  });
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { query, page: page.value, toResource: toSecretFolderGrantResource }));
}

/** The value of a sort field of a grant, for the cursor of a page. */
function grantSortValueOf(grant: IListedGrant, field: string): string {
  return field === "createdAt" ? grant.createdAt.toISOString() : grant.id;
}
