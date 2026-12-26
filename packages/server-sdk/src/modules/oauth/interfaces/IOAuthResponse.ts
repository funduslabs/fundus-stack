/**
 * A target's answer: the status and the parsed JSON body.
 */
export interface IOAuthResponse {
  /** HTTP status. */
  readonly status: number;
  /** The parsed JSON body; `undefined` when empty or not JSON. */
  readonly body: unknown;
}
