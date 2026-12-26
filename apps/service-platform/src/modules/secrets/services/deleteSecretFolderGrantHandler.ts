import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteSecretFolderGrantRequest } from "../interfaces/IDeleteSecretFolderGrantRequest.ts";
import { deleteSecretFolderGrant } from "./deleteSecretFolderGrant.ts";

/**
 * `deleteSecretFolderGrant`: takes a right away.
 *
 * @param context - The context of the request.
 * @param input - The validated path and headers.
 * @returns `204`.
 */
export async function deleteSecretFolderGrantHandler(
  context: IRequestContext,
  input: IDeleteSecretFolderGrantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteSecretFolderGrant(context, {
    folderId: input.path.secretFolderId,
    grantId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
