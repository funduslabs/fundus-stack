import type { AuthenticatorApp } from "./AuthenticatorApp.ts";
import type { SignInState } from "./SignInState.ts";
import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/**
 * A sign-in waiting for its second factor.
 */
export interface MfaStepInput {
  /** The environment of the run. */
  readonly environment: TestEnvironment;
  /** The browser of the sign-in. */
  readonly client: TestClient;
  /** Host of the sign-in. */
  readonly host: string;
  /** The sign-in as last answered. */
  readonly signIn: SignInState;
  /** The authenticator app for `mfa_required`. */
  readonly authenticator?: AuthenticatorApp;
}
