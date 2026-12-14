/**
 * Headers and body the `Given` steps prepared for the next request.
 */
export interface PendingRequest {
  /** Request headers by lower-case name. */
  readonly headers: Readonly<Record<string, string>>;
  /** Send the request without the `Origin` header the client adds to writes with cookies. */
  readonly hasNoOrigin?: boolean;
  /** Raw request body, if any. */
  readonly body?: string;
}
