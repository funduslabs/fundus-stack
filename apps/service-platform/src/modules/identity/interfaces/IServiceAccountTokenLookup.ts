/**
 * The access token a request presented, to find in a tenant.
 */
export interface IServiceAccountTokenLookup {
  /** SHA-256 of the bearer value. */
  readonly tokenHash: string;
  /** The receiver of the request: `platform` or a product slug. */
  readonly audience: string;
  /** When the request arrived. */
  readonly at: Date;
}
