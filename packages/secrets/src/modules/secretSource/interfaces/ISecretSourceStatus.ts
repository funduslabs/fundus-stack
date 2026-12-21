/** What `GET /status` of a secret source answered. */
export interface ISecretSourceStatus {
  /** Always `ok`; a source that cannot serve is `secret_source_unavailable`. */
  readonly status: "ok";
  /** The version of the contract the source implements, such as `1.0.0`. */
  readonly contractVersion: string;
}
