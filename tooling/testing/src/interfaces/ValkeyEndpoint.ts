/**
 * How to reach the Valkey container of the test run.
 */
export interface ValkeyEndpoint {
  /** Connection URL, `redis://host:port`. */
  readonly url: string;
}
