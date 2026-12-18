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
  /**
   * Whether the endpoint comes from the operator's configuration (a
   * subscriber in `fundus.config.yaml`, such as a product's origin) rather
   * than from a tenant: then it may resolve to any address, private ones
   * included. Default `false`.
   */
  readonly configuredByOperator?: boolean;
  /** How long the endpoint has to answer, in milliseconds. */
  readonly timeoutMs: number;
}
