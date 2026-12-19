/**
 * A signed delivery, ready to post.
 */
export interface ISignedRequest {
  /** The Standard Webhooks headers and the content type. */
  readonly headers: Readonly<Record<string, string>>;
  /** The event as JSON. */
  readonly body: string;
}
