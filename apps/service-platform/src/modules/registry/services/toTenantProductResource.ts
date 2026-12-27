import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";
import { productDataAttributesOf } from "../../../services/productDataAttributesOf.ts";

/**
 * Turns a product of the installation into its `products` resource as an
 * operator sees it for one tenant: what its manifest says, in English, whether the
 * tenant has it enabled and since when, and, for an enabled product that
 * was counted, how many active users of the tenant hold `<slug>.use`, and,
 * for a disabled one whose data is not deleted yet, when it was disabled and
 * how far the final deletion is.
 *
 * @param tenantId - The tenant the operator looks at.
 * @param view - The product as the tenant has it, with the number of its users when counted.
 * @returns The `products` resource.
 */
export function toTenantProductResource(tenantId: string, view: ITenantProductView): IJsonApiResource {
  const { product } = view;
  return {
    type: "products",
    id: product.slug,
    attributes: {
      ...manifestAttributesOf(product),
      status: product.status,
      isEnabled: view.enabledAt !== undefined,
      enabledAt: view.enabledAt?.toISOString() ?? null,
      ...activeUsersAttributeOf(view),
      ...(view.deletion === undefined ? {} : productDataAttributesOf(view.deletion)),
    },
    links: { self: `/api/platform/v1/tenants/${tenantId}/products/${product.slug}` },
  };
}

/** The English name (the slug until a manifest was read) and description of the product. */
function manifestAttributesOf(product: IRegisteredProduct) {
  return {
    name: product.manifest?.name.en ?? product.slug,
    description: product.manifest?.description?.en ?? "",
  };
}

/** `activeUsers`: the count of an enabled product that was counted, `null` for a disabled one, absent otherwise. */
function activeUsersAttributeOf(view: ITenantProductView) {
  return view.activeUsers === undefined && view.enabledAt !== undefined
    ? {}
    : { activeUsers: view.activeUsers ?? null };
}
