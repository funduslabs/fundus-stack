import type { JsonApiResource } from "@funduslabs/server";
import { defaultPlanOf, type RegisteredProduct } from "../../../shared/products/index.ts";
import type { License } from "../interfaces/License.ts";
import type { ProductModuleView } from "../interfaces/ProductModuleView.ts";

/**
 * Turns a configured product into its `products` resource: what its
 * manifest says, in English (the slug as name until one was read), its status, its
 * plans from the configuration, the linkage of the organization's
 * license (`null` without one) and, for a product the caller may use, what
 * the host loads (`module`, `navigation`, `commands`, `slotFills`; `null` and empty
 * otherwise).
 */
export function toProductResource(
  product: RegisteredProduct,
  license: License | undefined,
  moduleView: ProductModuleView | undefined,
): JsonApiResource {
  const manifest = product.manifest;
  return {
    type: "products",
    id: product.slug,
    attributes: {
      name: manifest?.name.en ?? product.slug,
      description: manifest?.description?.en ?? "",
      version: manifest?.version ?? "",
      status: product.status,
      oauthResource: (manifest?.oauthResources.length ?? 0) > 0,
      plans: product.config.plans.map((plan) => ({
        id: plan.id,
        name: plan.name,
        trialDays: plan.trialDays,
        limits: plan.limits,
      })),
      defaultPlan: defaultPlanOf(product.config).id,
      ...(manifest === undefined ? {} : { localizedName: manifest.name }),
      module: moduleView?.module ?? null,
      navigation: moduleView?.navigation ?? [],
      commands: moduleView?.commands ?? [],
      slotFills: moduleView?.slotFills ?? [],
    },
    relationships: {
      license: { data: license === undefined ? null : { type: "licenses", id: license.id } },
    },
    links: { self: `/api/platform/v1/organization/products/${product.slug}` },
  };
}
