import type { VaultConfig } from "./VaultConfig.ts";

/**
 * A path a tenant wants to read, checked by `authorizePath`.
 */
export interface AuthorizePathInput {
  /** The provider's configuration. */
  readonly config: VaultConfig;
  /** The tenant. */
  readonly tenantId: string;
  /** The mount. */
  readonly mount: string;
  /** The path below the mount. */
  readonly path: string;
  /** What to name in an error, such as the reference or the lease id. */
  readonly subject: string;
}
