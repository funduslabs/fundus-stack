import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RegistryContext } from "../../../shared/products/index.ts";
import type { LicenseView } from "../interfaces/LicenseView.ts";
import { toLicenseResource } from "./toLicenseResource.ts";

/**
 * Turns a license into the `licenses` resource operators see: like the
 * organization's, linked to `tenants` and with a link under the tenant.
 */
export function toTenantLicenseResource(context: RegistryContext, view: LicenseView): JsonApiResource {
  const resource = toLicenseResource(context, view);
  const { license } = view;
  return {
    ...resource,
    relationships: {
      ...resource.relationships,
      organization: { data: { type: "tenants", id: license.tenantId } },
    },
    links: { self: `/api/platform/v1/tenants/${license.tenantId}/licenses/${license.id}` },
  };
}
