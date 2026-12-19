import type { ISsoSignInSecrets } from "./ISsoSignInSecrets.ts";

/**
 * A single sign-on to store.
 */
export interface IInsertSsoSignInArgs {
  /** The identity provider. */
  readonly identityProviderId: string;
  /** Where the browser goes afterwards. */
  readonly returnTo?: string;
  /** The secrets of the sign-in. */
  readonly secrets: ISsoSignInSecrets;
}
