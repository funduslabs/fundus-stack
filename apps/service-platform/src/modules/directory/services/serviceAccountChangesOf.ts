import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountChanges } from "../interfaces/ServiceAccountChanges.ts";
import type { UpdateServiceAccountInput } from "../interfaces/UpdateServiceAccountInput.ts";

/** The attributes of `PATCH /organization/service-accounts/{id}`. */
type ServiceAccountAttributes = UpdateServiceAccountInput["document"]["data"]["attributes"];

/** Attributes compared as they are. */
const CHANGEABLE = ["name", "description", "status"] as const;

/**
 * What a `PATCH` document changes in a service account: only the
 * attributes whose value differs; `expiresAt` is compared as a time.
 */
export function serviceAccountChangesOf(
  serviceAccount: ServiceAccount,
  attributes: ServiceAccountAttributes,
): ServiceAccountChanges {
  const changes: Record<string, unknown> = {};
  for (const name of CHANGEABLE) {
    const value = attributes[name];
    if (value !== undefined && value !== serviceAccount[name]) changes[name] = value;
  }
  if (attributes.expiresAt !== undefined) {
    const expiresAt = attributes.expiresAt === null ? null : new Date(attributes.expiresAt);
    if (expiresAt?.getTime() !== serviceAccount.expiresAt?.getTime()) changes["expiresAt"] = expiresAt;
  }
  return changes as ServiceAccountChanges;
}
