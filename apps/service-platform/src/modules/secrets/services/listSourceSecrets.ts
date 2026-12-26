import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ISecretEntryPage } from "@fundusstack/server-sdk/secrets";
import { type IOperationResult, type IRequestError, parseFilters } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { RIGHT_PERMISSIONS } from "../constants/RIGHT_PERMISSIONS.ts";
import type { IListSecretsRequest } from "../interfaces/IListSecretsRequest.ts";
import type { IReadSourcePageArgs } from "../interfaces/IReadSourcePageArgs.ts";
import type { ISourcePlace } from "../interfaces/ISourcePlace.ts";
import { findSourceSecrets } from "./findSourceSecrets.ts";
import { isEntryBindable } from "./isEntryBindable.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { readSourcePage } from "./readSourcePage.ts";
import { refuseBackwardPage } from "./refuseBackwardPage.ts";
import { sourceListPageOf } from "./sourceListPageOf.ts";
import { toSourceSecretResource } from "./toSourceSecretResource.ts";

/**
 * Lists the secrets at one path of a source, as the source answers now and
 * in its order. Without the right on the folder the source backs, the list
 * is empty, like every list of what the caller may not see.
 *
 * @param context - The context of the request.
 * @param place - The place in the source.
 * @param query - The validated query.
 * @returns A page of `secrets`, or why the source gives none.
 */
export async function listSourceSecrets(
  context: IRequestContext,
  place: ISourcePlace,
  query: IListSecretsRequest["query"],
): Promise<IResult<IOperationResult, IRequestError>> {
  const supported = assertSupported(query);
  if (!supported.isOk) return supported;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await hasResourcePermission(context, {
    resource: { type: "secrets/folder", id: place.folder.id },
    permission: RIGHT_PERMISSIONS[query["filter[right]"]],
  });
  if (!permitted.isOk) return permitted;
  const read = permitted.value
    ? await readAsked({ tenant: tenant.value, place }, query)
    : ok<ISecretEntryPage>({ entries: [] });
  if (!read.isOk) return read;
  const entries = read.value.entries.filter((entry) => entry.kind === "secret" && isEntryBindable(entry));
  return ok(
    pageResultOf(context, {
      query,
      page: sourceListPageOf({ ...read.value, entries }),
      toResource: (entry) => toSourceSecretResource(place, entry),
    }),
  );
}

/** One page of the place, or the secrets with the names of `filter[name]`. */
async function readAsked(
  input: Pick<IReadSourcePageArgs, "tenant" | "place">,
  query: IListSecretsRequest["query"],
): Promise<IResult<ISecretEntryPage, IRequestError>> {
  const names = parseFilters(query)["name"];
  if (names === undefined) {
    return readSourcePage({ ...input, size: query["page[size]"], after: query["page[after]"] });
  }
  const found = await findSourceSecrets(input, names);
  return found.isOk ? ok({ entries: found.value }) : found;
}

/** Refuses what the contract of a source cannot answer. */
function assertSupported(query: IListSecretsRequest["query"]): IResult<void, IRequestError> {
  if (query["filter[search]"] === undefined) return refuseBackwardPage(query);
  return err({
    code: "invalid_request",
    detail: "A secret source cannot be searched.",
    source: { parameter: "filter[search]" },
  });
}
