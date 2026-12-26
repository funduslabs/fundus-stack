import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IEventDelivery } from "./IEventDelivery.ts";

/**
 * Delivers an event to one destination. A failed result (or a rejection)
 * makes the outbox retry the delivery with backoff; it must be idempotent by
 * event id.
 */
export interface IEventTarget {
  (delivery: IEventDelivery): Promise<IResult<void, unknown>>;
}
