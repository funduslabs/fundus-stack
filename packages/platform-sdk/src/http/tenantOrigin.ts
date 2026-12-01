import { FundusError } from "@fundusstack/core";

/**
 * The origin that serves the API of a credential's tenant: the origin of
 * its issuer, which must be the platform's host (`single` mode) or a
 * direct subdomain of it (`<slug>.<base-domain>`, `multi` mode), with the
 * same scheme. Anything else is refused, so a token never leaves the
 * platform.
 */
export function tenantOrigin(platformUrl: string, issuer: string): string {
  const platform = new URL(platformUrl);
  const tenant = URL.canParse(issuer) ? new URL(issuer) : undefined;
  const label = tenant?.host.endsWith(`.${platform.host}`)
    ? tenant.host.slice(0, -platform.host.length - 1)
    : undefined;
  const isPlatformHost =
    tenant?.host === platform.host || (label !== undefined && label !== "" && !label.includes("."));
  if (tenant === undefined || tenant.protocol !== platform.protocol || !isPlatformHost) {
    throw new FundusError(
      "unauthenticated",
      `The credential's issuer ${issuer} is not a tenant of ${platform.origin}.`,
    );
  }
  return tenant.origin;
}
