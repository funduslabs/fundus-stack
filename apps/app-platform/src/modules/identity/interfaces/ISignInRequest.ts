/** A request of the sign-in API. */
export interface ISignInRequest {
  /** The HTTP method; every `POST` carries a new `Idempotency-Key`. */
  readonly method: "GET" | "POST";
  /** The JSON:API document to send. */
  readonly body?: unknown;
}
