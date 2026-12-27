import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IImportSecretFolderRequest } from "../interfaces/IImportSecretFolderRequest.ts";
import { importSecrets } from "./importSecrets.ts";
import { toSecretFolderResource } from "./toSecretFolderResource.ts";

/**
 * `importSecretFolder`: imports a `.env` file into a folder.
 *
 * @param context - The context of the request.
 * @param input - The validated path and document.
 * @returns `200` with the folder, and what became of each name in `meta`.
 */
export async function importSecretFolderHandler(
  context: IRequestContext,
  input: IImportSecretFolderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { content, shouldReplace } = input.body.data.attributes;
  const imported = await importSecrets(context, {
    folderId: input.path.id,
    content,
    shouldReplace: shouldReplace ?? false,
  });
  if (!imported.isOk) return imported;
  const { folder, names } = imported.value;
  return ok(createResourceResult({ status: 200, resource: toSecretFolderResource(folder), meta: names }));
}
