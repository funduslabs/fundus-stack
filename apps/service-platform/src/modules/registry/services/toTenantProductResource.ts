import type { IJsonApiResource } from "@fundusstack/server";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IProductDeletion } from "../../../interfaces/IProductDeletion.ts";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";

/**
 * Turns a product of the installation into its `products` resource as an
 * operator sees it for one tenant: what its manifest says, in English, whether the
 * tenant has it enabled and since when, and, for an enabled product that
 * was counted, how many active users of the tenant hold `<slug>.use`, and,
 * for a disabled one whose data is not deleted yet, when it was disabled and
 * how far the final deletion is.
 */
export function toTenantProductResource(tenantId: string, view: ITenantProductView): IJsonApiResource {
  const { product } = view;
  const manifest = product.manifest;
  return {
    type: "products",
    id: product.slug,
    attributes: {
      name: manifest?.name.en ?? product.slug,
      description: manifest?.description?.en ?? "",
      status: product.status,
      isEnabled: view.enabledAt !== undefined,
      enabledAt: view.enabledAt?.toISOString() ?? null,
      ...(view.activeUsers === undefined && view.enabledAt !== undefined
        ? {}
        : { activeUsers: view.activeUsers ?? null }),
      ...(view.deletion === undefined ? {} : dataAttributesOf(view.deletion)),
    },
    links: { self: `/api/platform/v1/tenants/${tenantId}/products/${product.slug}` },
  };
}

/** The attributes of a disabled product whose data waits to be deleted. */
function dataAttributesOf(deletion: IProductDeletion) {
  const isBeingDeleted = deletion.purgeDueAt !== null;
  return {
    dataStatus: isBeingDeleted ? "being_deleted" : "kept",
    disabledAt: deletion.disabledAt.toISOString(),
    finalDeletionAllowedAt: new Date(
      deletion.disabledAt.getTime() + usePlatformConfig().durations.deletionPeriod,
    ).toISOString(),
    ...(isBeingDeleted
      ? { unconfirmedServices: deletion.confirmedAt === null ? [deletion.product] : [] }
      : {}),
  };
}
