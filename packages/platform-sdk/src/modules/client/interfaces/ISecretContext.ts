/** For which tenant a secret is resolved (`ISecretResolveContext` of `@fundusstack/server-sdk/secrets`). */
export interface ISecretContext {
  /** The tenant the secret belongs to. */
  readonly tenantId: string;
  /** Ends the wait of this caller only; others who wait for the same secret still get it. */
  readonly signal?: AbortSignal;
}
