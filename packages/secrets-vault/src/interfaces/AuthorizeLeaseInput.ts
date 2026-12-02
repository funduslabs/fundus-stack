import type { IssuedLease } from "./IssuedLease.ts";
import type { VaultConfig } from "./VaultConfig.ts";

/**
 * A lease a tenant wants to renew or revoke, checked by `authorizeLease`.
 */
export interface AuthorizeLeaseInput {
  /** The provider's configuration. */
  readonly config: VaultConfig;
  /** The tenant. */
  readonly tenantId: string;
  /** The lease id, `<mount>/<path>/<id>`. */
  readonly leaseId: string;
  /** The lease as this provider issued it; `undefined` when it did not issue it. */
  readonly issued: IssuedLease | undefined;
}
