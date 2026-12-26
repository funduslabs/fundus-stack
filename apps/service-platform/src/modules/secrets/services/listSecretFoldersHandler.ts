import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListSecretFoldersRequest } from "../interfaces/IListSecretFoldersRequest.ts";
import { listSecretFolders } from "./listSecretFolders.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { toSecretFolderResource } from "./toSecretFolderResource.ts";

/**
 * `listSecretFolders`: the folders the caller may see.
 *
 * @param context - The context of the request.
 * @param input - The validated query.
 * @returns A page of `secret-folders`.
 */
export async function listSecretFoldersHandler(
  context: IRequestContext,
  input: IListSecretFoldersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listSecretFolders(context, input.query);
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { ...input, page: page.value, toResource: toSecretFolderResource }));
}
