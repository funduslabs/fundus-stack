import type { RelationshipFilter, RelationshipUpdate } from "@fundusstack/authz";
import type { IError, IResult } from "@fundusstack/core";
import { defineOutbox } from "@fundusstack/events-server";
import { platformAudienceOf } from "../services/platformAudienceOf.ts";

/** The one event target of the platform: its modules' event consumers. */
export const CONSUMERS_TARGET = "consumers";

/**
 * The platform's outbox (`platform.outbox_message`, ADR G-0011 §8.2) on the
 * outbox of `@fundusstack/events-server`: events with the audience of their realtime delivery, for the
 * modules' event consumers; relationship changes for SpiceDB.
 */
export const platformOutbox = outboxOf(
  defineOutbox<RelationshipUpdate, RelationshipFilter>({
    table: "platform.outbox_message",
    eventTargets: [CONSUMERS_TARGET],
    audienceOf: platformAudienceOf,
  }),
);

/**
 * The outbox of a definition, which with the fixed table and target above is
 * always valid; a bridge until service-platform handles results (FUN-268).
 */
function outboxOf<TOutbox>(defined: IResult<TOutbox, IError>): TOutbox {
  if (!defined.isOk) throw new Error(defined.error.detail);
  return defined.value;
}
