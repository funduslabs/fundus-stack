import type { RelationshipFilter, RelationshipUpdate } from "@funduslabs/authz";
import { defineOutbox } from "@funduslabs/events-server";
import { eventSource } from "./eventSource.ts";
import { platformAudienceOf } from "./platformAudienceOf.ts";

/** The one event target of the platform: its modules' event consumers. */
export const CONSUMERS_TARGET = "consumers";

/**
 * The platform's outbox (`platform.outbox_message`, ADR G-0011 §8.2) on the
 * outbox of `@funduslabs/events-server`: events with `source:
 * fundus-platform` and the audience of their realtime delivery, for the
 * modules' event consumers; relationship changes for SpiceDB.
 */
export const platformOutbox = defineOutbox<RelationshipUpdate, RelationshipFilter>({
  table: "platform.outbox_message",
  source: eventSource,
  eventTargets: [CONSUMERS_TARGET],
  audienceOf: platformAudienceOf,
});
