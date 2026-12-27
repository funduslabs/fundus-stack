import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { findOAuthResource } from "../../../services/findOAuthResource.ts";

/**
 * The slug of the product whose OAuth resource a `resource` URL (RFC 8707)
 * names on the host's tenant, or `undefined` for any other URL. The URL
 * must be in its canonical form, without query or fragment (not even an
 * empty one) and dot segments, so the grant holds the URL the metadata
 * names.
 *
 * @param context - The request.
 * @param resource - The URL.
 * @returns The slug or `undefined`, or `404` on a host without a tenant.
 */
export function productOfResource(
  context: IRequestContext,
  resource: string,
): IResult<string | undefined, IRequestError> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const url = URL.parse(resource);
  const issuer = tenantIssuerOf(tenant.value);
  if (url === null || `${url.origin}/` !== issuer || `${url.origin}${url.pathname}` !== resource)
    return ok(undefined);
  return ok(findOAuthResource({ path: url.pathname })?.product.slug);
}
