/**
 * An application a scenario registers at `/auth/oauth/register`.
 */
export interface ApplicationRegistrationInput {
  /** Alias of the application in the feature. */
  readonly name: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** `none` (public client), `client_secret_basic` or `client_secret_post`. */
  readonly authMethod: string;
}
