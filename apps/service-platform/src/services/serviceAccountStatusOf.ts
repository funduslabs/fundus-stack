import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";

/**
 * The status a service account shows and authenticates with: `suspended`
 * when set so or once `expiresAt` has passed, else `active`.
 */
export function serviceAccountStatusOf(serviceAccount: ServiceAccount, now: Date): "active" | "suspended" {
  const expired = serviceAccount.expiresAt !== null && serviceAccount.expiresAt <= now;
  return expired ? "suspended" : serviceAccount.status;
}
