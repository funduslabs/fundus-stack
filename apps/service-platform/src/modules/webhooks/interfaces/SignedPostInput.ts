import type { EventEnvelope } from "@fundusstack/core";

/**
 * One delivery attempt to post as a signed Standard Webhook.
 */
export interface SignedPostInput {
  /** The tenant of the delivery. */
  readonly tenantId: string;
  /** Endpoint URL. */
  readonly url: string;
  /** The event, posted as the body; its id is the `webhook-id`. */
  readonly event: EventEnvelope;
  /** The plain secrets to sign with, one signature each. */
  readonly secrets: readonly string[];
  /**
   * Who chose the endpoint: a tenant (the delivery leaves through the way out
   * of the gateway, or without `platform.wayOut` its address is checked
   * against `webhooks.allowedPrivateAddresses`) or the operator in
   * `fundus.config.yaml` (any address).
   */
  readonly chosenBy: "tenant" | "operator";
}
