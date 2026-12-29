import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { isDemoModeActive } from "../../../services/isDemoModeActive.ts";
import { offFeaturesOf } from "./offFeaturesOf.ts";

/**
 * Turns a tenant into its `demo-modes` resource. For a tenant whose demo mode
 * is not active it says only that. When the demo was handed over and how many
 * people it has had are left out while they are not known.
 *
 * @param tenant - The stored tenant.
 * @returns The JSON:API resource of the demo mode.
 */
export function toDemoModeResource(tenant: ITenant): IJsonApiResource {
  const isActive = isDemoModeActive(tenant);
  const { handedOverAt, peopleCount } = tenant;
  const { contactUrl, shouldReportContact } = usePlatformConfig().demos;
  return {
    type: "demo-modes",
    id: tenant.id,
    attributes: {
      isActive,
      offFeatures: isActive ? offFeaturesOf() : [],
      ...(isActive && contactUrl !== undefined ? { contactUrl } : {}),
      ...(isActive && shouldReportContact ? { isContactReported: true } : {}),
      ...(isActive && handedOverAt !== null ? { handedOverAt: handedOverAt.toISOString() } : {}),
      ...(isActive && peopleCount !== null ? { peopleCount } : {}),
    },
    links: { self: "/api/platform/v1/organization/demo-mode" },
  };
}
