/**
 * On whose behalf a secret is read: the tenant it belongs to, for whom the
 * caller asks a token.
 */
export interface ISecretResolveContext {
  /** The tenant the secret belongs to. */
  readonly tenantId: string;
  /** Cancels the lookup. */
  readonly signal?: AbortSignal;
}
