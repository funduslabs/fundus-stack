/**
 * An application a scenario registers at `/auth/oauth/register`.
 */
export interface ApplicationRegistrationInput {
  /** Alias of the application in the feature. */
  readonly name: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** `none` (public client), `client_secret_basic` or `private_key_jwt`. */
  readonly authMethod: string;
  /** The public keys or their URL, only with `private_key_jwt`. */
  readonly keys?: { readonly jwks?: { readonly keys: readonly unknown[] }; readonly jwks_uri?: string };
}
