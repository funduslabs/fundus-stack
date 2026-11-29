/**
 * One delivery attempt to post.
 */
export interface WebhookRequest {
  /** Endpoint URL. */
  readonly url: string;
  /** Request headers. */
  readonly headers: Readonly<Record<string, string>>;
  /** The JSON body. */
  readonly body: string;
}
