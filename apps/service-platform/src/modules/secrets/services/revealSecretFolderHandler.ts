import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRevealSecretFolderRequest } from "../interfaces/IRevealSecretFolderRequest.ts";
import { revealSourceSecret } from "./revealSourceSecret.ts";
import { toSecretFolderResource } from "./toSecretFolderResource.ts";

/**
 * `revealSecretFolder`: the value of one secret of the source that backs a
 * folder, in `meta.secret`, never cached.
 *
 * @param context - The context of the request.
 * @param input - The validated path and document.
 * @returns `200` with the folder and the value.
 */
export async function revealSecretFolderHandler(
  context: IRequestContext,
  input: IRevealSecretFolderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { path: entryPath, name } = input.body.data.attributes;
  const revealed = await revealSourceSecret(context, { folderId: input.path.id, entryPath, name });
  if (!revealed.isOk) return revealed;
  const result = createResourceResult({
    status: 200,
    resource: toSecretFolderResource(revealed.value.folder),
    meta: { secret: revealed.value.value },
  });
  return ok({ ...result, headers: { ...result.headers, "cache-control": "no-store" } });
}
