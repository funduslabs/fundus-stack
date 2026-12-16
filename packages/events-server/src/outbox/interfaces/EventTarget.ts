import type { IResult } from "@fundusstack/core";
import type { EventDelivery } from "./EventDelivery.ts";

/**
 * Delivers an event to one destination. A failed result (or a rejection)
 * makes the outbox retry the delivery with backoff; it must be idempotent by
 * event id.
 */
export type EventTarget = (delivery: EventDelivery) => Promise<IResult<void, unknown>>;
