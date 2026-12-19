/**
 * The stored ZedTokens a check of one resource can use (`readStoredZedTokens`).
 */
export interface IStoredZedTokens {
  /** The token of the resource's last relationship write, while it includes every membership change of the tenant. */
  readonly resourceToken?: string;
  /** The token of the tenant's last membership change. */
  readonly tenantToken?: string;
}
