/**
 * The members of an identity provider document that say where users sign
 * in and what the provider may vouch for; absent members are not checked.
 */
export interface IIdentityProviderSettings {
  /** Issuer URL. */
  readonly issuer?: string | undefined;
  /** Scopes of the sign-in. */
  readonly scopes?: readonly string[] | undefined;
}
