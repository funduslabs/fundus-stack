import type { PlatformIssuers } from "./interfaces/PlatformIssuers.ts";

/** A tenant's subdomain: one DNS label. */
const TENANT_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u;

/**
 * Creates the check whether an `iss` is one the platform signs as: the
 * origin of `baseUrl` with a trailing `/` in `single` mode, a tenant
 * subdomain of the base host with its scheme and port in `multi` mode
 * (the platform's `tenantIssuerOf`).
 */
export function createIssuerCheck(issuers: PlatformIssuers): (issuer: string) => boolean {
  const base = new URL(issuers.baseUrl);
  if (issuers.mode === "single") {
    const only = `${base.origin}/`;
    return (issuer) => issuer === only;
  }
  const prefix = `${base.protocol}//`;
  const suffix = `.${base.host}/`;
  return (issuer) =>
    issuer.startsWith(prefix) &&
    issuer.endsWith(suffix) &&
    TENANT_LABEL.test(issuer.slice(prefix.length, -suffix.length));
}
