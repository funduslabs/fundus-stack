import type { EventEnvelope } from "@fundusstack/core";

/** An outbox event the platform accepts (`POST /events`): one with object `data`. */
export type DeliverableEvent = EventEnvelope<string, Readonly<Record<string, unknown>>>;
