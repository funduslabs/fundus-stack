import type { JsonApiResource } from "@funduslabs/server";
import type { RegisteredProduct } from "../../../shared/products/index.ts";
import type { ProductModuleView } from "../interfaces/ProductModuleView.ts";

/**
 * Turns an installed product into its `products` resource: what its
 * manifest says, in English (the slug as name until one was read), its
 * status, whether it is enabled for the organization and, for a product the
 * caller may use, what the host loads (`module`, `navigation`, `commands`,
 * `slotFills`; `null` and empty otherwise).
 */
export function toProductResource(
  product: RegisteredProduct,
  enabled: boolean,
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
      enabled,
      oauthResource: (manifest?.oauthResources.length ?? 0) > 0,
      ...(manifest === undefined ? {} : { localizedName: manifest.name }),
      module: moduleView?.module ?? null,
      navigation: moduleView?.navigation ?? [],
      commands: moduleView?.commands ?? [],
      slotFills: moduleView?.slotFills ?? [],
    },
    links: { self: `/api/platform/v1/organization/products/${product.slug}` },
  };
}
