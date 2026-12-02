/**
 * A secrets engine mount the provider may read. Mounts that are not
 * configured are refused, whatever Vault's policy allows.
 */
export interface VaultMountConfig {
  /** `kv`: a KV version 2 engine; `dynamic`: an engine that issues leased secrets, such as `database`. */
  readonly kind: "kv" | "dynamic";
  /**
   * The paths below the mount a tenant may read, ending in `/`; `{tenantId}`
   * stands for the tenant, e.g. `tenants/{tenantId}/`. Absent: every path.
   */
  readonly pathPrefix?: string | undefined;
}
