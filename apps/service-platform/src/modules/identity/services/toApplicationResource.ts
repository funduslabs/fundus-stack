import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IApplication } from "../interfaces/IApplication.ts";

/**
 * Turns an application into its `applications` resource; the secret hash
 * is never part of it.
 *
 * @param _context - The request context, unused.
 * @param application - The registered application to present.
 * @returns The JSON:API resource.
 */
export function toApplicationResource(
  _context: IRequestContext,
  application: IApplication,
): IJsonApiResource {
  return {
    type: "applications",
    id: application.id,
    attributes: {
      clientName: application.clientName,
      clientUri: application.clientUri,
      logoUri: application.logoUri,
      redirectUris: application.redirectUris,
      softwareId: application.softwareId,
      status: application.status,
      registeredAt: application.createdAt.toISOString(),
      lastUsedAt: application.lastUsedAt?.toISOString() ?? null,
    },
    links: { self: `/api/platform/v1/organization/applications/${application.id}` },
  };
}
