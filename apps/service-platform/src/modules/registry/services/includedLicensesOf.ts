import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { viewLicenses } from "./viewLicenses.ts";

/**
 * The license resources of products for `include=license`.
 */
export async function includedLicensesOf(
  context: RequestContext,
  views: readonly ProductView[],
): Promise<JsonApiResource[]> {
  const licenses = views.flatMap((view) => (view.license === undefined ? [] : [view.license]));
  return (await viewLicenses(context, licenses)).map((view) => toLicenseResource(context, view));
}
