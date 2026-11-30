import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import { serviceAccountStatusOf } from "./serviceAccountStatusOf.ts";

/**
 * Turns a service account into its `service-accounts` resource, with the
 * linkage of its owner and links to its roles and permissions.
 */
export function toServiceAccountResource(
  _context: RequestContext,
  serviceAccount: ServiceAccount,
): JsonApiResource {
  const self = `/api/platform/v1/organization/service-accounts/${serviceAccount.id}`;
  return {
    type: "service-accounts",
    id: serviceAccount.id,
    attributes: {
      name: serviceAccount.name,
      description: serviceAccount.description,
      status: serviceAccountStatusOf(serviceAccount, new Date()),
      expiresAt: serviceAccount.expiresAt?.toISOString() ?? null,
      createdAt: serviceAccount.createdAt.toISOString(),
      updatedAt: serviceAccount.updatedAt.toISOString(),
    },
    relationships: {
      owner: { data: { type: "users", id: serviceAccount.ownerId } },
      roles: { links: { self: `${self}/relationships/roles` } },
      permissions: { links: { self: `${self}/relationships/permissions` } },
    },
    links: { self },
  };
}
