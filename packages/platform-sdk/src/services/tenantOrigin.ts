import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";

/**
 * The origin that serves the API of a credential's tenant: the origin of
 * its issuer, which must be the platform's host or a direct subdomain of
 * it (`<slug>.<platform-host>`), with the same scheme. A tenant at an
 * address unrelated to the platform's is refused until the SDK learns the
 * addresses of tenants. Anything else is refused, so a token never leaves the
 * platform.
 */
export function tenantOrigin(platformUrl: string, issuer: string): IResult<string, IApiError> {
  const platform = new URL(platformUrl);
  const tenant = URL.canParse(issuer) ? new URL(issuer) : undefined;
  const label = tenant?.host.endsWith(`.${platform.host}`)
    ? tenant.host.slice(0, -platform.host.length - 1)
    : undefined;
  const isPlatformHost =
    tenant?.host === platform.host || (label !== undefined && label !== "" && !label.includes("."));
  if (tenant === undefined || tenant.protocol !== platform.protocol || !isPlatformHost) {
    return err(
      platformError(
        "unauthenticated",
        `The credential's issuer ${issuer} is not a tenant of ${platform.origin}.`,
      ),
    );
  }
  return ok(tenant.origin);
}
