import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { IServiceAccountStatus } from "../interfaces/IServiceAccountStatus.ts";

/**
 * The status of a service account as the pages show it.
 *
 * @param serviceAccount The service account.
 * @param now The moment to compare its expiry with.
 * @returns `expired` once `expiresAt` has passed, else `suspended` or `active`.
 */
export function serviceAccountStatus(
  serviceAccount: IServiceAccount,
  now = new Date(),
): IServiceAccountStatus {
  const { expiresAt, status } = serviceAccount;
  if (expiresAt !== null && expiresAt !== undefined && new Date(expiresAt) <= now) return "expired";
  return status === "suspended" ? "suspended" : "active";
}
