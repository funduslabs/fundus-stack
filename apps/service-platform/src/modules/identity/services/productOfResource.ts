import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { findOAuthResource } from "../../../services/findOAuthResource.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The slug of the product whose OAuth resource a `resource` URL (RFC 8707)
 * names on the host's tenant, or `undefined` for any other URL. The URL
 * must be in its canonical form, without query or fragment (not even an
 * empty one) and dot segments, so the grant holds the URL the metadata
 * names.
 */
export function productOfResource(context: RequestContext, resource: string): string | undefined {
  const url = URL.parse(resource);
  const issuer = tenantIssuerOf(context, orThrowHttpError(requestTenantOf(context)));
  if (url === null || `${url.origin}/` !== issuer || `${url.origin}${url.pathname}` !== resource)
    return undefined;
  return findOAuthResource(context, { path: url.pathname })?.product.slug;
}
