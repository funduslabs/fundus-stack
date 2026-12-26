import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListSecretSourceEntriesRequest } from "../interfaces/IListSecretSourceEntriesRequest.ts";
import { browseSource } from "./browseSource.ts";
import { readSecretSource } from "./readSecretSource.ts";
import { refuseBackwardPage } from "./refuseBackwardPage.ts";
import { toSourceEntryResource } from "./toSourceEntryResource.ts";

/**
 * `listSecretSourceEntries`: what a source holds at a path, so an admin can
 * choose the path before a folder is backed by it.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns `200` with a page of `secret-entries`.
 */
export async function listSecretSourceEntriesHandler(
  context: IRequestContext,
  input: IListSecretSourceEntriesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { query } = input;
  const forward = refuseBackwardPage(query);
  if (!forward.isOk) return forward;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const source = await readSecretSource(context, { sourceId: input.path.secretSourceId });
  if (!source.isOk) return source;
  const entryPath = query["filter[path]"];
  return browseSource(context, {
    tenant: tenant.value,
    // Nothing backs a folder here, so the path is one of the source itself.
    place: { source: source.value, folder: { sourcePath: null }, entryPath },
    query,
    toResource: (entry) => toSourceEntryResource(source.value, entryPath, entry),
  });
}
