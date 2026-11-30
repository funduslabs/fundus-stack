import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RegistryContext } from "../../../shared/products/index.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import type { LicenseView } from "../interfaces/LicenseView.ts";
import { licenseStatusOf } from "./licenseStatusOf.ts";

/**
 * Turns a license into its `licenses` resource: the plan's limits unless
 * an operator overrode them, the seats in use, and links to the
 * organization, the product and who acquired it.
 */
export function toLicenseResource(context: RegistryContext, view: LicenseView): JsonApiResource {
  const { license } = view;
  const plan = findRegisteredProduct(context, license.product)?.config.plans.find(
    (candidate) => candidate.id === license.plan,
  );
  return {
    type: "licenses",
    id: license.id,
    attributes: {
      plan: license.plan,
      status: licenseStatusOf(license, new Date()),
      source: license.source,
      trialEndsAt: iso(license.trialEndsAt),
      endsAt: iso(license.endsAt),
      cancelledAt: iso(license.cancelledAt),
      expiredAt: iso(license.expiredAt),
      dataRetainedUntil: iso(license.dataRetainedUntil),
      limits: license.limits ?? plan?.limits ?? {},
      usage: { seats: view.seats },
      createdAt: license.createdAt.toISOString(),
      updatedAt: license.updatedAt.toISOString(),
    },
    relationships: {
      organization: { data: { type: "organizations", id: license.tenantId } },
      product: { data: { type: "products", id: license.product } },
      acquiredBy: {
        data:
          license.acquiredByType === null || license.acquiredById === null
            ? null
            : { type: license.acquiredByType, id: license.acquiredById },
      },
    },
    links: { self: `/api/platform/v1/organization/licenses/${license.id}` },
  };
}

/** A timestamp as ISO 8601, or null. */
function iso(at: Date | null): string | null {
  return at?.toISOString() ?? null;
}
