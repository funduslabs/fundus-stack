import type { EventEnvelope } from "@funduslabs/core";

/** An outbox event the platform accepts (`POST /events`): one with object `data`. */
export type DeliverableEvent = EventEnvelope<string, Readonly<Record<string, unknown>>>;
