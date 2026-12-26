import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/**
 * A delivery of one event to one subscriber, to schedule: a tenant
 * subscription (`subscriptionId`) or an internal subscriber (`subscriber`).
 */
export type INewWebhookDelivery = {
  /** Id. */
  readonly id: string;
  /** The event. */
  readonly event: IEventEnvelope;
} & (
  | {
      /** The tenant subscription. */
      readonly subscriptionId: string;
      /** The delivery this one repeats, for a redelivery. */
      readonly redeliveryOf?: string;
      readonly subscriber?: undefined;
    }
  | {
      /** Name of the internal subscriber in `platform.internalSubscribers`. */
      readonly subscriber: string;
      readonly subscriptionId?: undefined;
      readonly redeliveryOf?: undefined;
    }
);
