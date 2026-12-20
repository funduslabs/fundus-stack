/**
 * Who an identity provider vouched for in a verified ID token.
 */
export interface IProviderIdentity {
  /** `sub`: the account at the provider. */
  readonly subject: string;
  /** `email`, lower case, if the token has one. */
  readonly email?: string;
  /** Whether `email_verified` is `true`; anything else is not verified. */
  readonly isEmailVerified: boolean;
  /** `name`, if the token has one. */
  readonly name?: string;
  /** `amr`: the authentication methods the provider reported, as far as they are usable (`providerAmrOf`). */
  readonly amr: readonly string[];
}
