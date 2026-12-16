import type { AuthenticatorApp } from "./AuthenticatorApp.ts";
import type { TestClient } from "./TestClient.ts";

/**
 * The operator the harness creates tenants with: one per test run, signed
 * in again when its session nears its end.
 */
export interface HarnessOperator {
  /** Its operator address; a pool address once a scenario erased the one before. */
  email: string;
  /** Its browser; holds the operator session cookie for the operator address. */
  readonly client: TestClient;
  /** Its authenticator app, after the first sign-in. */
  authenticator?: AuthenticatorApp;
  /** When the current session ends, in milliseconds since the epoch; 0 before the first sign-in. */
  sessionExpiresAt: number;
}
