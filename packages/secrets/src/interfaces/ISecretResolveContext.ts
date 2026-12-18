/**
 * On whose behalf a secret reference is resolved. Providers use the tenant
 * to pick its credentials and to refuse references outside what the tenant
 * may read.
 */
export interface ISecretResolveContext {
  /** The tenant the reference belongs to. */
  readonly tenantId: string;
  /** Cancels the lookup. */
  readonly signal?: AbortSignal;
}
