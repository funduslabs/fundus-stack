/**
 * What `verifyPlatformJwt` checks.
 */
export interface PlatformJwtInput {
  /** The bearer token the stub product received. */
  readonly token: string;
  /** Slug of the product the stub plays for this request; `aud` must be it. */
  readonly product: string;
  /** Port of the service, where the JWKS is fetched. */
  readonly servicePort: number;
}
