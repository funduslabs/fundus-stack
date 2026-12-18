/**
 * How the service reaches SpiceDB's HTTP API.
 */
export interface ISpiceDbConnection {
  /** Base URL of the HTTP API. */
  readonly url: string;
  /** Preshared key, sent as bearer token. */
  readonly presharedKey: string;
}
