import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IServiceAccountChanges } from "../interfaces/IServiceAccountChanges.ts";
import type { IServiceAccountAttributes } from "../interfaces/IServiceAccountAttributes.ts";

/** Attributes compared as they are. */
const CHANGEABLE = ["name", "description", "status"] as const;

/**
 * What a `PATCH` document changes in a service account: only the
 * attributes whose value differs; `expiresAt` is compared as a time.
 *
 * @param serviceAccount - The service account as stored.
 * @param attributes - The attributes of the `PATCH` document.
 * @returns The changed attributes; empty when nothing differs.
 */
export function serviceAccountChangesOf(
  serviceAccount: IServiceAccount,
  attributes: IServiceAccountAttributes,
): IServiceAccountChanges {
  const changes: Record<string, unknown> = {};
  for (const name of CHANGEABLE) {
    const value = attributes[name];
    if (value !== undefined && value !== serviceAccount[name]) changes[name] = value;
  }
  if (attributes.expiresAt !== undefined) {
    const expiresAt = attributes.expiresAt === null ? null : new Date(attributes.expiresAt);
    if (expiresAt?.getTime() !== serviceAccount.expiresAt?.getTime()) changes["expiresAt"] = expiresAt;
  }
  return changes;
}
