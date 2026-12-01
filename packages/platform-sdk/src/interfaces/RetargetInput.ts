/** Input of `retarget`. */
export interface RetargetInput {
  /** The request built by the `openapi-fetch` client. */
  readonly request: Request;
  /** The origin it must go to. */
  readonly origin: string;
  /** Its headers, credentials added. */
  readonly headers: Headers;
  /** Its body, already read. */
  readonly body: ArrayBuffer | undefined;
}
