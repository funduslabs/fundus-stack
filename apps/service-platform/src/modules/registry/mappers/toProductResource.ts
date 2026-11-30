import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import { defaultPlanOf, type RegisteredProduct } from "../../../shared/products/index.ts";
import type { License } from "../interfaces/License.ts";
import { manifestUrlOf } from "./manifestUrlOf.ts";

/**
 * Turns a configured product into its `products` resource: what its
 * manifest says (the slug as name until one was read), its status, its
 * plans from the configuration and the linkage of the organization's
 * license, `null` without one.
 */
export function toProductResource(product: RegisteredProduct, license: License | undefined): JsonApiResource {
  const manifest = product.manifest;
  return {
    type: "products",
    id: product.slug,
    attributes: {
      name: manifest?.name ?? product.slug,
      description: manifest?.description ?? "",
      version: manifest?.version ?? "",
      manifestUrl: manifestUrlOf(product.config),
      status: product.status,
      oauthResource: (manifest?.oauthResources.length ?? 0) > 0,
      plans: product.config.plans.map((plan) => ({
        id: plan.id,
        name: plan.name,
        trialDays: plan.trialDays,
        limits: plan.limits,
      })),
      defaultPlan: defaultPlanOf(product.config).id,
    },
    relationships: {
      license: { data: license === undefined ? null : { type: "licenses", id: license.id } },
    },
    links: { self: `/api/platform/v1/organization/products/${product.slug}` },
  };
}
