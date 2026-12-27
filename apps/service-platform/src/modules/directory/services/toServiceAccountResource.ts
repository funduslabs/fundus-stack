import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import { serviceAccountStatusOf } from "../../../services/serviceAccountStatusOf.ts";

/**
 * Turns a service account into its `service-accounts` resource, with the
 * linkage of its owner and links to its roles and permissions.
 *
 * @param _context - The request; not used.
 * @param serviceAccount - The service account as stored; an expired one is shown as `suspended`.
 * @returns The resource.
 */
export function toServiceAccountResource(
  _context: IRequestContext,
  serviceAccount: IServiceAccount,
): IJsonApiResource {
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
