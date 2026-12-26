import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ILogo } from "../interfaces/ILogo.ts";

/**
 * Turns the logo of a tenant into its `logos` resource, which exists without
 * a logo too: then its `image` is `null`.
 *
 * @param tenantId - The tenant.
 * @param logo - Its logo, if it has one.
 * @returns The JSON:API resource of the logo.
 */
export function toLogoResource(tenantId: string, logo: ILogo | undefined): IJsonApiResource {
  return {
    type: "logos",
    id: tenantId,
    attributes:
      logo === undefined
        ? { image: null }
        : { image: Buffer.from(logo.image).toString("base64"), background: logo.background },
    links: { self: "/api/platform/v1/organization/logo" },
  };
}
