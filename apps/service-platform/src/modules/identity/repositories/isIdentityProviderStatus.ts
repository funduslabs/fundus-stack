import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";

/**
 * Whether a `filter[status]` value is a status of identity providers; other
 * values match no provider.
 *
 * @param status - The value of the filter.
 * @returns Whether it is a status.
 */
export function isIdentityProviderStatus(status: string): status is IIdentityProvider["status"] {
  return status === "active" || status === "disabled";
}
