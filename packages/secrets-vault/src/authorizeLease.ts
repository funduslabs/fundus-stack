import { FundusError } from "@funduslabs/core";
import { authorizePath } from "./authorizePath.ts";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import { isVaultSegment } from "./isVaultSegment.ts";

/**
 * Checks that a lease (`<mount>/<path>/<id>`) belongs to a dynamic mount
 * and a path the tenant may read, so one tenant cannot renew or revoke
 * another's leases through the shared Vault login. Returns how to name
 * the lease in errors: its path without the id.
 */
export function authorizeLease(config: VaultConfig, tenantId: string, leaseId: string): string {
  const segments = leaseId.split("/");
  const subject = `${segments.slice(0, -1).join("/")}/…`;
  const [mount = "", ...path] = segments;
  if (segments.length < 3 || !segments.every(isVaultSegment)) {
    throw new FundusError("secret_lease_invalid", "The lease id is malformed.", { status: 400 });
  }
  const mountConfig = authorizePath({ config, tenantId, mount, path: path.join("/"), subject });
  if (mountConfig.kind !== "dynamic") {
    throw new FundusError("secret_forbidden", `The tenant may not manage the lease "${subject}".`, {
      status: 403,
      details: { subject, tenantId },
    });
  }
  return subject;
}
