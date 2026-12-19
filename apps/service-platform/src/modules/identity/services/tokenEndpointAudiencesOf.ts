import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { isInternalHost } from "../../../services/isInternalHost.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The values the `aud` of an assertion sent to the token endpoint may have
 * (RFC 7523 §3): the issuer of the host and the URL of the token endpoint.
 * On a tenant host the issuer is the tenant's; at an address without a
 * tenant it is the operator address with the scheme of the public addresses
 * (`publicScheme`), or the internal address as the services call it, which
 * is HTTPS end to end.
 *
 * @param context - The request context with the tenant and the URL of the host.
 * @returns The accepted audiences.
 */
export function tokenEndpointAudiencesOf(context: IRequestContext): readonly string[] {
  const issuer = issuerOf(context);
  return [issuer, `${issuer}api/platform/v1/auth/oauth/token`];
}

/** The issuer of the host of the request. */
function issuerOf(context: IRequestContext): string {
  if (context.tenant !== undefined) return tenantIssuerOf(context.tenant);
  if (isInternalHost(usePlatformConfig(), context.url.host)) return `${context.url.origin}/`;
  return `${usePlatformConfig().publicScheme}://${context.url.host}/`;
}
