/**
 * An OAuth error response body (RFC 6749 §5.2).
 */
export interface IOAuthErrorBody {
  /** The OAuth error code, e.g. `invalid_grant`. */
  readonly error: string;
  /** Human-readable, English; not for display to end users. */
  readonly error_description?: string;
}
