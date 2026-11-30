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
  /** Private addresses the endpoint may resolve to anyway (see `isForbiddenAddress`). */
  readonly allowedPrivateAddresses: readonly string[];
  /** How long the endpoint has to answer, in milliseconds. */
  readonly timeoutMs: number;
}
