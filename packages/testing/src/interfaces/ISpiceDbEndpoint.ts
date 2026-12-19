/**
 * How to reach the SpiceDB container of the test run.
 */
export interface ISpiceDbEndpoint {
  /** Base URL of the HTTP API, e.g. `http://127.0.0.1:32768`. */
  readonly url: string;
  /** Base URL on the run's network, when SpiceDB was started on one. */
  readonly networkUrl?: string;
  /** Preshared key, sent as `Authorization: Bearer <key>`. */
  readonly presharedKey: string;
}
