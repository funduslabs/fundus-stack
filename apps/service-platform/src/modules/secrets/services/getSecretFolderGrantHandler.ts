import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
  parseFieldsets,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IGetSecretFolderGrantRequest } from "../interfaces/IGetSecretFolderGrantRequest.ts";
import { lockGrantOfFolder } from "./lockGrantOfFolder.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { toSecretFolderGrantResource } from "./toSecretFolderGrantResource.ts";

/**
 * `getSecretFolderGrant`: one right given on the folder of the path. Needs
 * `manage` on the folder.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns `200` with the grant.
 */
export async function getSecretFolderGrantHandler(
  context: IRequestContext,
  input: IGetSecretFolderGrantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { secretFolderId: folderId, id: grantId } = input.path;
  const folder = await readPermittedFolder(context, { folderId, permission: "manage" });
  if (!folder.isOk) return folder;
  const grant = await runTenantTransaction(context, {
    tenantId: folder.value.tenantId,
    work: (transaction) => lockGrantOfFolder(transaction, folder.value, { folderId, grantId }),
  });
  if (!grant.isOk) return grant;
  return ok(
    createResourceResult({
      status: 200,
      resource: toSecretFolderGrantResource(grant.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
