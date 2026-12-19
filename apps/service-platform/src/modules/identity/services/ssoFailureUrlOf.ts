import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { screenUrlOf } from "./screenUrlOf.ts";

/**
 * The sign-in screen with the one error of every refused single sign-on,
 * `error=sso_failed`, and the return path of the sign-in when it is known.
 *
 * @param tenant - The tenant of the host.
 * @param returnTo - The return path of the sign-in, `null` or `undefined` when there is none.
 * @returns The URL.
 */
export function ssoFailureUrlOf(tenant: ITenant, returnTo: string | null | undefined): string {
  return screenUrlOf(tenantIssuerOf(tenant), {
    path: usePlatformConfig().oauth.signInPath,
    parameters: { error: "sso_failed", ...(returnTo === null || returnTo === undefined ? {} : { returnTo }) },
  });
}
