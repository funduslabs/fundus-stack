/**
 * How to reach the Valkey container of the test run.
 */
export interface IValkeyEndpoint {
  /** Connection URL, `redis://host:port`. */
  readonly url: string;
  /** Connection URL on the run's network, when Valkey was started on one. */
  readonly networkUrl?: string;
}
