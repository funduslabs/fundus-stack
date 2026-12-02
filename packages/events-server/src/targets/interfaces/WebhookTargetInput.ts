/**
 * A subscriber of a product's events in `fundus.config.yaml`.
 */
export interface WebhookTargetInput {
  /** Endpoint URL. */
  readonly url: string;
  /** The signing secret, `whsec_<base64>`. */
  readonly secret: string;
  /** How long the endpoint has to answer, in milliseconds; default ten seconds. */
  readonly timeoutMs?: number;
  /** Private addresses the endpoint may resolve to anyway (see `isForbiddenAddress`); default none. */
  readonly allowedPrivateAddresses?: readonly string[];
  /** Skip the address check, for an endpoint the operator configured on a private network (see `postWebhook`); default `false`. */
  readonly configuredByOperator?: boolean;
}
