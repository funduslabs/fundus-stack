import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import type { ITenantOriginArgs } from "../interfaces/ITenantOriginArgs.ts";

/**
 * The origin that serves the API of a credential's tenant: the origin of
 * its issuer, which must be the platform's host or a direct subdomain of
 * it (`<slug>.<platform-host>`), or a direct subdomain of the domain of the
 * demos when the service names one, with the same scheme and port. A tenant at an
 * address unrelated to both is refused until the SDK learns the
 * addresses of tenants. Anything else is refused, so a token never leaves the
 * platform.
 *
 * @param input - The URLs of the platform and of the domain of its demos, and the `iss` claim of the credential, the URL of the tenant.
 * @returns The tenant's origin, or `unauthenticated` when the issuer is not a tenant of the platform.
 */
export function tenantOrigin(input: ITenantOriginArgs): IResult<string, IApiError> {
  const platform = new URL(input.platformUrl);
  const demos = input.demoPlatformUrl === undefined ? undefined : new URL(input.demoPlatformUrl);
  const tenant = URL.canParse(input.issuer) ? new URL(input.issuer) : undefined;
  if (tenant === undefined || !isTenantOf(tenant, platform, demos)) {
    const domains = demos === undefined ? platform.origin : `${platform.origin} or ${demos.origin}`;
    return err(
      platformError(
        "unauthenticated",
        `The credential's issuer ${input.issuer} is not a tenant of ${domains}.`,
      ),
    );
  }
  return ok(tenant.origin);
}

/** Whether the URL is the platform's or that of a tenant on one of its domains; the domain of the demos is no tenant itself. */
function isTenantOf(tenant: URL, platform: URL, demos: URL | undefined): boolean {
  if (demos !== undefined) {
    if (tenant.host === demos.host) return tenant.origin === platform.origin;
    if (isDirectSubdomain(tenant, demos)) return true;
  }
  return tenant.origin === platform.origin || isDirectSubdomain(tenant, platform);
}

/** Whether the tenant is one label below the domain, with the same scheme and port. */
function isDirectSubdomain(tenant: URL, domain: URL): boolean {
  if (tenant.protocol !== domain.protocol || !tenant.host.endsWith(`.${domain.host}`)) return false;
  const label = tenant.host.slice(0, -domain.host.length - 1);
  return label !== "" && !label.includes(".");
}
