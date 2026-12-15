import type { JsonApiResource } from "@fundusstack/server";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";

/**
 * Turns a product of the installation into its `products` resource as an
 * operator sees it for one tenant: what its manifest says, in English, whether the
 * tenant has it enabled and since when, and, for an enabled product that
 * was counted, how many active users of the tenant hold `<slug>.use`.
 */
export function toTenantProductResource(tenantId: string, view: TenantProductView): JsonApiResource {
  const { product } = view;
  const manifest = product.manifest;
  return {
    type: "products",
    id: product.slug,
    attributes: {
      name: manifest?.name.en ?? product.slug,
      description: manifest?.description?.en ?? "",
      version: manifest?.version ?? "",
      status: product.status,
      enabled: view.enabledAt !== undefined,
      enabledAt: view.enabledAt?.toISOString() ?? null,
      ...(view.activeUsers === undefined && view.enabledAt !== undefined
        ? {}
        : { activeUsers: view.activeUsers ?? null }),
    },
    links: { self: `/api/platform/v1/tenants/${tenantId}/products/${product.slug}` },
  };
}
