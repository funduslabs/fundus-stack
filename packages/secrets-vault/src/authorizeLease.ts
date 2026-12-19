import { FundusError } from "@fundusstack/core";
import { authorizePath } from "./authorizePath.ts";
import type { AuthorizeLeaseInput } from "./interfaces/AuthorizeLeaseInput.ts";
import { isVaultSegment } from "./isVaultSegment.ts";

/**
 * Checks that a tenant may renew or revoke a lease (`<mount>/<path>/<id>`):
 * its issuing path must be one the tenant may read on a dynamic mount, and
 * the lease must have been issued to this tenant by this provider. A lease
 * the provider does not know (another replica, a restart) is accepted only
 * on a path that is the tenant's own through a `{tenantId}` prefix, since
 * several tenants may share any other path. Returns how to name the lease
 * in errors: its path without the id.
 *
 * @param input - The Vault configuration, the tenant, the lease id and the lease the provider issued, if it knows it.
 * @returns The lease's path without the id, to name it in errors; `secret_lease_invalid` or `secret_forbidden` is thrown when the tenant may not use it.
 */
export function authorizeLease(input: AuthorizeLeaseInput): string {
  const { config, tenantId, leaseId, issued } = input;
  const segments = leaseId.split("/");
  const subject = `${segments.slice(0, -1).join("/")}/…`;
  if (segments.length < 3 || !segments.every(isVaultSegment)) {
    throw new FundusError("secret_lease_invalid", "The lease id is malformed.", { status: 400 });
  }
  const [mount = ""] = segments;
  const path = segments.slice(1, -1).join("/");
  const mountConfig = authorizePath({ config, tenantId, mount, path, subject });
  const owned =
    issued === undefined
      ? mountConfig.pathPrefix?.includes("{tenantId}") === true
      : issued.tenantId === tenantId;
  if (mountConfig.kind !== "dynamic" || !owned) {
    throw new FundusError("secret_forbidden", `The tenant may not manage the lease "${subject}".`, {
      status: 403,
      details: { subject, tenantId },
    });
  }
  return subject;
}
