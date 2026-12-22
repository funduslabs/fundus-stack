import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListSecretFolderEntriesRequest } from "../interfaces/IListSecretFolderEntriesRequest.ts";
import { openSource } from "./openSource.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { readPermittedSourceFolder } from "./readPermittedSourceFolder.ts";
import { readSourcePage } from "./readSourcePage.ts";
import { refuseBackwardPage } from "./refuseBackwardPage.ts";
import { sourceListPageOf } from "./sourceListPageOf.ts";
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
  const asked = { tenant: tenant.value, place, size: query["page[size]"], after: query["page[after]"] };
  const opened = await openSource(asked);
  if (!opened.isOk) return opened;
  const read = await readSourcePage(asked);
  if (!read.isOk) return read;
  return ok(
    pageResultOf(context, {
      query,
      page: sourceListPageOf(read.value),
      toResource: (entry) => toSecretEntryResource(place, entry),
    }),
  );
}
