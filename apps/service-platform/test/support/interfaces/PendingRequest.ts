/**
 * Headers and body the `Given` steps prepared for the next request.
 */
export interface PendingRequest {
  /** Request headers by lower-case name. */
  readonly headers: Readonly<Record<string, string>>;
  /** Raw request body, if any. */
  readonly body?: string;
}
