/**
 * What `verifyPlatformJwt` checks.
 */
export interface PlatformJwtInput {
  /** The bearer token the stub product received. */
  readonly token: string;
  /** Port of the service, where issuer metadata and JWKS are fetched. */
  readonly servicePort: number;
}
