/**
 * A vault the provider may read. Vaults that are not configured are
 * refused, whatever Key Vault's access policy or RBAC allows.
 */
export interface AzureVaultConfig {
  /** Base URL of the vault; `https://<vault>.<dns suffix of the cloud>` by default. */
  readonly url: string;
  /** The tenants that may read this vault, or `*` for every tenant. */
  readonly tenants: "*" | readonly string[];
  /**
   * The start of the secret names a tenant may read, ending in `-`;
   * `{tenantId}--` stands for the tenant, e.g. `fundus-{tenantId}--`.
   * Absent: every secret.
   */
  readonly secretPrefix?: string | undefined;
}
