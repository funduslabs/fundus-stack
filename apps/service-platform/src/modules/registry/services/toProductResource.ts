import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { declaredSecretsAttributeOf } from "./declaredSecretsAttributeOf.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * Turns an installed product into its `products` resource: what its
 * manifest says, in English (the slug as name until one was read), its
 * status, for an administrator why it is off or runs on its last manifest
 * (`statusReason`) and whether it is enabled for the organization. What the
 * host loads comes from the module configuration (`GET /modules`).
 *
 * @param product - The installed product with its status and last manifest.
 * @param isEnabled - Whether the product is enabled for the organization.
 * @param isAdministrator - Whether the caller manages the organization and so sees `statusReason`.
 * @returns The `products` resource.
 */
export function toProductResource(
  product: IRegisteredProduct,
  isEnabled: boolean,
  isAdministrator: boolean,
): IJsonApiResource {
  const { manifest } = product;
  return {
    type: "products",
    id: product.slug,
    attributes: {
      name: manifest?.name.en ?? product.slug,
      description: manifest?.description?.en ?? "",
      status: product.status,
      ...(isAdministrator && product.reason !== undefined ? { statusReason: product.reason } : {}),
      isEnabled,
      ...(manifest?.websiteUrl === undefined ? {} : { websiteUrl: manifest.websiteUrl }),
      ...oauthAttributesOf(product),
      declaredSecrets: declaredSecretsAttributeOf(manifest),
    },
    links: { self: `/api/platform/v1/organization/products/${product.slug}` },
  };
}

/** Whether the product protects OAuth resources, and its name in every language its manifest has. */
function oauthAttributesOf(product: IRegisteredProduct) {
  const { manifest } = product;
  return {
    isOAuthResource: (manifest?.oauthResources.length ?? 0) > 0,
    ...(manifest === undefined ? {} : { localizedName: manifest.name }),
  };
}
