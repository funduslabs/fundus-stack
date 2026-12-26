import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IOperationResult, type IRequestError, parseFilters } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListSecretsRequest } from "../interfaces/IListSecretsRequest.ts";
import { listSecrets } from "./listSecrets.ts";
import { listSourceSecrets } from "./listSourceSecrets.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { sourceListingOf } from "./sourceListingOf.ts";
import { toSecretResource } from "./toSecretResource.ts";

/**
 * `listSecrets`: the secrets the caller may see, without their values. With
 * a path inside a source, the source answers.
 *
 * @param context - The context of the request.
 * @param input - The validated query.
 * @returns A page of `secrets`.
 */
export async function listSecretsHandler(
  context: IRequestContext,
  input: IListSecretsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const listing = await sourceListingOf(context, tenant.value.id, parseFilters(input.query)["path"] ?? []);
  if (!listing.isOk) return listing;
  const { place } = listing.value;
  if (place !== undefined) return listSourceSecrets(context, place, input.query);
  const page = await listSecrets(context, input.query);
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { ...input, page: page.value, toResource: toSecretResource }));
}
