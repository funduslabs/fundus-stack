/**
 * On whose behalf a secret reference is resolved. The client asks for a
 * token of this tenant, and the provider refuses references outside what
 * the tenant may read.
 */
export interface ISecretResolveContext {
  /** The tenant the reference belongs to. */
  readonly tenantId: string;
  /** Cancels the lookup. */
  readonly signal?: AbortSignal;
}
