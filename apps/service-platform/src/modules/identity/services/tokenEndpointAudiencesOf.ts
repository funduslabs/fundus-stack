import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { isInternalHost } from "../../../shared/isInternalHost.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";

/**
 * The values the `aud` of an assertion sent to the token endpoint may have
 * (RFC 7523 §3): the issuer of the host and the URL of the token endpoint.
 * On a tenant host the issuer is the tenant's; at an address without a
 * tenant it is the operator address with the scheme of the public addresses
 * (`publicScheme`), or the internal address as the services call it, which
 * is HTTPS end to end.
 */
export function tokenEndpointAudiencesOf(context: RequestContext): readonly string[] {
  const issuer = issuerOf(context);
  return [issuer, `${issuer}api/platform/v1/auth/oauth/token`];
}

/** The issuer of the host of the request. */
function issuerOf(context: RequestContext): string {
  if (context.tenant !== undefined) return tenantIssuerOf(context, context.tenant);
  if (isInternalHost(context.config, context.url.host)) return `${context.url.origin}/`;
  return `${context.config.publicScheme}://${context.url.host}/`;
}
