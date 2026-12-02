/**
 * How to reach the HashiCorp Vault container of the test run.
 */
export interface VaultEndpoint {
  /** Base URL of the HTTP API, e.g. `http://localhost:32768`. */
  readonly url: string;
  /** Root token of the dev server, for setting Vault up in the test. */
  readonly rootToken: string;
}
