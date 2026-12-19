import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IServiceAccountChanges } from "../interfaces/IServiceAccountChanges.ts";
import type { IUpdateServiceAccountArgs } from "../interfaces/IUpdateServiceAccountArgs.ts";

/** The attributes of `PATCH /organization/service-accounts/{id}`. */
type IServiceAccountAttributes = IUpdateServiceAccountArgs["document"]["data"]["attributes"];

/** Attributes compared as they are. */
const CHANGEABLE = ["name", "description", "status"] as const;

/**
 * What a `PATCH` document changes in a service account: only the
 * attributes whose value differs; `expiresAt` is compared as a time.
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
