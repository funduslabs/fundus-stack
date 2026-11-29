import type { AuthenticatorApp } from "./AuthenticatorApp.ts";
import type { TestClient } from "./TestClient.ts";

/**
 * Someone a scenario sends requests as, under the alias the feature gives it.
 */
export interface Principal {
  /** The alias in the feature, e.g. `alice`. */
  readonly alias: string;
  /** The mail address, unique per scenario. */
  readonly email: string;
  /** Extra headers of every request, e.g. a bearer token. */
  readonly headers: Readonly<Record<string, string>>;
  /** The principal's browser: client address and cookies (session cookies). */
  readonly client: TestClient;
  /** The principal's authenticator app, once enrolled. */
  authenticator?: AuthenticatorApp;
}
