import type { FakePrincipalType } from "./FakePrincipalType.ts";

/**
 * A user or service account of the fake platform.
 */
export interface FakePrincipal {
  /** The principal id (`usr_…`, `sac_…`), `sub` of its JWTs. */
  readonly id: string;
  /** User or service account. */
  readonly type: FakePrincipalType;
  /** Its organisation. */
  readonly tenantId: string;
  /** An opaque token the proxy accepts as `Authorization: Bearer`. */
  readonly token: string;
}
