/**
 * The OAuth errors of a service (RFC 6749 §5.2): routes whose
 * `describeOperation` declares the `oauth` error format answer errors as
 * `{ error, error_description }`, with `error` one of `codes`.
 */
export interface IOAuthErrorFormat {
  /** The error codes the service documents; any other code is sent as `invalid_request`. */
  readonly codes: readonly string[];
}
