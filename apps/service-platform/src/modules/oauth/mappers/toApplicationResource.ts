import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Application } from "../interfaces/Application.ts";

/**
 * Turns an application into its `applications` resource; the secret hash
 * is never part of it.
 */
export function toApplicationResource(_context: RequestContext, application: Application): JsonApiResource {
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
