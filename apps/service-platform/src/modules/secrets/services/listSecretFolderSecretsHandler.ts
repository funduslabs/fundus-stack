import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IOperationResult, type IRequestError, readListPage } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IListSecretFolderSecretsRequest } from "../interfaces/IListSecretFolderSecretsRequest.ts";
import { listSecretRows } from "../repositories/listSecretRows.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { secretSortValueOf } from "./secretSortValueOf.ts";
import { toSecretResource } from "./toSecretResource.ts";

/**
 * `listSecretFolderSecrets`: the secrets directly in a folder, without
 * their values. Whoever may see the folder may see them all.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns A page of `secrets`.
 */
export async function listSecretFolderSecretsHandler(
  context: IRequestContext,
  input: IListSecretFolderSecretsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { query } = input;
  const folder = await readPermittedFolder(context, {
    folderId: input.path.secretFolderId,
    permission: "view",
  });
  if (!folder.isOk) return folder;
  const { tenantId, id: folderId } = folder.value;
  const page = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["name", "createdAt", "updatedAt"],
        defaultSort: [{ field: "name", direction: "ascending" }],
        timestampFields: ["createdAt", "updatedAt"],
        readRows: (request) => listSecretRows(transaction, { folderId, ...request }),
        valueOf: secretSortValueOf,
      }),
  });
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { query, page: page.value, toResource: toSecretResource }));
}
