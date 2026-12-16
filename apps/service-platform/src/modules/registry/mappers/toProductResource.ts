import type { JsonApiResource } from "@fundusstack/server";
import type { RegisteredProduct } from "../../../shared/products/index.ts";

/**
 * Turns an installed product into its `products` resource: what its
 * manifest says, in English (the slug as name until one was read), its
 * status, for an administrator why it is off or runs on its last manifest
 * (`statusReason`) and whether it is enabled for the organization. What the
 * host loads comes from the module configuration (`GET /modules`).
 */
export function toProductResource(
  product: RegisteredProduct,
  enabled: boolean,
  administrator: boolean,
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
      ...(administrator && product.reason !== undefined ? { statusReason: product.reason } : {}),
      enabled,
      oauthResource: (manifest?.oauthResources.length ?? 0) > 0,
      ...(manifest === undefined ? {} : { localizedName: manifest.name }),
    },
    links: { self: `/api/platform/v1/organization/products/${product.slug}` },
  };
}
