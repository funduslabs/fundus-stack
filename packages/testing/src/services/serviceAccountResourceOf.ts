import type { IFakeServiceAccount } from "../interfaces/IFakeServiceAccount.ts";

/**
 * The `service-accounts` resource of a service account, as the platform
 * answers it: its attributes and its owner.
 *
 * @param serviceAccount - The service account.
 * @returns The JSON:API resource object.
 */
export function serviceAccountResourceOf(serviceAccount: IFakeServiceAccount): Record<string, unknown> {
  return {
    type: "service-accounts",
    id: serviceAccount.id,
    attributes: {
      name: serviceAccount.name,
      status: "active",
      expiresAt: null,
      createdAt: serviceAccount.createdAt,
      updatedAt: serviceAccount.createdAt,
    },
    relationships: { owner: { data: { type: "users", id: serviceAccount.ownerId } } },
  };
}
