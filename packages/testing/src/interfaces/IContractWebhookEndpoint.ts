import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/**
 * An endpoint of the service that receives Standard Webhooks, e.g. the
 * platform events a product subscribes to.
 */
export interface IContractWebhookEndpoint {
  /** Path of the endpoint. */
  readonly path: string;
  /** `Host` of the requests; the service's `host` by default. */
  readonly host?: string;
  /** The secret the service verifies deliveries with, `whsec_<base64>`. */
  readonly secret: string;
  /** A new event the service accepts, delivered as the body; called once per delivery. */
  readonly event: () => IEventEnvelope;
  /** How many times the service processed the delivery with this `webhook-id`. */
  readonly processedCount: (webhookId: string) => Promise<number>;
}
