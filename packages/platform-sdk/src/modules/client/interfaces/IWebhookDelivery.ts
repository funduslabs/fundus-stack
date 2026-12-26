import type { components } from "../../../generated/v1.ts";

/** One delivery of an event to a subscription (`webhook-deliveries`): status, attempts and the last response. */
export type IWebhookDelivery = { readonly id: string } & Readonly<
  components["schemas"]["WebhookDeliveriesAttributes"]
> & {
    /** The subscription it is delivered to. */
    readonly subscriptionId: string;
    /** The delivery it repeats, `null` for the first delivery of an event. */
    readonly redeliveryOf: string | null;
  };
