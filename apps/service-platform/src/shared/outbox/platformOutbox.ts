import type { RelationshipFilter, RelationshipUpdate } from "@fundusstack/authz";
import { defineOutbox } from "@fundusstack/events-server";
import { platformAudienceOf } from "./platformAudienceOf.ts";

/** The one event target of the platform: its modules' event consumers. */
export const CONSUMERS_TARGET = "consumers";

/**
 * The platform's outbox (`platform.outbox_message`, ADR G-0011 §8.2) on the
 * outbox of `@fundusstack/events-server`: events with the audience of their realtime delivery, for the
 * modules' event consumers; relationship changes for SpiceDB.
 */
export const platformOutbox = defineOutbox<RelationshipUpdate, RelationshipFilter>({
  table: "platform.outbox_message",
  eventTargets: [CONSUMERS_TARGET],
  audienceOf: platformAudienceOf,
});
