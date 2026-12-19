import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";

/**
 * The callback of single sign-on on the tenant's address, the
 * `redirect_uri` of every sign-in and the one admins register at their
 * identity provider.
 *
 * @param tenant - The tenant.
 * @returns The absolute URL.
 */
export function ssoCallbackUriOf(tenant: ITenant): string {
  return `${tenantIssuerOf(tenant)}api/platform/v1/auth/sso/callback`;
}
