import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateSecretFolderRequest } from "../interfaces/ICreateSecretFolderRequest.ts";
import { createSecretFolder } from "./createSecretFolder.ts";
import { toSecretFolderResource } from "./toSecretFolderResource.ts";

/**
 * `createSecretFolder`: a new folder in the folder of the path.
 *
 * @param context - The context of the request.
 * @param input - The validated path and document.
 * @returns `201` with the folder.
 */
export async function createSecretFolderHandler(
  context: IRequestContext,
  input: ICreateSecretFolderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const folder = await createSecretFolder(context, {
    folderId: input.path.secretFolderId,
    ...input.body.data.attributes,
    sourceId: input.body.data.relationships?.source.data.id,
  });
  if (!folder.isOk) return folder;
  return ok(createResourceResult({ status: 201, resource: toSecretFolderResource(folder.value) }));
}
