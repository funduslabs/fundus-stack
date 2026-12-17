/** A request of the platform API with the session of the page. */
export interface IJsonApiRequest {
  /** The HTTP method. */
  readonly method: "GET" | "POST" | "DELETE";
  /** The path below `/api/platform/v1`, e.g. `/auth/mfa-factors`. */
  readonly path: string;
  /** The JSON:API document to send. */
  readonly body?: unknown;
  /** Sends a new `Idempotency-Key`, for a `POST` that creates something. */
  readonly isIdempotent?: boolean;
}
