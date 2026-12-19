import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";

/**
 * The status a service account shows and authenticates with: `suspended`
 * when set so or once `expiresAt` has passed, else `active`.
 *
 * @param serviceAccount - The service account with its stored status and expiry.
 * @param now - The time the expiry is compared with.
 * @returns `active` or `suspended`.
 */
export function serviceAccountStatusOf(serviceAccount: IServiceAccount, now: Date): "active" | "suspended" {
  const isExpired = serviceAccount.expiresAt !== null && serviceAccount.expiresAt <= now;
  return isExpired ? "suspended" : serviceAccount.status;
}
