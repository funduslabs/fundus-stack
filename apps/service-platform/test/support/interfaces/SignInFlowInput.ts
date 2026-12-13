import type { AuthenticatorApp } from "./AuthenticatorApp.ts";
import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/**
 * A sign-in the harness drives through the API.
 */
export interface SignInFlowInput {
  /** The environment of the run. */
  readonly environment: TestEnvironment;
  /** The browser signing in; gets the session cookie. */
  readonly client: TestClient;
  /** Tenant host for users, operator address for operators. */
  readonly host: string;
  /** The address. */
  readonly email: string;
  /** `user` or `operator`. */
  readonly principalType: "user" | "operator";
  /** The authenticator app, when one is enrolled already. */
  readonly authenticator?: AuthenticatorApp;
}
