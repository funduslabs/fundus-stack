import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteSecretFolderRequest } from "../interfaces/IDeleteSecretFolderRequest.ts";
import { deleteSecretFolder } from "./deleteSecretFolder.ts";

/**
 * `deleteSecretFolder`: deletes an empty folder.
 *
 * @param context - The context of the request.
 * @param input - The validated path and headers.
 * @returns `204`.
 */
export async function deleteSecretFolderHandler(
  context: IRequestContext,
  input: IDeleteSecretFolderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteSecretFolder(context, {
    folderId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
