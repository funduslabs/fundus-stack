/**
 * How to reach the HashiCorp Vault container of the test run.
 */
export interface IVaultEndpoint {
  /** Base URL of the HTTP API, e.g. `http://localhost:32768`. */
  readonly url: string;
  /** Base URL on the run's network, when Vault was started on one. */
  readonly networkUrl?: string;
  /** Root token of the dev server, for setting Vault up in the test. */
  readonly rootToken: string;
}
