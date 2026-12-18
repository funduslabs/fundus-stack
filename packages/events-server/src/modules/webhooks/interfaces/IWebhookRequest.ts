/**
 * One delivery attempt to post to a subscriber the operator configured.
 */
export interface IWebhookRequest {
  /** Endpoint URL. */
  readonly url: string;
  /** Request headers. */
  readonly headers: Readonly<Record<string, string>>;
  /** The JSON body. */
  readonly body: string;
  /** How long the endpoint has to answer, in milliseconds. */
  readonly timeoutMs: number;
}
