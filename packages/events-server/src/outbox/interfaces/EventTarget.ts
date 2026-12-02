import type { EventDelivery } from "./EventDelivery.ts";

/**
 * Delivers an event to one destination. Throwing makes the outbox retry
 * the delivery with backoff; it must be idempotent by event id.
 */
export type EventTarget = (delivery: EventDelivery) => Promise<void>;
