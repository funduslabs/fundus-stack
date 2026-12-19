/**
 * The client of an identity provider: its issuer and client id, unique in a tenant.
 */
export interface IFindIdentityProviderByClientArgs {
  /** Issuer URL. */
  readonly issuer: string;
  /** Client id at the provider. */
  readonly clientId: string;
}
