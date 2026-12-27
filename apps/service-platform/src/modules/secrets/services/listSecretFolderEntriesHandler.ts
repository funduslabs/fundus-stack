import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListSecretFolderEntriesRequest } from "../interfaces/IListSecretFolderEntriesRequest.ts";
import { browseSource } from "./browseSource.ts";
import { readPermittedSourceFolder } from "./readPermittedSourceFolder.ts";
import { refuseBackwardPage } from "./refuseBackwardPage.ts";
import { toSecretEntryResource } from "./toSecretEntryResource.ts";

/**
 * `listSecretFolderEntries`: what is directly at a path of the source that
 * backs a folder, as the source answers now.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns A page of `secret-entries`.
 */
export async function listSecretFolderEntriesHandler(
  context: IRequestContext,
  input: IListSecretFolderEntriesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { query } = input;
  const forward = refuseBackwardPage(query);
  if (!forward.isOk) return forward;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const folderId = input.path.secretFolderId;
  const found = await readPermittedSourceFolder(context, { folderId, permission: "view" });
  if (!found.isOk) return found;
  const place = { ...found.value, entryPath: query["filter[path]"] };
  return browseSource(context, {
    tenant: tenant.value,
    place,
    query,
    toResource: (entry) => toSecretEntryResource(place, entry),
  });
}
