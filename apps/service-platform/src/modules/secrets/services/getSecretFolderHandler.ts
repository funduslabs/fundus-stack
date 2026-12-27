import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
  parseFieldsets,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetSecretFolderRequest } from "../interfaces/IGetSecretFolderRequest.ts";
import { heldRightsOf } from "./heldRightsOf.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { toSecretFolderResource } from "./toSecretFolderResource.ts";

/**
 * `getSecretFolder`: one folder, with the caller's rights on it.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns `200` with the folder.
 */
export async function getSecretFolderHandler(
  context: IRequestContext,
  input: IGetSecretFolderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const folder = await readPermittedFolder(context, { folderId: input.path.id, permission: "view" });
  if (!folder.isOk) return folder;
  const rights = await heldRightsOf(context, { type: "secrets/folder", id: folder.value.id });
  if (!rights.isOk) return rights;
  return ok(
    createResourceResult({
      status: 200,
      resource: toSecretFolderResource(folder.value),
      fieldsets: parseFieldsets(input.query),
      meta: { rights: rights.value },
    }),
  );
}
